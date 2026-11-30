import { useState } from 'react';
import {
  CalendarDays,
  Building2,
  ClipboardList,
  Clock,
  Plus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  Info,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface Journal {
  id: number;
  date: string;
  dateISO: string;
  time: string;
  title: string;
  description: string;
}

const getTodayISO = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const formatDate = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const initialJournals: Journal[] = [
  {
    id: 1,
    date: 'Selasa, 15 September 2026',
    dateISO: '2026-09-15',
    time: '14:10 WITA',
    title: 'Melakukan Observasi Lingkungan Desa',
    description:
      'Melakukan observasi awal lingkungan Desa Bakas untuk mengetahui kondisi wilayah, potensi desa, serta kebutuhan masyarakat yang dapat menjadi dasar penyusunan program kerja KKN.',
  },
  {
    id: 2,
    date: 'Senin, 14 September 2026',
    dateISO: '2026-09-14',
    time: '15:00 WITA',
    title: 'Koordinasi dengan Perangkat Desa',
    description:
      'Melakukan koordinasi dengan perangkat Desa Bakas mengenai rencana kegiatan, jadwal pelaksanaan program kerja, dan kebutuhan administrasi selama pelaksanaan KKN.',
  },
  {
    id: 3,
    date: 'Jumat, 11 September 2026',
    dateISO: '2026-09-11',
    time: '14:30 WITA',
    title: 'Menyusun Rencana Program Kerja',
    description:
      'Menyusun rencana program kerja individu berdasarkan hasil observasi dan identifikasi kebutuhan masyarakat di lokasi KKN.',
  },
  {
    id: 4,
    date: 'Kamis, 10 September 2026',
    dateISO: '2026-09-10',
    time: '14:00 WITA',
    title: 'Melakukan Pengenalan Wilayah KKN',
    description:
      'Mengenali lingkungan sekitar posko, fasilitas umum, dan lokasi kegiatan yang akan digunakan selama pelaksanaan program KKN.',
  },
  {
    id: 5,
    date: 'Rabu, 9 September 2026',
    dateISO: '2026-09-09',
    time: '15:10 WITA',
    title: 'Persiapan Pelaksanaan KKN',
    description:
      'Melakukan persiapan awal pelaksanaan KKN, termasuk pembagian tugas, koordinasi kelompok, dan penyusunan agenda kegiatan bersama anggota kelompok.',
  },
  {
    id: 6,
    date: 'Selasa, 8 September 2026',
    dateISO: '2026-09-08',
    time: '14:20 WITA',
    title: 'Koordinasi Internal Kelompok',
    description:
      'Melakukan diskusi bersama anggota kelompok untuk menyusun pembagian tugas dan rencana kegiatan KKN.',
  },
  {
    id: 7,
    date: 'Senin, 7 September 2026',
    dateISO: '2026-09-07',
    time: '13:30 WITA',
    title: 'Persiapan Administrasi KKN',
    description:
      'Memeriksa kelengkapan administrasi dan menyusun kebutuhan dokumen untuk pelaksanaan kegiatan KKN.',
  },
];

export default function JurnalKKN() {
  const [journals, setJournals] = useState<Journal[]>(initialJournals);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  const [formData, setFormData] = useState({
    date: getTodayISO(),
    title: '',
    description: '',
  });

  const totalPages = Math.ceil(journals.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;

  const sortedJournals = [...journals].sort((a, b) => b.id - a.id);

  const paginatedJournals = sortedJournals.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const resetForm = () => {
    setFormData({
      date: getTodayISO(),
      title: '',
      description: '',
    });
    setEditingId(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalOpen(true);
  };

  const openEditModal = (journal: Journal) => {
    setFormData({
      date: journal.dateISO,
      title: journal.title,
      description: journal.description,
    });

    setEditingId(journal.id);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.description.trim()) {
      return;
    }

    if (editingId !== null) {
      setJournals((prev) =>
        prev.map((journal) =>
          journal.id === editingId
            ? {
                ...journal,
                date: formatDate(formData.date),
                dateISO: formData.date,
                title: formData.title.trim(),
                description: formData.description.trim(),
              }
            : journal,
        ),
      );
    } else {
      const newJournal: Journal = {
        id: Date.now(),
        date: formatDate(formData.date),
        dateISO: formData.date,
        time:
          new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Asia/Makassar',
          }) + ' WITA',
        title: formData.title.trim(),
        description: formData.description.trim(),
      };

      setJournals((prev) => [newJournal, ...prev]);
      setCurrentPage(1);
    }

    setModalOpen(false);
    resetForm();
  };

  const handleDelete = () => {
    if (deleteId === null) return;

    const remainingJournals = journals.filter(
      (journal) => journal.id !== deleteId,
    );

    setJournals(remainingJournals);
    setDeleteId(null);

    const remainingPages = Math.ceil(remainingJournals.length / itemsPerPage);

    if (currentPage > remainingPages) {
      setCurrentPage(Math.max(1, remainingPages));
    }
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1200px]">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Jurnal Harian KKN
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Catat kegiatan Anda selama pelaksanaan Kuliah Kerja Nyata (KKN).
          </p>
        </div>

        {/* INFORMASI KKN */}
        <div className="mb-5 overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="grid grid-cols-1 divide-y divide-[#EDF1F7] sm:grid-cols-2 sm:divide-y-0 sm:divide-x xl:grid-cols-4">
            <div className="p-4 sm:p-5">
              <div className="flex items-center gap-2 text-[#71819B]">
                <Building2 size={15} className="text-[#3569F6]" />
                <span className="text-[10px] font-semibold text-[#8291A8]">
                  Tempat KKN
                </span>
              </div>
              <p className="mt-1.5 text-[12px] font-bold text-[#172943]">
                Desa Bakas
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex items-center gap-2 text-[#71819B]">
                <CalendarDays size={15} className="text-[#3569F6]" />
                <span className="text-[10px] font-semibold text-[#8291A8]">
                  Periode KKN
                </span>
              </div>
              <p className="mt-1.5 text-[12px] font-bold text-[#172943]">
                Periode Pelaksanaan KKN
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex items-center gap-2 text-[#71819B]">
                <ClipboardList size={15} className="text-[#3569F6]" />
                <span className="text-[10px] font-semibold text-[#8291A8]">
                  Total Jurnal
                </span>
              </div>
              <p className="mt-1.5 text-[12px] font-bold text-[#172943]">
                {journals.length} Entri Terkirim
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex items-center gap-2 text-[#71819B]">
                <Clock size={15} className="text-[#3569F6]" />
                <span className="text-[10px] font-semibold text-[#8291A8]">
                  Status Hari Ini
                </span>
              </div>
              <span className="mt-1.5 inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-semibold text-amber-600">
                Belum Diisi
              </span>
            </div>
          </div>
        </div>

        {/* RIWAYAT JURNAL */}
        <div className="overflow-visible rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex flex-col gap-3 border-b border-[#E8EEF7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h2 className="text-[13px] font-bold text-[#172943]">
                Riwayat Jurnal
              </h2>
              <p className="mt-0.5 text-[11px] text-[#71819B]">
                Daftar kegiatan KKN yang telah Anda catat.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-3.5 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
            >
              <Plus size={14} />
              Tambah Jurnal
            </button>
          </div>

          <div className="space-y-3 p-4 sm:p-5">
            {paginatedJournals.map((journal, index) => (
              <article
                key={journal.id}
                className="rounded-lg border border-[#DCE7F8] bg-white p-4 transition hover:border-[#B8CCFF] hover:bg-[#FCFDFF]"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-[10px] font-medium text-[#71819B]">
                      {journal.date}
                      <span className="mx-1.5 text-[#B8CCFF]">•</span>
                      <span className="text-[#8EA3C0]">
                        Diisi pukul {journal.time}
                      </span>
                    </p>

                    <h3 className="mt-1.5 text-[12px] font-bold text-[#172943]">
                      {journal.title}
                    </h3>

                    <p className="mt-0.5 text-[10px] text-[#71819B]">
                      Desa Bakas • Program Kuliah Kerja Nyata
                    </p>
                  </div>

                  <span className="inline-flex w-fit rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[9px] font-semibold text-[#3569F6]">
                    Entri ke-{startIndex + index + 1}
                  </span>
                </div>

                <p className="mt-3 text-[10px] leading-5 text-[#465670]">
                  {journal.description}
                </p>

                <div className="mt-3 flex gap-2 border-t border-[#EDF1F7] pt-3">
                  <button
                    type="button"
                    onClick={() => openEditModal(journal)}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-[#B8CCFF] bg-white px-2.5 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                  >
                    <Pencil size={11} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteId(journal.id)}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 text-[10px] font-semibold text-red-500 transition hover:bg-red-50"
                  >
                    <Trash2 size={11} />
                    Hapus
                  </button>
                </div>
              </article>
            ))}

            {journals.length === 0 && (
              <div className="py-12 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF] text-[#3569F6]">
                  <ClipboardList size={22} />
                </div>
                <p className="text-[11px] font-semibold text-[#52627A]">
                  Belum ada jurnal harian
                </p>
                <p className="mt-1 text-[10px] text-[#91A0B5]">
                  Klik Tambah Jurnal untuk mencatat kegiatan KKN.
                </p>
              </div>
            )}
          </div>

          {/* PAGINATION */}
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              <span className="font-semibold text-[#52627A]">
                {journals.length === 0 ? 0 : startIndex + 1}–
                {Math.min(startIndex + itemsPerPage, journals.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {journals.length}
              </span>{' '}
              jurnal
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={currentPage === 1}
                aria-label="Halaman sebelumnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold ${
                      currentPage === page
                        ? 'bg-[#3569F6] text-white'
                        : 'border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC]'
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                disabled={currentPage >= totalPages || totalPages === 0}
                aria-label="Halaman berikutnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* MODAL TAMBAH / EDIT */}
        {modalOpen && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-3 sm:p-5"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setModalOpen(false);
                resetForm();
              }
            }}
          >
            <div
              className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex shrink-0 items-center justify-between border-b border-[#E8EEF7] bg-white px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <ClipboardList size={18} />
                  </div>
                  <div>
                    <h2 className="text-[14px] font-bold text-[#172943]">
                      {editingId !== null ? 'Edit Jurnal' : 'Tambah Jurnal'}
                    </h2>
                    <p className="mt-0.5 text-[10px] text-[#8291A8]">
                      Lengkapi kegiatan KKN yang Anda lakukan.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    resetForm();
                  }}
                  className="rounded-md p-1.5 text-[#8291A8] hover:bg-[#F4F7FC] hover:text-[#172943]"
                  aria-label="Tutup modal"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
                      Tanggal Kegiatan
                    </label>
                    <input
                      required
                      type="date"
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({ ...formData, date: e.target.value })
                      }
                      className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] text-[#34445E] outline-none transition focus:border-[#3569F6]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
                      Judul Kegiatan
                    </label>
                    <input
                      required
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      placeholder="Contoh: Melakukan observasi lingkungan desa"
                      className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] transition focus:border-[#3569F6]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
                      Deskripsi Kegiatan
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      placeholder="Jelaskan kegiatan KKN yang dilakukan..."
                      className="w-full resize-none rounded-md border border-[#B8CCFF] bg-white p-3 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] transition focus:border-[#3569F6]"
                    />
                  </div>
                </div>

                <div className="flex shrink-0 justify-end gap-2 border-t border-[#E8EEF7] bg-white px-5 py-4">
                  <button
                    type="button"
                    onClick={() => {
                      setModalOpen(false);
                      resetForm();
                    }}
                    className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
                  >
                    <CheckCircle2 size={14} />
                    Simpan Jurnal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL KONFIRMASI HAPUS */}
        {deleteId !== null && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-3 sm:p-5"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setDeleteId(null);
            }}
          >
            <div className="w-full max-w-sm overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
              <div className="p-5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600">
                    <Info size={18} />
                  </div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    Hapus Jurnal?
                  </h2>
                </div>

                <p className="mt-3 text-[10px] leading-5 text-[#71819B]">
                  Apakah kamu yakin ingin menghapus jurnal ini? Data yang dihapus
                  tidak dapat ditampilkan kembali.
                </p>

                <div className="mt-5 flex justify-end gap-2 border-t border-[#E8EEF7] pt-4">
                  <button
                    type="button"
                    onClick={() => setDeleteId(null)}
                    className="h-8 rounded-md border border-[#DCE5F1] px-3.5 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
                  >
                    Batal
                  </button>

                  <button
                    type="button"
                    onClick={handleDelete}
                    className="inline-flex h-8 items-center rounded-md bg-red-600 px-3.5 text-[10px] font-semibold text-white transition hover:bg-red-700"
                  >
                    Ya, Hapus
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
