import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HybridDataBanner from '../../../../components/common/HybridDataBanner';
import { ApiError, periodeService } from '../../../../services';
import { setDummyFallbackStatus } from '../../../../services/api';

export type PeriodeKKNData = {
  id: number;
  tahunAjar: string;
  semester: string;
  putaran: number;
  kabupaten: string;
  kecamatan: string;
  desa: string;
  status: string;
  disimpanPada: string;
  detail: Record<string, unknown>;
};

export const STORAGE_KEY = 'periode-kkn-data';

export default function PeriodeKKN() {
  const navigate = useNavigate();
  const [data, setData] = useState<PeriodeKKNData[]>([]);
  const [usedFallback, setUsedFallback] = useState(false);
  const [bannerMessage, setBannerMessage] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');
  const pageSize = 5;

  const fetchPeriode = useCallback(
    async (notifyOnDone = false, isActive?: () => boolean) => {
      try {
        const res = await periodeService.list({
          jenis_program: 'kkn',
          limit: 100,
        });
        if (isActive && !isActive()) return;

        let existingLocal: PeriodeKKNData[] = [];
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) existingLocal = JSON.parse(raw) as PeriodeKKNData[];
        } catch {
          existingLocal = [];
        }

        let hasFallbackField = false;
        const mapped = res.data.map((p) => {
          const semLower = (p.tahun_semester || '').toLowerCase();
          const prev = existingLocal.find((e) => e.id === p.id);
          const missingLocation =
            !prev?.kabupaten || !prev?.kecamatan || prev?.putaran === undefined;
          if (missingLocation) hasFallbackField = true;

          return {
            id: p.id,
            tahunAjar: p.tahun_semester || p.nama,
            semester: semLower.includes('genap') ? 'Genap' : 'Ganjil',
            putaran: prev?.putaran ?? 1,
            kabupaten: prev?.kabupaten ?? 'Kabupaten Klungkung',
            kecamatan: prev?.kecamatan ?? 'Banjarangkan',
            desa: prev?.desa ?? p.nama,
            status:
              p.status === 'aktif'
                ? 'Aktif'
                : p.status === 'selesai'
                  ? 'Selesai'
                  : 'Draft',
            disimpanPada: p.created_at,
            detail: prev?.detail ?? {},
          };
        });

        const shouldShowBanner = mapped.length === 0 || hasFallbackField;
        const msg =
          mapped.length === 0
            ? 'Daftar periode KKN kosong di server; menampilkan fallback tampilan.'
            : 'Sebagian atribut lokasi atau putaran periode menggunakan nilai bawaan lokal karena belum tersedia di respons server.';

        setUsedFallback(shouldShowBanner);
        setBannerMessage(msg);
        setDummyFallbackStatus(shouldShowBanner, msg);

        setData(mapped);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
        } catch {
          // ignore storage quota errors
        }
        if (notifyOnDone) {
          setNotice('Daftar periode berhasil dimuat ulang dari server.');
        }
      } catch (err) {
        if (isActive && !isActive()) return;
        const msg =
          err instanceof ApiError
            ? `${err.message} — menampilkan mode fallback lokal.`
            : 'Gagal memuat periode KKN dari server; menampilkan mode fallback lokal.';
        setUsedFallback(true);
        setBannerMessage(msg);
        setDummyFallbackStatus(true, msg);
        setNotice(msg);
      }
    },
    [],
  );

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) void fetchPeriode(false, () => active);
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
      setDummyFallbackStatus(false);
    };
  }, [fetchPeriode]);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) =>
      [
        item.tahunAjar,
        item.semester,
        item.putaran,
        item.kabupaten,
        item.kecamatan,
        item.desa,
        item.status,
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [data, search]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleData = filteredData.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  function hapusData() {
    setNotice(
      'Penghapusan periode tidak tersedia di server; gunakan aktivasi/penyelesaian periode.',
    );
  }

  function sinkronisasi() {
    setSearch('');
    setPage(1);
    void fetchPeriode(true);
  }

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  return (
    <div className="min-h-full bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        <HybridDataBanner
          visible={usedFallback}
          message={
            bannerMessage ||
            'Sebagian atribut lokasi atau putaran periode menggunakan nilai bawaan lokal.'
          }
        />

        <header className="mb-5">
          <h1 className="text-[22px] font-bold tracking-tight text-[#172943]">
            Periode KKN
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola periode pelaksanaan dan putaran program Kuliah Kerja Nyata.
          </p>
        </header>

        <section className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Periode KKN
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan kelola data periode pelaksanaan KKN.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex h-9 min-w-0 max-w-130 flex-1 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari tahun ajar, putaran, atau lokasi..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => navigate('/admin/kkn/periode/tambah')}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-3 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]"
              >
                <Plus size={15} />
                Tambah Data
              </button>

              <button
                type="button"
                onClick={sinkronisasi}
                title="Muat ulang daftar"
                aria-label="Muat ulang daftar"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
              >
                <RefreshCw size={15} />
              </button>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-195 border-collapse text-left">
              <thead>
                <tr className="border-b border-[#D9E5F7] bg-[#EEF4FF]">
                  {[
                    'NO.',
                    'TAHUN AJAR',
                    'SEMESTER',
                    'PUTARAN',
                    'LOKASI KKN',
                    'STATUS',
                    'DISIMPAN PADA',
                    'AKSI',
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-4 py-4 text-[9px] font-bold tracking-wide text-[#52627A]"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {visibleData.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#EDF1F7] last:border-0 hover:bg-[#F8FAFF]"
                  >
                    <td className="px-4 py-4 text-[11px] text-[#465670]">
                      {(safePage - 1) * pageSize + index + 1}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-[11px] font-semibold text-[#273750]">
                      {item.tahunAjar}
                    </td>
                    <td className="px-4 py-4 text-[11px] text-[#52627A]">
                      {item.semester}
                    </td>
                    <td className="px-4 py-4 text-[11px] text-[#52627A]">
                      {item.putaran}
                    </td>
                    <td className="px-4 py-4 text-[11px] text-[#52627A]">
                      <p>{item.desa || '-'}</p>
                      <p className="mt-1 text-[10px] text-[#8A99B0]">
                        {item.kecamatan || '-'}, {item.kabupaten || '-'}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                          item.status === 'Aktif'
                            ? 'bg-[#E4F3EC] text-[#16805D]'
                            : 'bg-[#FDECEC] text-[#D64545]'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-mono text-[9px] text-[#8291A8]">
                      {item.disimpanPada}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          title="Detail periode"
                          aria-label="Detail periode"
                          onClick={() =>
                            navigate(`/admin/kkn/periode/${item.id}`)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-[#F3F7FF] text-[#3569F6] hover:bg-blue-100"
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          type="button"
                          title="Hapus periode"
                          aria-label="Hapus periode"
                          onClick={hapusData}
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-red-200 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {visibleData.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-12 text-center text-[12px] text-[#8A99B0]"
                    >
                      Tidak ada data periode yang sesuai dengan pencarian.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#EDF1F7] px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8A99B0]">
              Menampilkan{' '}
              {filteredData.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filteredData.length)} dari{' '}
              {filteredData.length} periode
            </p>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                aria-label="Halaman sebelumnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E1E8F2] text-[#8295B0] disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setPage(number)}
                    className={`h-7 min-w-7 rounded-md border px-2 text-[10px] ${
                      safePage === number
                        ? 'border-[#3569F6] bg-[#3569F6] font-semibold text-white'
                        : 'border-[#E1E8F2] text-[#61718A] hover:bg-blue-50'
                    }`}
                  >
                    {number}
                  </button>
                ),
              )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                aria-label="Halaman berikutnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E1E8F2] text-[#8295B0] disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>
      </div>

      {notice && (
        <div
          role="status"
          className="fixed right-5 top-5 z-100 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-[12px] text-[#273750] shadow-lg"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
