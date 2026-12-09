import { Check, ChevronLeft, ChevronRight, Info, RefreshCw, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import HybridDataBanner from '../../../components/common/HybridDataBanner';
import { ApiError, akademikService } from '../../../services';

export type FakultasItem = {
  id: number;
  kodeFakultas: string;
  namaFakultas: string;
  kode: string;
};

export default function MasterFakultas() {
  const [fakultasData, setFakultasData] = useState<FakultasItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const fetchFakultas = useCallback(async (notifyOnDone = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await akademikService.listFakultas();
      setFakultasData(
        res.data.map((f) => ({
          id: f.id,
          kodeFakultas: f.kode || String(f.id).padStart(2, '0'),
          namaFakultas: f.nama,
          kode: f.kode || '-',
        }))
      );
      if (notifyOnDone) {
        showNotice('Data fakultas berhasil disegarkan dari server.');
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Gagal memuat data fakultas dari server.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadInitial = async () => {
      try {
        const res = await akademikService.listFakultas();
        if (!isMounted) return;
        setFakultasData(
          res.data.map((f) => ({
            id: f.id,
            kodeFakultas: f.kode || String(f.id).padStart(2, '0'),
            namaFakultas: f.nama,
            kode: f.kode || '-',
          }))
        );
      } catch (err) {
        if (!isMounted) return;
        const msg =
          err instanceof ApiError ? err.message : 'Gagal memuat data fakultas dari server.';
        setError(msg);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadInitial();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return fakultasData;
    return fakultasData.filter(
      (f) =>
        f.kodeFakultas.toLowerCase().includes(q) ||
        f.namaFakultas.toLowerCase().includes(q) ||
        f.kode.toLowerCase().includes(q)
    );
  }, [fakultasData, search]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, safePage, pageSize]);

  const handleRefresh = () => {
    setSearch('');
    setPage(1);
    void fetchFakultas(true);
  };

  return (
    <div className='min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 font-sans text-[#24334D] sm:p-6 lg:p-7'>
      <div className='w-full p-7'>
        {/* HEADER */}
        <header className='mb-5'>
          <h1 className='text-[22px] font-bold tracking-[-0.4px] text-[#172943]'>
            Data Akademik — Fakultas
          </h1>
          <p className='mt-2 text-[12px] leading-5 text-[#71819B]'>
            Daftar seluruh fakultas di lingkungan Universitas Pendidikan Ganesha (Read-only data
            akademik).
          </p>
        </header>

        <HybridDataBanner />

        {/* INFO BANNER */}
        <div className='mb-6 flex items-start gap-3 rounded-[10px] border border-[#B8CCFF] bg-[#EEF4FF] p-4'>
          <Info size={17} className='mt-0.5 shrink-0 text-[#3569F6]' />
          <div>
            <p className='text-[10px] font-bold tracking-wide text-[#3569F6]'>INFORMASI AKADEMIK</p>
            <p className='mt-1 text-[11px] leading-5 text-[#354660]'>
              Data fakultas merupakan referensi master akademik yang tersinkronisasi langsung dari
              sistem informasi akademik universitas dan bersifat read-only.
            </p>
          </div>
        </div>

        {/* CARD PENCARIAN */}
        <section className='mb-6 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_3px_7px_rgba(31,52,80,0.08)]'>
          <div className='mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center'>
            <div>
              <h2 className='text-[13px] font-bold text-[#172943]'>Daftar Fakultas</h2>
              <p className='mt-1 text-[10px] text-[#8291A8]'>
                Daftar 9 fakultas dan pascasarjana resmi di Universitas Pendidikan Ganesha.
              </p>
            </div>
          </div>

          <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex h-9 min-w-0 max-w-130 flex-1 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3'>
              <Search size={15} className='shrink-0 text-[#8EA3C0]' />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder='Cari kode, nama fakultas, atau kode...'
                className='w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]'
              />
              {search && (
                <button
                  type='button'
                  onClick={() => setSearch('')}
                  className='text-[#8EA3C0] hover:text-[#52627A]'
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className='flex shrink-0 items-center gap-2'>
              <button
                type='button'
                onClick={handleRefresh}
                title='Sinkronisasi data'
                className='flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] text-[#8295B0] transition hover:bg-blue-50 hover:text-[#3569F6]'
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>
        </section>

        {/* NOTIFIKASI TOAST */}
        {notice && (
          <div
            role='status'
            aria-live='polite'
            className='fixed right-5 top-5 z-70 flex w-81.5 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]'
          >
            <div className='mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600'>
              <Check size={19} strokeWidth={2} />
            </div>
            <div className='min-w-0 flex-1 pr-1'>
              <p className='text-[12px] font-semibold text-[#24334D]'>Berhasil</p>
              <p className='mt-1 text-[11px] leading-4 text-[#71819B]'>{notice}</p>
            </div>
            <button
              type='button'
              onClick={() => setNotice(null)}
              aria-label='Tutup notifikasi'
              className='shrink-0 rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600'
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* TABEL DATA FAKULTAS */}
        <section className='overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.04)]'>
          <div className='overflow-x-auto'>
            <table className='w-full min-w-162.5 border-collapse text-left'>
              <thead>
                <tr className='border-b border-[#D9E5F7] bg-[#EEF4FF]'>
                  <th className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                    NO.
                  </th>
                  <th className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                    KODE FAKULTAS
                  </th>
                  <th className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                    NAMA FAKULTAS
                  </th>
                  <th className='px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]'>
                    KODE
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={4} className='px-4 py-12 text-center text-[12px] text-[#8A99B0]'>
                      Memuat data fakultas...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={4} className='px-4 py-12 text-center text-[12px] text-red-600'>
                      {error}
                    </td>
                  </tr>
                ) : paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={4} className='px-4 py-12 text-center text-[12px] text-[#8A99B0]'>
                      Tidak ada data fakultas yang sesuai dengan pencarian.
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((item, index) => (
                    <tr
                      key={item.id}
                      className='border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#FCFDFF]'
                    >
                      <td className='px-3 py-3 text-[10px] text-[#465670]'>
                        {(safePage - 1) * pageSize + index + 1}
                      </td>
                      <td className='px-3 py-3 text-[10px] font-mono text-[#52627A]'>
                        {item.kodeFakultas}
                      </td>
                      <td className='px-3 py-3 text-[10px] font-semibold text-[#273750]'>
                        {item.namaFakultas}
                      </td>
                      <td className='px-3 py-3 text-center'>
                        <span className='inline-block rounded bg-blue-50 px-2 py-0.5 text-[9px] font-semibold text-blue-700'>
                          {item.kode}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className='flex flex-col gap-3 border-t border-[#EDF1F7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between'>
            <p className='text-[9px] text-[#8A99B0]'>
              Menampilkan {filteredData.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filteredData.length)} dari {filteredData.length} data
              fakultas
            </p>
            <div className='flex items-center gap-1'>
              <button
                type='button'
                disabled={safePage <= 1}
                onClick={() => setPage((c) => Math.max(1, c - 1))}
                aria-label='Halaman sebelumnya'
                className='flex h-7 w-7 items-center justify-center rounded-md border border-[#E1E8F2] text-[#8295B0] disabled:opacity-40 hover:bg-slate-50'
              >
                <ChevronLeft size={14} />
              </button>
              <span className='px-2 text-[10px] font-medium text-[#465670]'>
                {safePage} / {totalPages}
              </span>
              <button
                type='button'
                disabled={safePage >= totalPages}
                onClick={() => setPage((c) => Math.min(totalPages, c + 1))}
                aria-label='Halaman selanjutnya'
                className='flex h-7 w-7 items-center justify-center rounded-md border border-[#E1E8F2] text-[#8295B0] disabled:opacity-40 hover:bg-slate-50'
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
