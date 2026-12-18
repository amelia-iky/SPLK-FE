import {
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';
import { setDummyFallbackStatus } from '../../../../services/api';

type JenisAsistensiItem = {
  id: number;
  jenis: string;
  keterangan: string;
  diperbarui: string;
};

type JenisAsistensiForm = {
  jenis: string;
  keterangan: string;
};

const initialData: JenisAsistensiItem[] = [
  {
    id: 1,
    jenis: 'KKN',
    keterangan: 'Kuliah Kerja Nyata',
    diperbarui: '2023-03-02 08:35:34',
  },
  {
    id: 2,
    jenis: 'MONEV',
    keterangan: 'Untuk Keperluan SPD Monev',
    diperbarui: '2023-05-17 07:33:11',
  },
  {
    id: 3,
    jenis: 'PLP',
    keterangan: 'Pengenalan Lapangan Persekolahan',
    diperbarui: '2020-07-01 00:51:49',
  },
];

const emptyForm: JenisAsistensiForm = {
  jenis: '',
  keterangan: '',
};

const inputClass =
  'mt-1.5 h-10 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[11px] text-[#354760] outline-none transition focus:border-[#3569F6]';

export default function JenisAsistensiMengajar() {
  const [data, setData] = useState<JenisAsistensiItem[]>(initialData);
  const [pendingDeleteAction, setPendingDeleteAction] = useState<
    (() => void | Promise<void>) | null
  >(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState<JenisAsistensiForm>({ ...emptyForm });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [syncing, setSyncing] = useState(false);

  const pageSize = 10;

  useEffect(() => {
    setDummyFallbackStatus(
      true,
      'Menampilkan data dummy dari FE karena endpoint Jenis Asistensi Mengajar di BE belum tersedia.',
    );
    return () => {
      setDummyFallbackStatus(false);
    };
  }, []);

  // ==========================================
  // PENCARIAN DATA
  // ==========================================

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) =>
      [item.jenis, item.keterangan, item.diperbarui]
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

  // ==========================================
  // NOTIFIKASI
  // ==========================================

  function showNotice(message: string) {
    setNotice(message);

    window.setTimeout(() => {
      setNotice('');
    }, 3500);
  }

  // ==========================================
  // TAMBAH DATA
  // ==========================================

  function openAdd() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError('');
    setModalOpen(true);
  }

  // ==========================================
  // EDIT DATA
  // ==========================================

  function openEdit(item: JenisAsistensiItem) {
    setEditingId(item.id);

    setForm({
      jenis: item.jenis,
      keterangan: item.keterangan,
    });

    setError('');
    setModalOpen(true);
  }

  // ==========================================
  // TUTUP MODAL
  // ==========================================

  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setError('');
  }

  // ==========================================
  // SIMPAN DATA
  // ==========================================

  function saveData(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const jenis = form.jenis.trim().toUpperCase();
    const keterangan = form.keterangan.trim();

    if (!jenis || !keterangan) {
      setError('Jenis asistensi mengajar dan keterangan wajib diisi.');
      return;
    }

    const duplicateJenis = data.some(
      (item) =>
        item.id !== editingId &&
        item.jenis.toLowerCase() === jenis.toLowerCase(),
    );

    if (duplicateJenis) {
      setError('Jenis asistensi mengajar tersebut sudah terdaftar.');
      return;
    }

    const waktu = new Date().toLocaleString('sv-SE').replace('T', ' ');

    if (editingId !== null) {
      setData((current) =>
        current.map((item) =>
          item.id === editingId
            ? {
                ...item,
                jenis,
                keterangan,
                diperbarui: waktu,
              }
            : item,
        ),
      );

      showNotice('Data jenis asistensi mengajar berhasil diperbarui.');
    } else {
      setData((current) => [
        {
          id: Date.now(),
          jenis,
          keterangan,
          diperbarui: waktu,
        },
        ...current,
      ]);

      setPage(1);
      showNotice('Data jenis asistensi mengajar berhasil ditambahkan.');
    }

    closeModal();
  }

  // ==========================================
  // HAPUS DATA
  // ==========================================

  function deleteData(id: number) {
    setPendingDeleteAction(() => () => executeDeleteData(id));
    return;
  }

  function executeDeleteData(id: number) {
    setData((current) => current.filter((item) => item.id !== id));
    setPage(1);
    showNotice('Data jenis asistensi mengajar berhasil dihapus.');
  }

  // ==========================================
  // REFRESH DATA
  // ==========================================

  function handleRefresh() {
    if (syncing) return;

    setSyncing(true);
    setSearch('');
    setPage(1);

    window.setTimeout(() => {
      setSyncing(false);
      showNotice('Data jenis asistensi mengajar berhasil diperbarui.');
    }, 1000);
  }

  // ==========================================
  // TAMPILAN
  // ==========================================

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Jenis Asistensi Mengajar
          </h1>

          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola data jenis asistensi mengajar yang tersedia.
          </p>
        </div>

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Jenis Asistensi Mengajar
            </h2>

            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan kelola data berdasarkan jenis asistensi mengajar atau
              keterangan.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            {/* SEARCH */}
            <div className="flex h-9 w-full max-w-130 min-w-0 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari jenis asistensi mengajar atau keterangan..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="ml-auto flex shrink-0 items-center justify-end gap-2">
              {/* TAMBAH */}
              <button
                type="button"
                onClick={openAdd}
                className="items-center bg-[#3569F6] text-white transition hover:bg-[#2857E4] inline-flex h-9 min-w-35 justify-center gap-1.5 whitespace-nowrap rounded-md px-4 text-[11px] font-semibold"
              >
                <Plus size={15} />
                Tambah Data
              </button>

              {/* REFRESH */}
              <button
                type="button"
                onClick={handleRefresh}
                disabled={syncing}
                title="Refresh data"
                aria-label="Refresh data"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={15}
                  className={syncing ? 'animate-spin' : ''}
                />
              </button>
            </div>
          </div>
        </div>

        {/* NOTIFIKASI */}
        {notice && (
          <div
            role="status"
            className="fixed right-5 top-5 z-70 flex w-81.5 max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-lg"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-[#24334D]">
                Berhasil
              </p>

              <p className="mt-1 text-[11px] leading-4 text-[#71819B]">
                {notice}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Tutup notifikasi"
              className="text-[#52627A] hover:text-[#172943]"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* TABEL */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-212.5 border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[7%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO.
                  </th>

                  <th className="w-[25%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    JENIS ASISTENSI MENGAJAR
                  </th>

                  <th className="w-[28%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    KETERANGAN
                  </th>

                  <th className="w-[25%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    DIPERBARUI
                  </th>

                  <th className="w-[15%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    AKSI
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleData.length > 0 ? (
                  visibleData.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF1F7] transition last:border-b-0 hover:bg-[#FCFDFF]"
                    >
                      <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                        {(safePage - 1) * pageSize + index + 1}
                      </td>

                      <td className="px-3 py-4 text-[10px] font-semibold text-[#273750]">
                        {item.jenis}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {item.keterangan}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {item.diperbarui}
                      </td>

                      {/* AKSI EDIT DAN HAPUS */}
                      <td className="px-3 py-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            title="Edit jenis asistensi mengajar"
                            aria-label="Edit jenis asistensi mengajar"
                            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteData(item.id)}
                            title="Hapus jenis asistensi mengajar"
                            aria-label="Hapus jenis asistensi mengajar"
                            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#FFB8B8] bg-white text-[#FF3333] transition hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-12 text-center text-[11px] text-[#91A0B5]"
                    >
                      Tidak ada data jenis asistensi mengajar yang sesuai dengan
                      pencarian.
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
                {filteredData.length > 0 ? (safePage - 1) * pageSize + 1 : 0}
                {'–'}
                {Math.min(safePage * pageSize, filteredData.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredData.length}
              </span>{' '}
              jenis asistensi mengajar
            </p>

            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={safePage === 1}
                aria-label="Halaman sebelumnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setPage(number)}
                    className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                      safePage === number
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
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={safePage === totalPages}
                aria-label="Halaman berikutnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL TAMBAH DAN EDIT */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="max-h-[92vh] w-full max-w-130 overflow-y-auto rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            {/* HEADER MODAL */}
            <div className="flex items-start justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    {editingId !== null ? (
                      <Pencil size={17} />
                    ) : (
                      <Plus size={17} />
                    )}
                  </div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    {editingId !== null
                      ? 'Edit Jenis Asistensi Mengajar'
                      : 'Tambah Jenis Asistensi Mengajar'}
                  </h2>
                </div>

                <p className="mt-1 text-[10px] text-[#8291A8]">
                  {editingId !== null
                    ? 'Perbarui informasi jenis asistensi mengajar.'
                    : 'Lengkapi informasi jenis asistensi mengajar.'}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal"
                className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={17} />
              </button>
            </div>

            {/* FORM */}
            <form onSubmit={saveData} className="space-y-4 px-5 py-5">
              <div>
                <label
                  htmlFor="jenis-asistensi"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Jenis Asistensi Mengajar{' '}
                  <span className="text-red-500">*</span>
                </label>

                <input
                  id="jenis-asistensi"
                  type="text"
                  required
                  value={form.jenis}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      jenis: event.target.value,
                    }))
                  }
                  placeholder="Contoh: KKN, MONEV, PLP"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="keterangan-asistensi"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Keterangan <span className="text-red-500">*</span>
                </label>

                <textarea
                  id="keterangan-asistensi"
                  required
                  rows={4}
                  value={form.keterangan}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      keterangan: event.target.value,
                    }))
                  }
                  placeholder="Masukkan keterangan jenis asistensi mengajar"
                  className="mt-1.5 w-full resize-none rounded-md border border-[#DCE5F1] bg-white px-3 py-2.5 text-[11px] text-[#354760] outline-none transition placeholder:text-[#91A0B5] focus:border-[#3569F6]"
                />
              </div>

              {/* ERROR */}
              {error && (
                <p
                  role="alert"
                  className="rounded-md border border-red-100 bg-red-50 px-3 py-2 text-[10px] text-red-600"
                >
                  {error}
                </p>
              )}

              {/* TOMBOL */}
              <div className="flex justify-end gap-2 border-t border-[#E8EEF7] pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="inline-flex h-9 items-center rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4] justify-center gap-1.5"
                >
                  <Check size={14} />
                  {editingId !== null ? 'Simpan Perubahan' : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <DeleteConfirmModal
        isOpen={pendingDeleteAction !== null}
        title="Konfirmasi Hapus"
        description="Apakah Anda yakin ingin menghapus data ini?"
        confirmLabel="Hapus"
        cancelLabel="Batal"
        onClose={() => setPendingDeleteAction(null)}
        onConfirm={() => {
          const action = pendingDeleteAction;
          setPendingDeleteAction(null);
          if (action) void action();
        }}
      />
    </div>
  );
}
