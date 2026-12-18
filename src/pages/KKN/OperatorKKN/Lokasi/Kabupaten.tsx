import {
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from 'react';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';
import { tempatService } from '../../../../services';
import { setDummyFallbackStatus } from '../../../../services/api';

type KabupatenItem = {
  id: number;
  nama: string;
  isFromBackend?: boolean;
};

type FormData = {
  nama: string;
};

const initialData: KabupatenItem[] = [
  { id: 1, nama: 'Kabupaten Buleleng' },
  { id: 2, nama: 'Kabupaten Jembrana' },
  { id: 3, nama: 'Kabupaten Tabanan' },
  { id: 4, nama: 'Kabupaten Badung' },
  { id: 5, nama: 'Kabupaten Gianyar' },
  { id: 6, nama: 'Kabupaten Klungkung' },
  { id: 7, nama: 'Kabupaten Bangli' },
  { id: 8, nama: 'Kabupaten Karangasem' },
];

const emptyForm: FormData = {
  nama: '',
};

export default function Kabupaten() {
  const [data, setData] = useState<KabupatenItem[]>(initialData);
  const [pendingDeleteAction, setPendingDeleteAction] = useState<
    (() => void | Promise<void>) | null
  >(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormData>({ ...emptyForm });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const pageSize = 10;

  const inputClass =
    'mt-1.5 h-10 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[11px] text-[#354760] outline-none transition focus:border-[#3569F6]';

  const loadKabupaten = useCallback(async (isActive?: () => boolean) => {
    try {
      const res = await tempatService.list({
        jenis_program: 'kkn',
        page: 1,
        limit: 100,
      });
      if (isActive && !isActive()) return;

      const list = Array.isArray(res?.data) ? res.data : [];
      const extracted = new Map<string, KabupatenItem>();

      for (const item of list) {
        const rec = item as unknown as Record<string, unknown>;
        const kab =
          typeof rec.kabupaten === 'string' ? rec.kabupaten.trim() : '';
        if (kab && !extracted.has(kab.toLowerCase())) {
          extracted.set(kab.toLowerCase(), {
            id: item.id > 0 ? item.id : extracted.size + 1,
            nama: kab,
            isFromBackend: item.id > 0,
          });
        }
      }

      if (extracted.size === 0) {
        setDummyFallbackStatus(
          true,
          'Menampilkan daftar kabupaten contoh karena data wilayah di backend belum menyertakan kolom kabupaten.',
        );
        return;
      }

      setData(Array.from(extracted.values()));
      setDummyFallbackStatus(false);
    } catch {
      if (isActive && !isActive()) return;
      setDummyFallbackStatus(
        true,
        'Menampilkan daftar kabupaten contoh karena gagal memuat data dari backend.',
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) void loadKabupaten(() => active);
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
      setDummyFallbackStatus(false);
    };
  }, [loadKabupaten]);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return data.filter((item) => item.nama.toLowerCase().includes(keyword));
  }, [data, search]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleData = filteredData.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  function openAdd() {
    setForm({ ...emptyForm });
    setError('');
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setForm({ ...emptyForm });
    setError('');
  }

  function saveData(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const namaKabupaten = form.nama.trim();
    if (!namaKabupaten) {
      setError('Nama kabupaten wajib diisi.');
      return;
    }

    const namaSudahAda = data.some(
      (item) => item.nama.toLowerCase() === namaKabupaten.toLowerCase(),
    );
    if (namaSudahAda) {
      setError('Kabupaten tersebut sudah terdaftar.');
      return;
    }

    const newItem: KabupatenItem = {
      id: Date.now(),
      nama: namaKabupaten,
      isFromBackend: false,
    };

    setData((current) => [newItem, ...current]);
    setPage(1);
    setNotice('Data kabupaten berhasil ditambahkan.');
    closeModal();
  }

  function deleteData(id: number) {
    setPendingDeleteAction(() => () => executeDeleteData(id));
  }

  function executeDeleteData(id: number) {
    setData((current) => current.filter((item) => item.id !== id));
    setNotice('Data kabupaten berhasil dihapus.');
  }

  return (
    <div className="min-h-screen bg-[#F5F8FD] px-8 py-8 font-[Inter,sans-serif]">
      <div className="mb-6">
        <h1 className="text-[22px] font-bold leading-tight tracking-[-0.4px] text-[#17365D]">
          Data Kabupaten
        </h1>
        <p className="mt-3 text-[13px] text-[#8294B1]">
          Kelola dan lihat daftar kabupaten yang terdaftar pada sistem.
        </p>
      </div>

      {notice && (
        <div
          role="status"
          className="fixed right-5 top-5 z-70 flex w-81.5 max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-lg"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <Check size={19} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold text-[#24334D]">Berhasil</p>
            <p className="mt-1 text-[11px] text-[#71819B]">{notice}</p>
          </div>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Tutup notifikasi"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="mb-5 rounded-xl border border-[#B8CCFF] bg-white px-5.5 py-4.5 shadow-[0_2px_5px_rgba(30,64,175,0.06)]">
        <h2 className="text-[14px] font-semibold text-[#183B67]">
          Data Kabupaten
        </h2>
        <p className="mt-1 text-[12px] text-[#8294B1]">
          Cari dan kelola informasi kabupaten yang tersedia pada sistem.
        </p>

        <div className="mt-3 flex items-center justify-between gap-4">
          <div className="relative w-full max-w-140.5">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8CA2C2]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Cari nama kabupaten..."
              className="h-10 w-full rounded-md border border-[#B8CCFF] bg-[#EAF1FF] pl-9 pr-3 text-[12px] text-[#354760] outline-none placeholder:text-[#8299BC] focus:border-[#3569F6] focus:bg-white"
            />
          </div>

          <button
            type="button"
            onClick={openAdd}
            className="inline-flex h-9 min-w-35 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2456DC]"
          >
            <Plus size={15} />
            Tambah Kabupaten
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(30,64,175,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed border-collapse text-left">
            <thead>
              <tr className="h-10.25 bg-[#EEF4FF]">
                <th className="w-[12%] border-b border-[#DCE7FA] px-5 text-center text-[10px] font-semibold uppercase text-[#526783]">
                  No.
                </th>
                <th className="w-[73%] border-b border-[#DCE7FA] px-5 text-[10px] font-semibold uppercase text-[#526783]">
                  Nama Kabupaten
                </th>
                <th className="w-[15%] border-b border-[#DCE7FA] px-5 text-center text-[10px] font-semibold uppercase text-[#526783]">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {visibleData.length > 0 ? (
                visibleData.map((item, index) => (
                  <tr
                    key={item.id}
                    className="h-17.25 border-b border-[#E8EFFA] transition-colors hover:bg-[#F8FAFE]"
                  >
                    <td className="px-5 text-center text-[11px] text-[#526783]">
                      {(safePage - 1) * pageSize + index + 1}
                    </td>
                    <td className="px-5 text-[11px] font-medium text-[#183B67]">
                      {item.nama}
                    </td>
                    <td className="px-5">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => deleteData(item.id)}
                          title="Hapus kabupaten"
                          aria-label="Hapus kabupaten"
                          className="flex h-9 w-9 items-center justify-center rounded-md border border-[#FFB8B8] bg-white text-[#FF3333] transition hover:bg-red-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={3}
                    className="h-25 text-center text-[12px] text-[#8294B1]"
                  >
                    Tidak ada data kabupaten yang sesuai dengan pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex min-h-15.5 items-center justify-between gap-3 px-5">
          <p className="text-[11px] text-[#8294B1]">
            Menampilkan{' '}
            {filteredData.length > 0 ? (safePage - 1) * pageSize + 1 : 0} -{' '}
            {Math.min(safePage * pageSize, filteredData.length)} dari{' '}
            {filteredData.length} data
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={safePage === 1}
              aria-label="Halaman sebelumnya"
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DCE5F1] text-[#8294B1] hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (number) => (
                <button
                  key={number}
                  type="button"
                  onClick={() => setPage(number)}
                  className={`h-8 min-w-8 rounded-md border px-2 text-[11px] font-medium ${
                    safePage === number
                      ? 'border-[#3569F6] bg-[#3569F6] text-white'
                      : 'border-[#DCE5F1] bg-white text-[#526783] hover:bg-[#F4F7FC]'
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
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DCE5F1] text-[#8294B1] hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="w-full max-w-130 overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <Plus size={17} />
                  </div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    Tambah Kabupaten
                  </h2>
                </div>
                <p className="mt-1 text-[10px] text-[#8291A8]">
                  Masukkan informasi untuk menambahkan kabupaten baru.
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

            <form
              key="form-tambah-kabupaten"
              onSubmit={saveData}
              autoComplete="off"
              className="space-y-4 px-5 py-5"
            >
              <div>
                <label
                  htmlFor="nama-kabupaten"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Nama Kabupaten <span className="text-red-500">*</span>
                </label>
                <input
                  id="nama-kabupaten"
                  name="nama-kabupaten-baru"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="off"
                  value={form.nama}
                  onChange={(event) => setForm({ nama: event.target.value })}
                  placeholder="Masukkan nama kabupaten"
                  className={inputClass}
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-md border border-red-100 bg-red-50 px-3 py-2 text-[10px] text-red-600"
                >
                  {error}
                </p>
              )}

              <div className="flex flex-col gap-3 border-t border-[#E8EEF7] pt-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[9px] leading-4 text-[#8291A8]">
                  Pastikan nama kabupaten sudah sesuai sebelum disimpan.
                </p>
                <div className="flex shrink-0 justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
                  >
                    <Check size={14} />
                    Simpan Kabupaten
                  </button>
                </div>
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
