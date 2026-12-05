import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Download,
  FileCheck,
  ChevronLeft,
  ChevronRight,
  Info,
  Calendar,
} from 'lucide-react';
import { spdService } from '../../../../services';

interface RiwayatSPDRow {
  id: number;
  perihal: string;
  periode: string;
  kelompok: string;
  sekolahTujuan: string;
  tanggalBerangkat: string;
  nomorSPD: string;
  statusPerihal: 'Aktif' | 'Non-Aktif';
}

export default function RiwayatSPD() {
  const [spdList, setSpdList] = useState<RiwayatSPDRow[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [limit, setLimit] = useState<number | 'all'>(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const res = await spdService.list({ limit: 100 });
        const amSpd = res.data.filter(
          (s) => s.jenis_program === 'asistensi_mengajar',
        );
        const targetSpd = amSpd.length > 0 ? amSpd : res.data;
        setSpdList(
          targetSpd.map((s) => ({
            id: s.id,
            perihal: s.tujuan || `Supervisi Asistensi Mengajar (${s.nama_dosen})`,
            periode: 'Asistensi Mengajar Genap 2025/2026',
            kelompok: s.nama_mahasiswa
              ? `${s.nama_mahasiswa} (${s.nim_mahasiswa})`
              : '-',
            sekolahTujuan: s.tujuan || '-',
            tanggalBerangkat: s.tanggal_berangkat
              ? s.tanggal_berangkat.slice(0, 10)
              : '-',
            nomorSPD: s.file_url
              ? s.file_url.replace(/\.pdf$/i, '').toUpperCase()
              : `SPD-AM-${String(s.id).padStart(3, '0')}`,
            statusPerihal: s.file_url ? 'Aktif' : 'Non-Aktif',
          })),
        );
      } catch {
        setSpdList([]);
      }
    })();
  }, []);

  const filteredList = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return spdList.filter(
      (item) =>
        (item.perihal ?? '').toLowerCase().includes(q) ||
        (item.periode ?? '').toLowerCase().includes(q) ||
        (item.kelompok ?? '').toLowerCase().includes(q) ||
        (item.sekolahTujuan ?? '').toLowerCase().includes(q) ||
        (item.nomorSPD ?? '').toLowerCase().includes(q)
    );
  }, [spdList, searchTerm]);

  const totalPages =
    limit === 'all'
      ? 1
      : Math.max(1, Math.ceil(filteredList.length / (limit as number)));

  const paginatedList = useMemo(() => {
    if (limit === 'all') return filteredList;
    const start = (currentPage - 1) * (limit as number);
    return filteredList.slice(start, start + (limit as number));
  }, [filteredList, currentPage, limit]);

  const handleDownload = (nomorSPD: string) => {
    setDownloadSuccess(nomorSPD);
    setTimeout(() => {
      setDownloadSuccess(null);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN (Di Luar Card) */}
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
              Riwayat Surat Perjalanan Dinas
            </h1>
          </div>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Daftar riwayat dan arsip berkas Surat Perjalanan Dinas Dosen Pembimbing yang telah diterbitkan.
          </p>
        </div>

        {/* Info Banner */}
        <div className="mb-5 flex items-start gap-3 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <Info size={17} className="shrink-0 text-[#3569F6] mt-0.5" />
          <div className="text-[11px] leading-relaxed text-[#71819B]">
            <span className="font-bold text-[#172943]">Informasi: </span>
            Halaman ini menampilkan seluruh arsip dan riwayat Surat Perjalanan Dinas (SPD) resmi
            pembimbingan Asistensi Mengajar yang telah disahkan oleh koordinator dan tata usaha.
            Anda dapat mengunduh berkas fisik SPD dalam format PDF.
          </div>
        </div>

        {/* Download Alert Notification */}
        {downloadSuccess && (
          <div className="mb-5 flex items-center gap-2 rounded-md bg-green-50 p-3 text-[11px] font-semibold text-green-700 border border-green-200 shadow-sm">
            <FileCheck size={15} className="text-green-600" />
            Mengunduh berkas Surat Perjalanan Dinas No: {downloadSuccess}...
          </div>
        )}

        {/* CARD PENCARIAN DAN KONTROL */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          {/* HEADER CARD */}
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Pencarian Riwayat SPD
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan filter dokumen SPD berdasarkan perihal, kelompok, nomor SPD, atau sekolah tujuan.
            </p>
          </div>

          {/* SEARCH DAN KONTROL */}
          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex h-9 w-full max-w-[520px] min-w-0 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari perihal, nomor SPD, sekolah..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#71819B] sm:ml-auto">
              <span>Tampilkan:</span>
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(
                    e.target.value === 'all' ? 'all' : Number(e.target.value)
                  );
                  setCurrentPage(1);
                }}
                className="h-8 rounded-md border border-[#B8CCFF] bg-white px-2.5 text-[11px] font-medium text-[#34445E] outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value="all">Semua</option>
              </select>
              <span>data</span>
            </div>
          </div>
        </div>

        {/* CARD TABEL */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#DCE7F8] bg-[#EEF4FF] text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                  <th className="w-14 px-4 py-3 text-center">No</th>
                  <th className="px-4 py-3">Perihal</th>
                  <th className="px-4 py-3">Periode</th>
                  <th className="w-20 px-4 py-3 text-center">Kelompok</th>
                  <th className="px-4 py-3">Sekolah Tujuan</th>
                  <th className="w-32 px-4 py-3">Tanggal Berangkat</th>
                  <th className="w-44 px-4 py-3">Nomor SPD</th>
                  <th className="w-28 px-4 py-3 text-center">Status</th>
                  <th className="w-24 px-4 py-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {paginatedList.length > 0 ? (
                  paginatedList.map((item, idx) => {
                    const rowNumber =
                      limit === 'all'
                        ? idx + 1
                        : (currentPage - 1) * (limit as number) + idx + 1;

                    return (
                      <tr
                        key={item.id}
                        className="border-t border-[#DCE7F8] text-[10px] text-[#465670] transition hover:bg-[#FAFBFF]"
                      >
                        <td className="px-4 py-3.5 text-center font-medium text-[#71819B]">
                          {rowNumber}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="max-w-[280px] font-semibold text-[#172943]">
                            {item.perihal}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-[#71819B] max-w-xs">
                          {item.periode}
                        </td>
                        <td className="px-4 py-3.5 text-center font-bold text-[#3569F6]">
                          {item.kelompok}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-[#172943]">
                          {item.sekolahTujuan}
                        </td>
                        <td className="px-4 py-3.5 text-[#34445E] whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Calendar size={13} className="text-[#8EA3C0]" />
                            {item.tanggalBerangkat}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[10px] font-semibold text-[#34445E]">
                          {item.nomorSPD}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[9px] font-semibold ${
                              item.statusPerihal === 'Aktif'
                                ? 'bg-green-50 text-green-600'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {item.statusPerihal}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleDownload(item.nomorSPD)}
                            className="inline-flex h-7 items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
                            title="Unduh Berkas SPD"
                          >
                            <Download size={13} />
                            Unduh
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-12 text-center text-[11px] text-[#71819B]"
                    >
                      Tidak ada riwayat SPD ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Bar */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#DCE7F8] px-4 py-3 sm:flex-row text-[11px] text-[#71819B]">
            <div>
              Menampilkan{' '}
              <span className="font-semibold text-[#172943]">
                {filteredList.length === 0
                  ? 0
                  : (currentPage - 1) * (limit === 'all' ? filteredList.length : limit) + 1}
              </span>{' '}
              sampai{' '}
              <span className="font-semibold text-[#172943]">
                {limit === 'all'
                  ? filteredList.length
                  : Math.min(currentPage * (limit as number), filteredList.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#172943]">
                {filteredList.length}
              </span>{' '}
              data
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] text-[#52627A] disabled:opacity-40 hover:bg-[#EEF4FF] transition"
              >
                <ChevronLeft size={13} />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentPage(i + 1)}
                  className={`flex h-7 w-7 items-center justify-center rounded-md text-[11px] font-semibold transition ${
                    currentPage === i + 1
                      ? 'bg-[#3569F6] text-white'
                      : 'border border-[#B8CCFF] text-[#52627A] hover:bg-[#EEF4FF]'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] text-[#52627A] disabled:opacity-40 hover:bg-[#EEF4FF] transition"
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
