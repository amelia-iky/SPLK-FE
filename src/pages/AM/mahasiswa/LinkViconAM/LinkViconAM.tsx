import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Video,
  CalendarDays,
  ExternalLink,
  X,
  ChevronLeft,
  ChevronRight,
  Eye,
  Download,
  FileText,
} from 'lucide-react';

type ViconStatus = 'Aktif' | 'Tidak Aktif';

type ViconFoto = {
  name: string;
  type: string;
  size: number;
  dataUrl: string;
};

type ViconItem = {
  id: number;
  namaKegiatan: string;
  tanggal: string;
  linkVicon: string;
  linkRekaman: string;
  status: ViconStatus;
  deskripsi: string;
  foto: ViconFoto | null;
};

const STORAGE_KEY = 'dosen-am-link-vicon';

const INITIAL_VICON_DATA: ViconItem[] = [
  {
    id: 1,
    namaKegiatan: 'Pembekalan & Pengarahan Mahasiswa AM',
    tanggal: '2026-09-14',
    linkVicon: 'https://meet.google.com/und-am26-pbk',
    linkRekaman: 'https://drive.google.com/file/rec-am26-pbk',
    status: 'Aktif',
    deskripsi:
      'Pembekalan awal pelaksanaan Asistensi Mengajar mengenai tata tertib sekolah mitra, penyusunan perangkat ajar, dan pelaporan jurnal harian.',
    foto: null,
  },
  {
    id: 2,
    namaKegiatan: 'Sosialisasi Pelaksanaan Asistensi Mengajar',
    tanggal: '2026-09-16',
    linkVicon: 'https://meet.google.com/und-am26-sos',
    linkRekaman: '',
    status: 'Aktif',
    deskripsi:
      'Koordinasi teknis antara Dosen Pembimbing Lapangan, Guru Pamong, dan mahasiswa peserta AM terkait jadwal observasi dan asistensi.',
    foto: null,
  },
  {
    id: 3,
    namaKegiatan: 'Pembekalan Teknis Asistensi Mengajar',
    tanggal: '2026-09-18',
    linkVicon: 'https://meet.google.com/und-am26-teknis',
    linkRekaman: '',
    status: 'Aktif',
    deskripsi:
      'Penjelasan teknis pengisian logbook, penyusunan program kerja, dan persiapan terjun ke sekolah mitra.',
    foto: null,
  },
];

function formatTanggal(isoDate: string): string {
  if (!isoDate) return '-';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function loadStoredVicon(): ViconItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_VICON_DATA;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_VICON_DATA;
  } catch {
    return INITIAL_VICON_DATA;
  }
}

export default function LinkViconAM() {
  const [meetings, setMeetings] = useState<ViconItem[]>(loadStoredVicon);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [detailItem, setDetailItem] = useState<ViconItem | null>(null);

  const pageSize = 4;

  useEffect(() => {
    const syncFromStorage = () => {
      setMeetings(loadStoredVicon());
    };
    window.addEventListener('storage', syncFromStorage);
    window.addEventListener('focus', syncFromStorage);
    return () => {
      window.removeEventListener('storage', syncFromStorage);
      window.removeEventListener('focus', syncFromStorage);
    };
  }, []);

  const filteredMeetings = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return meetings.filter((meeting) =>
      [meeting.namaKegiatan, meeting.tanggal, meeting.deskripsi]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [meetings, search]);

  const totalPages = Math.max(1, Math.ceil(filteredMeetings.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;

  const visibleMeetings = filteredMeetings.slice(
    startIndex,
    startIndex + pageSize,
  );

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleDownloadFile = (foto: ViconFoto) => {
    const anchor = document.createElement('a');
    anchor.href = foto.dataUrl;
    anchor.download = foto.name;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Link Video Conference Asistensi Mengajar
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Lihat jadwal pertemuan virtual, deskripsi, lampiran, dan akses
            rekaman kegiatan program Asistensi Mengajar.
          </p>
        </div>

        {/* CARD PERTAMA: PENCARIAN & RINGKASAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Cari Jadwal Video Conference
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Temukan link pertemuan virtual dan rekaman kegiatan berdasarkan
              nama kegiatan.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            {/* SEARCH */}
            <div className="flex h-9 w-full max-w-[520px] items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                type="text"
                value={search}
                onChange={(event) => handleSearch(event.target.value)}
                placeholder="Cari nama kegiatan..."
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

            {/* JUMLAH PERTEMUAN */}
            <div className="sm:ml-auto">
              <div className="inline-flex h-9 w-fit items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#EEF4FF] px-3 text-[11px] font-semibold text-[#3569F6]">
                <Video size={14} />
                {filteredMeetings.length} Pertemuan Terjadwal
              </div>
            </div>
          </div>
        </div>

        {/* CARD KEDUA: DAFTAR LINK VICON */}
        <div className="overflow-visible rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          {/* HEADER CARD TABEL */}
          <div className="flex flex-col gap-1 border-b border-[#E8EEF7] px-4 py-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Daftar Link Video Conference
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Jadwal video conference dan tautan rekaman pelaksanaan program
              Asistensi Mengajar.
            </p>
          </div>

          {/* TABEL */}
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-[860px] table-fixed border-collapse text-left">
              <colgroup>
                <col className="w-[6%]" />
                <col className="w-[23%]" />
                <col className="w-[17%]" />
                <col className="w-[23%]" />
                <col className="w-[21%]" />
                <col className="w-[10%]" />
              </colgroup>

              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="px-3 py-3 text-center text-[9px] font-bold uppercase text-[#52627A]">
                    NO.
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold uppercase text-[#52627A]">
                    NAMA KEGIATAN
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold uppercase text-[#52627A]">
                    TANGGAL PELAKSANAAN
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold uppercase text-[#52627A]">
                    LINK VICON
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold uppercase text-[#52627A]">
                    LINK REKAMAN VICON
                  </th>
                  <th className="px-3 py-3 text-center text-[9px] font-bold uppercase text-[#52627A]">
                    AKSI
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleMeetings.map((meeting, index) => (
                  <tr
                    key={meeting.id}
                    className="border-b border-[#EDF1F7] last:border-0 hover:bg-[#FCFDFF]"
                  >
                    <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                      {startIndex + index + 1}
                    </td>

                    <td className="px-3 py-4">
                      <p className="text-[10px] font-semibold leading-5 text-[#273750]">
                        {meeting.namaKegiatan}
                      </p>
                    </td>

                    <td className="px-3 py-4">
                      <div className="flex items-start gap-1.5 text-[10px] text-[#465670]">
                        <CalendarDays
                          size={13}
                          className="mt-0.5 shrink-0 text-[#3569F6]"
                        />
                        <span>{formatTanggal(meeting.tanggal)}</span>
                      </div>
                    </td>

                    <td className="px-3 py-4">
                      <a
                        href={meeting.linkVicon}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-1 text-[10px] font-medium text-[#3569F6] hover:underline"
                      >
                        <span className="truncate">{meeting.linkVicon}</span>
                        <ExternalLink size={12} className="shrink-0" />
                      </a>
                    </td>

                    <td className="px-3 py-4">
                      {meeting.linkRekaman ? (
                        <a
                          href={meeting.linkRekaman}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-full items-center gap-1 text-[10px] font-medium text-[#3569F6] hover:underline"
                        >
                          <span className="truncate">
                            {meeting.linkRekaman}
                          </span>
                          <ExternalLink size={12} className="shrink-0" />
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-semibold text-[#71819B]">
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                          Belum tersedia
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-4 text-center">
                      <button
                        type="button"
                        title="Lihat Detail"
                        aria-label={`Detail ${meeting.namaKegiatan}`}
                        onClick={() => setDetailItem(meeting)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                      >
                        <Eye size={13} />
                      </button>
                    </td>
                  </tr>
                ))}

                {visibleMeetings.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <div className="mx-auto flex max-w-[300px] flex-col items-center">
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF] text-[#3569F6]">
                          <Video size={22} />
                        </div>
                        <p className="text-[11px] font-semibold text-[#52627A]">
                          Kegiatan tidak ditemukan
                        </p>
                        <p className="mt-1 text-[10px] text-[#91A0B5]">
                          Tidak ada kegiatan yang cocok dengan pencarian.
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
                {filteredMeetings.length === 0 ? 0 : startIndex + 1}–
                {Math.min(startIndex + pageSize, filteredMeetings.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredMeetings.length}
              </span>{' '}
              data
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

      {/* Modal Detail */}
      {detailItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDetailItem(null);
          }}
        >
          <div className="w-full max-w-[560px] overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div>
                <h2 className="text-[15px] font-bold text-[#172943]">
                  Detail Link Vicon
                </h2>
                <p className="mt-0.5 text-[11px] text-[#71819B]">
                  {detailItem.namaKegiatan}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setDetailItem(null)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </header>

            <div className="max-h-[75vh] space-y-3 overflow-y-auto p-5 text-[12px] text-[#34445E]">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                    Tanggal Pelaksanaan
                  </p>
                  <p className="mt-0.5 font-semibold text-[#172943]">
                    {formatTanggal(detailItem.tanggal)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                    Status
                  </p>
                  <p className="mt-1">
                    {detailItem.status === 'Aktif' ? (
                      <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Aktif
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-semibold text-rose-600">
                        Tidak Aktif
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                  Link Vicon
                </p>
                <a
                  href={detailItem.linkVicon}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex items-center gap-1 break-all font-medium text-[#3569F6] hover:underline"
                >
                  {detailItem.linkVicon}
                  <ExternalLink size={12} className="shrink-0" />
                </a>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                  Link Rekaman Vicon
                </p>
                {detailItem.linkRekaman ? (
                  <a
                    href={detailItem.linkRekaman}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1 break-all font-medium text-[#3569F6] hover:underline"
                  >
                    {detailItem.linkRekaman}
                    <ExternalLink size={12} className="shrink-0" />
                  </a>
                ) : (
                  <p className="mt-0.5 text-[#91A4BF]">-</p>
                )}
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                  Deskripsi
                </p>
                <p className="mt-1 whitespace-pre-wrap rounded-md border border-[#E8EEF7] bg-[#F8FAFD] p-3 text-[11px] leading-5 text-[#40536F]">
                  {detailItem.deskripsi || '-'}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                  Lampiran Foto / Dokumen
                </p>
                {detailItem.foto ? (
                  detailItem.foto.type.startsWith('image/') ? (
                    <div className="mt-1.5 overflow-hidden rounded-lg border border-[#DCE5F1] bg-[#F8FAFD] p-2">
                      <img
                        src={detailItem.foto.dataUrl}
                        alt={detailItem.foto.name}
                        className="max-h-56 w-full rounded object-contain"
                      />
                      <p className="mt-1.5 text-center text-[10px] text-[#71819B]">
                        {detailItem.foto.name}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-[#DCE5F1] bg-[#F8FAFD] px-3 py-2.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <FileText
                          size={16}
                          className="shrink-0 text-[#3569F6]"
                        />
                        <span className="truncate text-[11px] font-medium text-[#273750]">
                          {detailItem.foto.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadFile(detailItem.foto!)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#3569F6] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#2857E4]"
                      >
                        <Download size={12} />
                        Unduh
                      </button>
                    </div>
                  )
                ) : (
                  <p className="mt-0.5 text-[#91A4BF]">Tidak ada lampiran.</p>
                )}
              </div>
            </div>

            <footer className="flex justify-end border-t border-[#E8EEF7] bg-[#F8FAFD] px-5 py-3">
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="rounded-md border border-[#DCE5F1] bg-white px-4 py-1.5 text-[11px] font-semibold text-[#52627A] hover:bg-slate-50"
              >
                Tutup
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
