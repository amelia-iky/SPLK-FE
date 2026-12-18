import {
  ArrowLeft,
  CalendarDays,
  Check,
  ClipboardList,
  Info,
  RefreshCw,
  Search,
  UserRound,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ApiError,
  jurnalService,
  pendaftaranService,
} from '../../../../services';
import {
  getDummyBimbinganList,
  getUniversalDummyList,
} from '../../../../services/hybrid';
import type { MahasiswaJurnal } from '../../OperatorMagang/JurnalHarian/DataJurnal';

type Jurnal = {
  id: number;
  tanggal: string;
  nama: string;
  isi: string;
};

type DummyJurnalRow = {
  id: number;
  nim?: string;
  tanggal?: string;
  judul?: string;
  isi?: string;
  kegiatan?: string;
};

function formatTanggal(tanggal: string) {
  const [tahun, bulan, hari] = tanggal.split('-');
  if (!tahun || !bulan || !hari) return tanggal || '-';
  return `${hari}-${bulan}-${tahun}`;
}

export default function DetailJurnalDosen() {
  const navigate = useNavigate();
  const { nim } = useParams<{ nim: string }>();

  const [mahasiswa, setMahasiswa] = useState<MahasiswaJurnal | null>(null);
  const [jurnalList, setJurnalList] = useState<Jurnal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const loadDetail = useCallback(
    async (notifyOnDone = false) => {
      if (!nim) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        const listRes = await pendaftaranService.list({
          jenis_program: 'magang',
          q: nim,
          limit: 10,
        });
        const listData =
          (listRes.data ?? []).length > 0
            ? listRes.data
            : getDummyBimbinganList('magang');
        const matched =
          listData.find((d) => d.nim_mahasiswa === nim) ||
          getDummyBimbinganList('magang').find(
            (d) => d.nim_mahasiswa === nim,
          ) ||
          listData[0];

        if (!matched) {
          setMahasiswa(null);
          setJurnalList([]);
          return;
        }

        const rawMatched = matched as typeof matched & {
          prodi?: string;
          nama_prodi?: string;
          tempat?: string;
          nama_tempat?: string;
        };

        if (matched.id < 0) {
          const dummyJurnals = getUniversalDummyList(
            '/jurnal',
          ) as DummyJurnalRow[];
          const matchedJurnals = dummyJurnals.filter((j) => j.nim === nim);
          const finalDummy =
            matchedJurnals.length > 0 ? matchedJurnals : dummyJurnals;

          setMahasiswa({
            id: matched.id,
            nama: matched.nama_mahasiswa,
            angkatan: '-',
            nim: matched.nim_mahasiswa,
            prodi: rawMatched.prodi || rawMatched.nama_prodi || '-',
            tempatMagang: rawMatched.tempat || rawMatched.nama_tempat || '-',
          });
          setJurnalList(
            finalDummy.map((j) => ({
              id: j.id,
              tanggal: j.tanggal || '2026-09-10',
              nama: j.judul || 'Kegiatan Harian',
              isi: j.isi || j.kegiatan || '-',
            })),
          );
          if (notifyOnDone) {
            setNotice('Data jurnal harian dummy berhasil dimuat ulang.');
          }
          return;
        }

        const [detail, jurnalRes] = await Promise.all([
          pendaftaranService.getById(matched.id),
          jurnalService.list(matched.id, { limit: 100 }),
        ]);
        setMahasiswa({
          id: detail.id,
          nama: detail.mahasiswa.nama,
          angkatan: String(detail.mahasiswa.angkatan),
          nim: detail.mahasiswa.nim,
          prodi: detail.mahasiswa.prodi,
          tempatMagang: detail.tempat_program?.nama || '-',
        });
        setJurnalList(
          (jurnalRes.data ?? []).map((j) => ({
            id: j.id,
            tanggal: j.tanggal,
            nama: j.judul,
            isi: j.isi,
          })),
        );
        if (notifyOnDone) {
          setNotice('Data jurnal harian berhasil dimuat ulang dari server.');
        }
      } catch (err) {
        setNotice(
          err instanceof ApiError
            ? err.message
            : 'Gagal memuat detail jurnal dari server.',
        );
      } finally {
        setIsLoading(false);
      }
    },
    [nim],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadDetail(false);
  }, [loadDetail]);

  const filteredJurnal = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return jurnalList
      .filter((item) =>
        `${item.tanggal} ${formatTanggal(item.tanggal)} ${item.nama} ${item.isi}`
          .toLowerCase()
          .includes(keyword),
      )
      .sort((a, b) =>
        sortAsc
          ? a.tanggal.localeCompare(b.tanggal)
          : b.tanggal.localeCompare(a.tanggal),
      );
  }, [jurnalList, search, sortAsc]);

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => {
      setNotice(null);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [notice]);

  function handleReset() {
    setSearch('');
    setSortAsc(true);
    void loadDetail(true);
  }

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-6">
        <div className="rounded-xl border border-[#B8CCFF] bg-white p-8 text-center">
          <p className="text-[14px] font-semibold text-[#172943]">
            Memuat detail jurnal harian...
          </p>
        </div>
      </div>
    );
  }

  if (!mahasiswa) {
    return (
      <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-6">
        <div className="rounded-xl border border-[#B8CCFF] bg-white p-8 text-center">
          <p className="text-[14px] font-semibold text-[#172943]">
            Data mahasiswa tidak ditemukan.
          </p>
          <button
            type="button"
            onClick={() => navigate('/magang/dosen/jurnal-harian')}
            className="mt-4 rounded-md bg-[#3569F6] px-4 py-2 text-[12px] font-semibold text-white"
          >
            Kembali ke Daftar Jurnal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <div className="w-full">
        <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
          <div className="w-full">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
                  Detail Jurnal Harian Magang
                </h1>
                <p className="mt-2 text-[12px] text-[#71819B]">
                  Riwayat kegiatan harian mahasiswa selama mengikuti program
                  magang.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/magang/dosen/jurnal-harian')}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] font-semibold text-[#52627A] transition hover:bg-[#EEF4FF]"
              >
                <ArrowLeft size={15} />
                Kembali
              </button>
            </div>

            <section className="mb-6 flex items-start gap-3 rounded-[10px] border border-[#B8CCFF] bg-[#EEF4FF] p-4">
              <Info size={19} className="mt-0.5 shrink-0 text-[#3569F6]" />
              <div>
                <h2 className="text-[11px] font-bold text-[#3569F6]">
                  INFORMASI
                </h2>
                <p className="mt-1 text-[12px] leading-5 text-[#52627A]">
                  Halaman ini menampilkan catatan kegiatan harian yang telah
                  dibuat oleh mahasiswa selama pelaksanaan magang.
                </p>
              </div>
            </section>

            <section className="mb-6 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.04)]">
              <div className="mb-4 flex items-center gap-2">
                <UserRound size={17} className="text-[#3569F6]" />
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Informasi Mahasiswa
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                {[
                  ['Nama Mahasiswa', mahasiswa.nama],
                  ['NIM', mahasiswa.nim],
                  ['Program Studi', mahasiswa.prodi],
                  ['Tempat Magang', mahasiswa.tempatMagang],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[10px] font-medium text-[#91A4BF]">
                      {label}
                    </p>
                    <p className="mt-1 text-[12px] font-semibold text-[#273750]">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-6 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.04)]">
              <div className="mb-4">
                <div className="flex items-center gap-2">
                  <ClipboardList size={17} className="text-[#3569F6]" />
                  <h2 className="text-[13px] font-bold text-[#172943]">
                    Data Jurnal Harian
                  </h2>
                </div>
                <p className="mt-1 text-[11px] text-[#71819B]">
                  Daftar aktivitas harian yang dicatat oleh mahasiswa.
                </p>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex h-10 w-full max-w-130 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
                  <Search size={16} className="shrink-0 text-[#8EA3C0]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Cari tanggal, nama jurnal, atau isi jurnal..."
                    className="w-full bg-transparent text-[12px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  title="Muat ulang data"
                  aria-label="Muat ulang data"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#8295B0] transition hover:bg-blue-50 hover:text-[#3569F6]"
                >
                  <RefreshCw size={16} />
                </button>
              </div>
            </section>

            <section className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.04)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-212.5 border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#D9E5F7] bg-[#EEF4FF]">
                      <th className="w-15 px-4 py-4 text-[10px] font-bold uppercase text-[#52627A]">
                        No.
                      </th>
                      <th className="w-33.75 px-4 py-4">
                        <button
                          type="button"
                          onClick={() => setSortAsc((current) => !current)}
                          className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#52627A] hover:text-[#3569F6]"
                        >
                          <CalendarDays size={13} />
                          Tanggal
                          {sortAsc ? <span>↑</span> : <span>↓</span>}
                        </button>
                      </th>
                      <th className="w-61.25 px-4 py-4 text-[10px] font-bold uppercase text-[#52627A]">
                        Nama Jurnal
                      </th>
                      <th className="px-4 py-4 text-[10px] font-bold uppercase text-[#52627A]">
                        Isi Jurnal
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredJurnal.map((item, index) => (
                      <tr
                        key={item.id}
                        className="border-b border-[#EDF1F7] last:border-b-0 transition hover:bg-[#F8FAFF]"
                      >
                        <td className="px-4 py-4 align-top text-[11px] text-[#61718A]">
                          {index + 1}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 align-top text-[11px] text-[#52627A]">
                          {formatTanggal(item.tanggal)}
                        </td>
                        <td className="px-4 py-4 align-top text-[11px] font-semibold leading-5 text-[#273750]">
                          {item.nama}
                        </td>
                        <td className="px-4 py-4 align-top text-[11px] leading-[1.8] text-[#52627A]">
                          {item.isi}
                        </td>
                      </tr>
                    ))}

                    {filteredJurnal.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-5 py-12 text-center text-[12px] text-[#8A99B0]"
                        >
                          Tidak ada jurnal yang sesuai dengan pencarian.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-[#EDF1F7] px-4 py-3">
                <p className="text-[10px] text-[#8A99B0]">
                  Menampilkan {filteredJurnal.length} dari {jurnalList.length}{' '}
                  jurnal
                </p>
              </div>
            </section>
          </div>

          {/* Notifikasi */}
          {notice && (
            <div
              role="status"
              aria-live="polite"
              className="fixed right-5 top-5 z-100 flex w-81.5 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <Check size={19} />
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-[#172943]">
                  Sinkronisasi
                </p>
                <p className="mt-1 text-[11px] leading-4 text-[#71819B]">
                  {notice}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Tutup notifikasi"
                className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
