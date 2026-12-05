import { useCallback, useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';

import {
  MapPin,
  FileText,
  LayoutGrid,
  Users,
  BookOpen,
  ClipboardList,
  CalendarDays,
  ChevronLeft,
  UserCheck,
} from 'lucide-react';

import { ApiError, kknService, periodeService } from '../../../../../services';
import { STORAGE_KEY } from '../Periode';
import type { DesaRecord, DesaRouteContext, PeriodeDesa } from './DesaContext';

type KelompokApiShape = {
  id: number;
  id_periode: number;
  nama_periode?: string;
  id_tempat_program: number;
  nama_tempat?: string;
  alamat_tempat?: string;
  id_dosen_pembimbing?: number | null;
  nama_dosen_pembimbing?: string | null;
  id_pembimbing_lapangan?: number | null;
  nama_pembimbing_lapangan?: string | null;
  nama_kelompok?: string;
  ketua?: { nama?: string } | null;
};

export default function LayoutDesa() {
  const { id, desaId } = useParams();
  const navigate = useNavigate();

  const periodeId = Number(id);
  const kelompokId = Number(desaId);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [kelompok, setKelompok] = useState<KelompokApiShape | null>(null);
  const [periodeApi, setPeriodeApi] = useState<PeriodeDesa | null>(null);

  const loadDesa = useCallback(async () => {
    if (!kelompokId || Number.isNaN(kelompokId)) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [klpRes, perRes] = await Promise.allSettled([
        kknService.getKelompok(kelompokId),
        periodeId && !Number.isNaN(periodeId)
          ? periodeService.getById(periodeId)
          : Promise.reject(new Error('invalid periodeId')),
      ]);

      if (klpRes.status === 'fulfilled' && klpRes.value) {
        setKelompok(klpRes.value as KelompokApiShape);
      } else {
        setKelompok(null);
      }

      if (perRes.status === 'fulfilled' && perRes.value) {
        setPeriodeApi({
          id: perRes.value.id,
          nama: perRes.value.nama,
          status: perRes.value.status,
        });
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal memuat detail desa/kelompok KKN dari server.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [kelompokId, periodeId]);

  useEffect(() => {
    void loadDesa();
  }, [loadDesa]);

  const localLookup = useMemo(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { localPeriode: null as PeriodeDesa | null, localDesa: null as DesaRecord | null };
      const parsed = JSON.parse(raw) as Array<{
        id: number | string;
        tahunAjar?: string;
        semester?: string;
        kabupaten?: string;
        kecamatan?: string;
        desa?: string;
        status?: string;
        detail?: { daftarDesa?: DesaRecord[] };
      }>;
      const foundPeriode = parsed.find((p) => String(p.id) === String(periodeId));
      if (!foundPeriode) return { localPeriode: null, localDesa: null };
      const rows = foundPeriode.detail?.daftarDesa ?? [];
      const foundDesa =
        rows.find((d, idx) => String(d.id ?? idx + 1) === String(desaId)) ?? null;
      return {
        localPeriode: {
          id: foundPeriode.id,
          nama: foundPeriode.desa || foundPeriode.tahunAjar,
          tahunAjar: foundPeriode.tahunAjar,
          semester: foundPeriode.semester,
          kabupaten: foundPeriode.kabupaten,
          kecamatan: foundPeriode.kecamatan,
          status: foundPeriode.status,
        } as PeriodeDesa,
        localDesa: foundDesa,
      };
    } catch {
      return { localPeriode: null, localDesa: null };
    }
  }, [periodeId, desaId]);

  const { periode, desa } = useMemo(() => {
    const localD = localLookup.localDesa;
    const localP = localLookup.localPeriode;

    if (!kelompok && !localD) {
      return { periode: null, desa: null };
    }

    const desaRecord: DesaRecord = {
      ...(localD ?? {}),
      id: kelompok?.id ?? localD?.id ?? desaId ?? '',
      idTempatProgram: kelompok?.id_tempat_program ?? localD?.idTempatProgram,
      idDosenPembimbing: kelompok?.id_dosen_pembimbing ?? localD?.idDosenPembimbing,
      idPembimbingLapangan: kelompok?.id_pembimbing_lapangan ?? localD?.idPembimbingLapangan,
      nama:
        kelompok?.nama_tempat ||
        kelompok?.nama_kelompok ||
        localD?.nama ||
        localD?.namaDesa ||
        `Desa #${desaId}`,
      namaDesa:
        kelompok?.nama_tempat ||
        kelompok?.nama_kelompok ||
        localD?.namaDesa ||
        localD?.nama ||
        `Desa #${desaId}`,
      kecamatan: localD?.kecamatan ?? localP?.kecamatan ?? 'Banjarangkan',
      kabupaten: localD?.kabupaten ?? localP?.kabupaten ?? 'Kabupaten Klungkung',
      alamat: kelompok?.alamat_tempat || localD?.alamat || '-',
      pembimbing:
        kelompok?.nama_dosen_pembimbing ||
        localD?.pembimbing ||
        localD?.dosenPembimbing ||
        '-',
      dosenPembimbing:
        kelompok?.nama_dosen_pembimbing ||
        localD?.dosenPembimbing ||
        localD?.pembimbing ||
        '-',
      kepalaDesa:
        kelompok?.nama_pembimbing_lapangan || localD?.kepalaDesa || '-',
      koordinator:
        kelompok?.ketua?.nama ||
        localD?.koordinator ||
        localD?.koordinatorDesa ||
        '-',
      status:
        localD?.status ||
        (kelompok?.id_dosen_pembimbing && kelompok?.id_pembimbing_lapangan
          ? 'Aktif Ditugaskan'
          : 'Menunggu Penugasan'),
    };
    const periodeRecord: PeriodeDesa = {
      ...(localP ?? {}),
      ...(periodeApi ?? {}),
      id: periodeApi?.id ?? kelompok?.id_periode ?? localP?.id ?? periodeId,
      nama:
        periodeApi?.nama ||
        kelompok?.nama_periode ||
        localP?.nama ||
        `Periode #${periodeId}`,
      kecamatan: localP?.kecamatan ?? 'Banjarangkan',
      kabupaten: localP?.kabupaten ?? 'Kabupaten Klungkung',
    };
    return { periode: periodeRecord, desa: desaRecord };
  }, [kelompok, periodeApi, periodeId, desaId, localLookup]);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-[#C7D9F5] bg-white p-8 text-center text-sm text-slate-600">
        Memuat data desa dari server...
      </div>
    );
  }

  if (error || !periode || !desa) {
    return (
      <div className="rounded-xl border border-[#C7D9F5] bg-white p-8 text-center text-sm text-slate-600">
        {error || 'Data desa tidak ditemukan.'}
      </div>
    );
  }

  const namaDesa = String(desa.nama ?? desa.namaDesa ?? desa.desa ?? 'Desa');

  const context: DesaRouteContext = {
    periodeId,
    desaId: String(desaId),
    namaDesa,
    desa,
    periode,
  };

  const menus = [
    { label: 'Detail Desa', to: '', icon: FileText },
    { label: 'Pemetaan Prodi', to: 'pemetaan-prodi', icon: LayoutGrid },
    { label: 'Peserta', to: 'peserta', icon: Users },
    { label: 'Blog', to: 'blog', icon: BookOpen },
    { label: 'Dokumen kelompok', to: 'dokumen-kelompok', icon: ClipboardList },
    { label: 'Bukti Kunjungan', to: 'bukti-kunjungan', icon: CalendarDays },
    { label: 'Nilai', to: 'nilai', icon: UserCheck },
  ];

  return (
    <div className="min-h-full bg-[#F7F9FC]">
      {/* HEADER DESA */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C7D9F5] bg-white px-5 py-4 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">{namaDesa}</h1>

            <span className="inline-flex items-center rounded-full bg-[#EAF1FF] px-3 py-1 text-[10px] font-semibold text-[#245BD6]">
              Desa KKN
            </span>

            <span className="inline-flex items-center rounded-full bg-[#EEF4FF] border border-[#C7D9F5] px-3 py-1 text-[10px] font-semibold text-[#172943]">
              Periode: {periode.nama || periode.tahunAjar || `Periode #${periodeId}`}
            </span>

            <span className="inline-flex items-center rounded-full bg-[#E5F5EF] px-3 py-1 text-[10px] font-semibold text-[#16805D]">
              {desa.status ?? 'Aktif Ditugaskan'}
            </span>
          </div>

          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#71819B]">
            <MapPin size={13} className="shrink-0 text-[#3569F6]" />
            {[
              desa.kecamatan ?? periode.kecamatan,
              desa.kabupaten ?? periode.kabupaten,
              'Provinsi Bali',
            ]
              .filter(Boolean)
              .join(', ')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/admin/kkn/periode/${periodeId}`)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#245BD6] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#1949B5] hover:shadow-md active:scale-[0.98]"
        >
          <ChevronLeft size={15} strokeWidth={2.5} />
          Kembali ke Daftar Desa
        </button>
      </div>

      {/* LAYOUT SIDEBAR DAN KONTEN */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[215px_minmax(0,1fr)]">
        {/* SIDEBAR */}
        <aside className="rounded-xl border border-[#C7D9F5] bg-white p-3 shadow-sm">
          <p className="px-2 pt-1 text-[9px] font-bold uppercase tracking-widest text-[#8A97AA]">
            Navigasi Lokal
          </p>

          <div className="mb-2 mt-1 px-2">
            <h2 className="text-xs font-bold text-[#273750]">Menu Desa</h2>
          </div>

          <nav className="space-y-1">
            {menus.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={label}
                to={to}
                end={!to}
                className={({ isActive }) =>
                  `flex min-h-[34px] items-center gap-2 rounded-md border px-2.5 py-2 text-[11px] transition ${
                    isActive
                      ? 'border-[#9DBAF3] bg-[#EAF1FF] font-semibold text-[#245BD6]'
                      : 'border-[#E1EAF8] bg-white text-[#52627A] hover:border-[#B8CCF0] hover:bg-[#F6F8FC]'
                  }`
                }
              >
                <Icon size={13} />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* KONTEN HALAMAN */}
        <main className="min-w-0 rounded-xl border border-[#C7D9F5] bg-white p-5 shadow-sm sm:p-6">
          <Outlet context={context} />
        </main>
      </div>
    </div>
  );
}
