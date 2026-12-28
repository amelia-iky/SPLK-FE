import {
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';
import HybridDataBanner from '../../../../components/common/HybridDataBanner';
import {
  ApiError,
  jurnalService,
  pendaftaranService,
} from '../../../../services';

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

export default function JurnalHarianAM() {
  const [journals, setJournals] = useState<Journal[]>([]);
  const [pendaftaranId, setPendaftaranId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const itemsPerPage = 5;

  const [formData, setFormData] = useState({
    date: getTodayISO(),
    title: '',
    description: '',
  });

  const loadJournals = useCallback(async () => {
    try {
      const daftarRes = await pendaftaranService.list({
        jenis_program: 'asistensi_mengajar',
        limit: 10,
      });
      const first = daftarRes.data[0];
      if (!first) return;
      setPendaftaranId(first.id);
      const res = await jurnalService.list(first.id, { limit: 100 });
      setJournals(
        res.data.map((j) => {
          const iso = j.tanggal.slice(0, 10);
          return {
            id: j.id,
            date: formatDate(iso),
            dateISO: iso,
            time:
              new Date(j.created_at).toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              }) + ' WITA',
            title: j.judul,
            description: j.isi,
          };
        }),
      );
    } catch {
      setJournals([]);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const run = async () => {
      try {
        const daftarRes = await pendaftaranService.list({
          jenis_program: 'asistensi_mengajar',
          limit: 10,
        });
        const first = daftarRes.data[0];
        if (!first || !active) return;

        setPendaftaranId(first.id);
        const res = await jurnalService.list(first.id, { limit: 100 });
        if (!active) return;

        setJournals(
          res.data.map((j) => {
            const iso = j.tanggal.slice(0, 10);
            return {
              id: j.id,
              date: formatDate(iso),
              dateISO: iso,
              time:
                new Date(j.created_at).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                }) + ' WITA',
              title: j.judul,
              description: j.isi,
            };
          }),
        );
      } catch {
        if (active) setJournals([]);
      }
    };

    void run();

    return () => {
      active = false;
    };
  }, []);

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !pendaftaranId ||
      submitting
    ) {
      return;
    }

    setSubmitting(true);
    try {
      if (editingId !== null) {
        await jurnalService.update(pendaftaranId, editingId, {
          tanggal: formData.date,
          judul: formData.title.trim(),
          isi: formData.description.trim(),
          status: 'disubmit',
        });
      } else {
        await jurnalService.create(pendaftaranId, {
          tanggal: formData.date,
          judul: formData.title.trim(),
          isi: formData.description.trim(),
          status: 'disubmit',
        });
        setCurrentPage(1);
      }
      await loadJournals();
      setModalOpen(false);
      resetForm();
    } catch (err) {
      alert(
        err instanceof ApiError ? err.message : 'Gagal menyimpan jurnal AM.',
      );
    } finally {
      setSubmitting(false);
    }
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
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Jurnal Harian Asistensi Mengajar
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Catat kegiatan Anda selama pelaksanaan program Asistensi Mengajar di
            sekolah mitra.
          </p>
        </div>

        <HybridDataBanner />

        {/* CARD PERTAMA: RINGKASAN JURNAL */}
        <section className="mb-5 overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="grid grid-cols-1 divide-y divide-[#EDF1F7] sm:grid-cols-2 sm:divide-y-0 sm:divide-x xl:grid-cols-4">
            <div className="p-4 sm:p-5">
              <div className="flex items-center gap-2 text-[#71819B]">
                <Building2 size={15} className="text-[#3569F6]" />
                <span className="text-[10px] font-semibold text-[#8291A8]">
                  Sekolah Mitra
                </span>
              </div>
              <p className="mt-1.5 text-[12px] font-bold text-[#172943]">
                SMA Negeri 1 Singaraja
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex items-center gap-2 text-[#71819B]">
                <CalendarDays size={15} className="text-[#3569F6]" />
                <span className="text-[10px] font-semibold text-[#8291A8]">
                  Periode AM
                </span>
              </div>
              <p className="mt-1.5 text-[12px] font-bold text-[#172943]">
                Periode pelaksanaan Asistensi Mengajar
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
        </section>

        {/* CARD KEDUA: RIWAYAT JURNAL */}
        <section className="overflow-visible rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex flex-col gap-3 border-b border-[#E8EEF7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h2 className="text-[13px] font-bold text-[#172943]">
                Riwayat Jurnal
              </h2>
              <p className="mt-0.5 text-[11px] text-[#71819B]">
                Daftar kegiatan Asistensi Mengajar yang telah Anda catat.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex h-9 min-w-35 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]"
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
                      SMA Negeri 1 Singaraja • Program Asistensi Mengajar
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
                    <Trash2 size={12} />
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
                  Klik Tambah Jurnal untuk mencatat kegiatan Asistensi Mengajar.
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
        </section>
      </div>

      {/* Modal tambah dan edit jurnal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  {editingId !== null ? (
                    <Pencil size={17} />
                  ) : (
                    <Plus size={17} />
                  )}
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#172943]">
                    {editingId !== null ? 'Edit Jurnal' : 'Tambah Jurnal'}
                  </h2>
                  <p className="mt-1 text-xs text-[#71819B]">
                    Lengkapi kegiatan Asistensi Mengajar yang Anda lakukan.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  resetForm();
                }}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Tutup modal"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Tanggal Kegiatan
                </label>
                <input
                  required
                  type="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Judul Kegiatan
                </label>
                <input
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Contoh: Melakukan observasi pembelajaran di kelas"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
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
                  placeholder="Jelaskan kegiatan Asistensi Mengajar yang dilakukan..."
                  className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    resetForm();
                  }}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center rounded-lg bg-[#3569F6] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#2857E4] justify-center gap-1.5 disabled:opacity-50"
                >
                  <Check size={14} />
                  {submitting ? 'Menyimpan...' : 'Simpan Jurnal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal konfirmasi hapus */}
      <DeleteConfirmModal
        isOpen={deleteId !== null}
        title="Konfirmasi Hapus"
        description="Apakah Anda yakin ingin menghapus data ini?"
        confirmLabel="Hapus"
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
