import { useMemo, useState } from 'react';
import {
  Search,
  Video,
  CalendarDays,
  ExternalLink,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

type ViconMeeting = {
  id: number;
  name: string;
  date: string;
  linkVicon: string;
  linkRecording: string | null;
};

const initialMeetings: ViconMeeting[] = [
  {
    id: 1,
    name: 'Pembekalan & Pengarahan Mahasiswa AM',
    date: '14 Sep 2026, 08:30 WITA',
    linkVicon: 'https://meet.google.com/und-am26-pbk',
    linkRecording: 'https://drive.google.com/file/rec-am26-pbk',
  },
  {
    id: 2,
    name: 'Pembekalan & Pengarahan Mahasiswa AM',
    date: '14 Sep 2026, 08:30 WITA',
    linkVicon: 'https://meet.google.com/und-am26-pbk',
    linkRecording: null,
  },
  {
    id: 3,
    name: 'Sosialisasi Pelaksanaan Asistensi Mengajar',
    date: '16 Sep 2026, 09:00 WITA',
    linkVicon: 'https://meet.google.com/und-am26-sos',
    linkRecording: null,
  },
  {
    id: 4,
    name: 'Pembekalan Teknis Asistensi Mengajar',
    date: '18 Sep 2026, 10:00 WITA',
    linkVicon: 'https://meet.google.com/und-am26-teknis',
    linkRecording: null,
  },
];

export default function LinkViconAM() {
  const [meetings] = useState<ViconMeeting[]>(initialMeetings);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const pageSize = 4;

  const filteredMeetings = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return meetings.filter((meeting) =>
      meeting.name.toLowerCase().includes(keyword),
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

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Link Video Conference Asistensi Mengajar
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Lihat jadwal pertemuan virtual dan akses rekaman kegiatan program
            Asistensi Mengajar.
          </p>
        </div>

        {/* CARD PERTAMA: PENCARIAN & RINGKASAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Cari Jadwal Video Conference
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Temukan link pertemuan virtual dan rekaman kegiatan berdasarkan nama
              kegiatan.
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
            <table className="w-full min-w-[780px] table-fixed border-collapse text-left">
              <colgroup>
                <col className="w-[7%]" />
                <col className="w-[24%]" />
                <col className="w-[21%]" />
                <col className="w-[27%]" />
                <col className="w-[21%]" />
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
                        {meeting.name}
                      </p>
                    </td>

                    <td className="px-3 py-4">
                      <div className="flex items-start gap-1.5 text-[10px] text-[#465670]">
                        <CalendarDays
                          size={13}
                          className="mt-0.5 shrink-0 text-[#3569F6]"
                        />
                        <span>{meeting.date}</span>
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
                      {meeting.linkRecording ? (
                        <a
                          href={meeting.linkRecording}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-full items-center gap-1 text-[10px] font-medium text-[#3569F6] hover:underline"
                        >
                          <span className="truncate">
                            {meeting.linkRecording}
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
                  </tr>
                ))}

                {visibleMeetings.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center">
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
    </div>
  );
}
