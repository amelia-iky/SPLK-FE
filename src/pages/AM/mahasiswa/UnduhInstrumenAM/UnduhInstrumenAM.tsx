import {
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleMinus,
  FileDown,
  FileText,
  Info,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import HybridDataBanner from '../../../../components/common/HybridDataBanner';
import { amService } from '../../../../services';

type Instrument = {
  id: number;
  name: string;
  description: string;
  type: 'PDF' | 'DOCX';
  status: 'Tersedia' | 'Tidak Tersedia';
};

const initialInstruments: Instrument[] = [
  {
    id: 1,
    name: 'Lembar Observasi Awal Lingkungan Sekolah Mitra',
    description:
      'Form identifikasi sarana, prasarana & kultur sekolah • Rev 2.1',
    type: 'PDF',
    status: 'Tersedia',
  },
  {
    id: 2,
    name: 'Format Rencana Pelaksanaan Pembelajaran (RPP / Modul Ajar)',
    description:
      'Standar kurikulum Merdeka Belajar Universitas Pendidikan Ganesha',
    type: 'DOCX',
    status: 'Tersedia',
  },
  {
    id: 3,
    name: 'Lembar Penilaian Kinerja Asistensi oleh Guru Pamong',
    description:
      'Rubrik kompetensi pedagogik, sosial, kepribadian & profesional',
    type: 'PDF',
    status: 'Tersedia',
  },
  {
    id: 4,
    name: 'Form Evaluasi Bimbingan Dosen Pembimbing Lapangan (DPL)',
    description: 'Dokumen monitoring berkala & catatan supervisi tatap muka',
    type: 'PDF',
    status: 'Tidak Tersedia',
  },
];

const normalizeInstrumentType = (rawType?: string): Instrument['type'] => {
  const upper = rawType?.trim().toUpperCase();
  return upper === 'DOCX' ? 'DOCX' : 'PDF';
};

function downloadTextFile(name: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function UnduhInstrumenAM() {
  const [instruments, setInstruments] =
    useState<Instrument[]>(initialInstruments);

  useEffect(() => {
    let active = true;
    amService
      .listDokumenInstrumen()
      .then((res) => {
        if (!active || res.data.length === 0) return;
        setInstruments(
          res.data.map((d) => ({
            id: d.id,
            name: d.nama,
            description: d.deskripsi || '-',
            type: normalizeInstrumentType(d.tipe),
            status:
              d.status === 'aktif' || d.status === 'Tersedia'
                ? 'Tersedia'
                : 'Tidak Tersedia',
          })),
        );
      })
      .catch(() => {
        // Pertahankan data contoh jika gagal memuat
      });
    return () => {
      active = false;
    };
  }, []);

  const [search, setSearch] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [page, setPage] = useState(1);

  const pageSize = 5;

  const filteredInstruments = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return instruments.filter(
      (instrument) =>
        instrument.name.toLowerCase().includes(keyword) ||
        instrument.description.toLowerCase().includes(keyword),
    );
  }, [instruments, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredInstruments.length / pageSize),
  );

  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;

  const visibleInstruments = filteredInstruments.slice(
    startIndex,
    startIndex + pageSize,
  );

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await amService.listDokumenInstrumen();
      if (res.data.length > 0) {
        setInstruments(
          res.data.map((d) => ({
            id: d.id,
            name: d.nama,
            description: d.deskripsi || '-',
            type: normalizeInstrumentType(d.tipe),
            status:
              d.status === 'aktif' || d.status === 'Tersedia'
                ? 'Tersedia'
                : 'Tidak Tersedia',
          })),
        );
      }
    } catch {
      // Pertahankan data yang sedang tampil jika gagal sinkronisasi
    } finally {
      setSyncing(false);
    }
  };

  const handleDownload = (instrument: Instrument) => {
    if (instrument.status !== 'Tersedia') return;

    // File contoh untuk pengujian frontend.
    // Ganti dengan URL file resmi saat backend tersedia.
    const content = [
      instrument.name,
      '',
      instrument.description,
      '',
      'Berkas ini merupakan contoh untuk pengembangan frontend SPLK.',
      'File instrumen resmi belum terhubung ke backend.',
    ].join('\n');

    downloadTextFile(
      `Instrumen_AM_${instrument.id}.txt`,
      content,
      'text/plain;charset=utf-8',
    );
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Unduh Instrumen
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola dan unduh instrumen penilaian serta observasi untuk program
            Asistensi Mengajar.
          </p>
        </div>

        <HybridDataBanner />

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Instrumen
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Daftar instrumen penilaian dan lembar observasi yang tersedia.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            {/* SEARCH */}
            <div className="flex h-9 w-full max-w-130 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                value={search}
                onChange={(event) => handleSearch(event.target.value)}
                placeholder="Cari instrumen penilaian / lembar observasi..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => handleSearch('')}
                  aria-label="Hapus pencarian"
                  className="shrink-0 text-[#8EA3C0] hover:text-[#3569F6]"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* REFRESH */}
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleSync}
                disabled={syncing}
                title="Sinkronisasi data"
                aria-label="Sinkronisasi data"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF] disabled:opacity-60"
              >
                <RefreshCw
                  size={15}
                  className={syncing ? 'animate-spin' : ''}
                />
              </button>
            </div>
          </div>
        </div>

        {/* CARD TABEL */}
        <div className="overflow-visible rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          {/* HEADER CARD TABEL */}
          <div className="flex flex-col gap-1 border-b border-[#E8EEF7] px-4 py-4 sm:px-5">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Daftar Instrumen
                </h2>
                <p className="mt-1 text-[11px] text-[#71819B]">
                  Dokumen instrumen resmi disinkronisasi melalui sistem
                  pangkalan data Pembelajaran Luar Kampus Undiksha.
                </p>
              </div>
            </div>

            {/* Petunjuk */}
            <div className="mt-2 flex gap-2 rounded-md border border-[#B8CCFF] bg-[#EEF4FF] px-3 py-2.5">
              <Info size={14} className="mt-0.5 shrink-0 text-[#3569F6]" />
              <p className="text-[11px] leading-5 text-[#465670]">
                Pastikan mencocokkan kode rombel sekolah mitra sebelum mengunduh
                format cetak.
              </p>
            </div>
          </div>

          {/* TABEL */}
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-[740px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[6%] px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    NO
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    NAMA DOKUMEN / KETERANGAN INSTRUMEN
                  </th>
                  <th className="w-[12%] px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    JENIS BERKAS
                  </th>
                  <th className="w-[15%] px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    STATUS
                  </th>
                  <th className="w-[10%] px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    AKSI
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleInstruments.map((instrument, index) => {
                  const available = instrument.status === 'Tersedia';

                  return (
                    <tr
                      key={instrument.id}
                      className="border-b border-[#EDF1F7] last:border-0 hover:bg-[#FCFDFF]"
                    >
                      <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                        {startIndex + index + 1}
                      </td>

                      <td className="px-3 py-4">
                        <p className="text-[10px] font-semibold leading-5 text-[#273750]">
                          {instrument.name}
                        </p>
                        <p className="mt-0.5 text-[10px] leading-4 text-[#8291A8]">
                          {instrument.description}
                        </p>
                      </td>

                      <td className="px-3 py-4 text-center">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[9px] font-semibold text-[#3569F6]">
                          <FileText
                            size={10}
                            className={
                              instrument.type === 'PDF'
                                ? 'text-rose-500'
                                : 'text-[#3569F6]'
                            }
                          />
                          {instrument.type}
                        </span>
                      </td>

                      <td className="px-3 py-4 text-center">
                        {available ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-600">
                            <CircleCheck size={10} />
                            Tersedia
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[9px] font-semibold text-rose-600">
                            <CircleMinus size={10} />
                            Tidak Tersedia
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleDownload(instrument)}
                          disabled={!available}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-2.5 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <FileDown size={13} />
                          Unduh
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {visibleInstruments.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center">
                      <div className="mx-auto flex max-w-75 flex-col items-center">
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF] text-[#3569F6]">
                          <FileText size={22} />
                        </div>
                        <p className="text-[11px] font-semibold text-[#52627A]">
                          Instrumen tidak ditemukan
                        </p>
                        <p className="mt-1 text-[10px] text-[#91A0B5]">
                          Coba gunakan kata kunci pencarian lainnya.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredInstruments.length === 0 ? 0 : startIndex + 1}–
                {Math.min(startIndex + pageSize, filteredInstruments.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredInstruments.length}
              </span>{' '}
              instrumen
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Halaman sebelumnya"
                disabled={currentPage <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setPage(number)}
                    className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold ${
                      currentPage === number
                        ? 'bg-[#3569F6] text-white'
                        : 'border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC]'
                    }`}
                  >
                    {number}
                  </button>
                ),
              )}

              <button
                type="button"
                aria-label="Halaman berikutnya"
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
