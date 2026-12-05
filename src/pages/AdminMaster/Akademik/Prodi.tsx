import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Info,
} from 'lucide-react';
import { ApiError, akademikService } from '../../../services';

export type ProdiItem = {
  id: number;
  kodeProdi: string;
  namaProdi: string;
  jenjang: string;
  jurusan: string;
  fakultas: string;
};

export default function MasterProdi() {
  const [prodiData, setProdiData] = useState<ProdiItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterJenjang, setFilterJenjang] = useState<'Semua' | 'S1' | 'D3'>('Semua');
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const fetchProdi = useCallback(async (notifyOnDone = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const [prodiRes, jurusanRes, fakultasRes] = await Promise.all([
        akademikService.listProgramStudi(),
        akademikService.listJurusan(),
        akademikService.listFakultas(),
      ]);
      const fakMap = new Map(fakultasRes.data.map((f) => [f.id, f.nama]));
      const jurMap = new Map(jurusanRes.data.map((j) => [j.id, j]));

      setProdiData(
        prodiRes.data.map((p) => {
          const jur = jurMap.get(p.id_jurusan);
          const kode = p.kode || String(p.id).padStart(5, '0');
          return {
            id: p.id,
            kodeProdi: kode,
            namaProdi: p.nama,
            jenjang: kode.startsWith('3') ? 'D3' : 'S1',
            jurusan: p.nama_jurusan || jur?.nama || '-',
            fakultas: jur ? fakMap.get(jur.id_fakultas) || '-' : '-',
          };
        }),
      );
      if (notifyOnDone) {
        showNotice('Data program studi berhasil disegarkan dari server.');
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal memuat data program studi dari server.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProdi(false);
  }, [fetchProdi]);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prodiData.filter((p) => {
      const matchSearch =
        !q ||
        p.kodeProdi.toLowerCase().includes(q) ||
        p.namaProdi.toLowerCase().includes(q) ||
        p.jurusan.toLowerCase().includes(q) ||
        p.fakultas.toLowerCase().includes(q);

      const matchJenjang =
        filterJenjang === 'Semua' || p.jenjang === filterJenjang;

      return matchSearch && matchJenjang;
    });
  }, [prodiData, search, filterJenjang]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, safePage, pageSize]);

  const handleRefresh = () => {
    setSearch('');
    setFilterJenjang('Semua');
    setPage(1);
    void fetchProdi(true);
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 font-sans text-[#24334D] sm:p-6 lg:p-7">
      <div className="w-full">
        {/* HEADER */}
        <header className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Data Akademik — Program Studi
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Daftar seluruh program studi di lingkungan Universitas Pendidikan Ganesha (Read-only data akademik).
          </p>
        </header>

        {/* INFO BANNER */}
        <div className="mb-6 flex items-start gap-3 rounded-[10px] border border-[#B8CCFF] bg-[#EEF4FF] p-4">
          <Info size={17} className="mt-0.5 shrink-0 text-[#3569F6]" />
          <div>
            <p className="text-[10px] font-bold tracking-wide text-[#3569F6]">
              INFORMASI AKADEMIK
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[#354660]">
              Data program studi merupakan master akademik referensi mahasiswa dan dosen Undiksha untuk penetapan kepesertaan MBKM.
            </p>
          </div>
        </div>

        {/* CARD PENCARIAN & FILTER */}
        <section className="mb-6 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_3px_7px_rgba(31,52,80,0.08)]">
          <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[13px] font-bold text-[#172943]">
                Daftar Program Studi
              </h2>
              <p className="mt-1 text-[10px] text-[#8291A8]">
                Pencarian dan filter program studi berdasarkan jenjang, jurusan, dan fakultas.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex h-9 min-w-0 max-w-[520px] flex-1 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari kode, nama prodi, jurusan, atau fakultas..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="text-[#8EA3C0] hover:text-[#52627A]"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-[11px] text-[#52627A]">
                <span className="font-semibold">Jenjang:</span>
                <select
                  value={filterJenjang}
                  onChange={(e) => {
                    setFilterJenjang(e.target.value as 'Semua' | 'S1' | 'D3');
                    setPage(1);
                  }}
                  className="h-9 rounded-md border border-[#B8CCFF] bg-white px-2.5 py-1 text-[11px] text-[#273750] outline-none focus:border-[#3569F6]"
                >
                  <option value="Semua">Semua Jenjang</option>
                  <option value="S1">S1 (Sarjana)</option>
                  <option value="D3">D3 (Diploma)</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                title="Sinkronisasi data"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] text-[#8295B0] transition hover:bg-blue-50 hover:text-[#3569F6]"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>
        </section>

        {/* NOTIFIKASI TOAST */}
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="fixed right-5 top-5 z-[70] flex w-[326px] max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
          >
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check size={19} strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 pr-1">
              <p className="text-[12px] font-semibold text-[#24334D]">
                Berhasil
              </p>
              <p className="mt-1 text-[11px] leading-4 text-[#71819B]">
                {notice}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Tutup notifikasi"
              className="shrink-0 rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* TABEL DATA PROGRAM STUDI */}
        <section className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#D9E5F7] bg-[#EEF4FF]">
                  <th className="px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO.
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    KODE PRODI
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    PROGRAM STUDI
                  </th>
                  <th className="px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    JENJANG
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    JURUSAN
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    FAKULTAS
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-[12px] text-[#8A99B0]"
                    >
                      Memuat data program studi...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-[12px] text-red-600"
                    >
                      {error}
                    </td>
                  </tr>
                ) : paginatedData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-[12px] text-[#8A99B0]"
                    >
                      Tidak ada program studi yang sesuai dengan pencarian atau filter.
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#FCFDFF]"
                    >
                      <td className="px-3 py-3 text-[10px] text-[#465670]">
                        {(safePage - 1) * pageSize + index + 1}
                      </td>
                      <td className="px-3 py-3 text-[10px] font-mono text-[#52627A]">
                        {item.kodeProdi}
                      </td>
                      <td className="px-3 py-3 text-[10px] font-semibold text-[#273750]">
                        {item.namaProdi}
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[9px] font-semibold ${
                            item.jenjang === 'S1'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {item.jenjang}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[10px] text-[#465670]">
                        {item.jurusan}
                      </td>
                      <td className="px-3 py-3 text-[10px] text-[#465670]">
                        {item.fakultas}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="flex flex-col gap-3 border-t border-[#EDF1F7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[9px] text-[#8A99B0]">
              Menampilkan{' '}
              {filteredData.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filteredData.length)} dari{' '}
              {filteredData.length} data program studi
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((c) => Math.max(1, c - 1))}
                aria-label="Halaman sebelumnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E1E8F2] text-[#8295B0] disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="px-2 text-[10px] font-medium text-[#465670]">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((c) => Math.min(totalPages, c + 1))}
                aria-label="Halaman selanjutnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E1E8F2] text-[#8295B0] disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
