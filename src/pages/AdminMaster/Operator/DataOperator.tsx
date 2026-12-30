import {
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Pencil,
  Plus,
  RefreshCw,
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
import DeleteConfirmModal from '../../../components/common/DeleteConfirmModal';
import HybridDataBanner from '../../../components/common/HybridDataBanner';
import { ApiError, userService } from '../../../services';

export type OperatorJenis = 'AM' | 'KKN' | 'Magang';
export type OperatorStatus = 'Aktif' | 'Tidak Aktif';

export type OperatorItem = {
  id: number;
  userId?: number;
  nip?: string;
  nama: string;
  email: string;
  status: OperatorStatus;
  jenis: OperatorJenis;
};

const emptyCreateForm: {
  nip: string;
  nama: string;
  email: string;
  password: string;
  status: OperatorStatus;
  jenis: OperatorJenis;
} = {
  nip: '',
  nama: '',
  email: '',
  password: '',
  status: 'Aktif',
  jenis: 'Magang',
};

function buildUsernameFromEmail(email: string): string {
  const local = email.trim().split('@')[0] || 'operator';
  const cleaned = local.replace(/[^a-zA-Z0-9._-]/g, '_');
  return `${cleaned}_${Date.now().toString().slice(-4)}`;
}

export default function DataOperator() {
  const [data, setData] = useState<OperatorItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState<'Semua' | OperatorJenis>(
    'Semua',
  );
  const [filterStatus, setFilterStatus] = useState<'Semua' | OperatorStatus>(
    'Semua',
  );
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal Tambah
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState(emptyCreateForm);
  const [isCreating, setIsCreating] = useState(false);
  const [pendingDeleteAction, setPendingDeleteAction] = useState<
    (() => void | Promise<void>) | null
  >(null);

  // Modal Edit
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedOperator, setSelectedOperator] = useState<OperatorItem | null>(
    null,
  );
  const [editForm, setEditForm] = useState<{
    nama: string;
    email: string;
    status: OperatorStatus;
    jenis: OperatorJenis;
  }>({
    nama: '',
    email: '',
    status: 'Aktif',
    jenis: 'Magang',
  });

  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const fetchOperators = useCallback(async (notifyOnDone = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await userService.admin.listPegawai({ limit: 100 });
      setData(
        res.data.map((p) => {
          const jLower = (p.jabatan || '').toLowerCase();
          const jenis: OperatorJenis = jLower.includes('kkn')
            ? 'KKN'
            : jLower.includes('am') || jLower.includes('asistensi')
              ? 'AM'
              : 'Magang';
          const fullName = [p.gelar_depan, p.nama, p.gelar_belakang]
            .filter(Boolean)
            .join(' ');
          return {
            id: p.id,
            userId: p.id_user,
            nip: p.nip,
            nama: fullName || p.nama,
            email: p.email,
            status: p.is_active ? 'Aktif' : 'Tidak Aktif',
            jenis,
          };
        }),
      );
      if (notifyOnDone) {
        showNotice('Data operator berhasil disegarkan dari server.');
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal memuat data operator dari server.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return fetchOperators(false);
    });
    return () => {
      active = false;
    };
  }, [fetchOperators]);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) => {
      const matchesSearch =
        !keyword ||
        item.nama.toLowerCase().includes(keyword) ||
        item.email.toLowerCase().includes(keyword) ||
        item.jenis.toLowerCase().includes(keyword);

      const matchesJenis =
        filterJenis === 'Semua' || item.jenis === filterJenis;

      const matchesStatus =
        filterStatus === 'Semua' || item.status === filterStatus;

      return matchesSearch && matchesJenis && matchesStatus;
    });
  }, [data, search, filterJenis, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, safePage, itemsPerPage]);

  const handleOpenAddModal = () => {
    setAddForm({ ...emptyCreateForm });
    setIsAddModalOpen(true);
  };

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = addForm.email.trim();
    const trimmedNama = addForm.nama.trim();
    const trimmedNip = addForm.nip.trim();

    if (addForm.password.length < 8) {
      setError('Password awal minimal 8 karakter.');
      return;
    }

    setIsCreating(true);
    setError(null);
    try {
      const created = await userService.admin.createPegawai({
        username: buildUsernameFromEmail(trimmedEmail),
        email: trimmedEmail,
        password: addForm.password,
        nip: trimmedNip || String(Date.now()),
        nama: trimmedNama,
        jabatan: `Operator ${addForm.jenis}`,
        account_type: 'operator',
        assigned_program: addForm.jenis.toLowerCase(),
      });

      const createdUserId =
        created && typeof created === 'object' && 'id_user' in created
          ? (created as { id_user?: number }).id_user
          : undefined;

      if (createdUserId && addForm.status === 'Tidak Aktif') {
        await userService.admin.toggleStatus(createdUserId, false);
      }

      await fetchOperators(false);
      setCurrentPage(1);
      setIsAddModalOpen(false);
      setAddForm({ ...emptyCreateForm });
      showNotice(`Data operator ${trimmedNama} berhasil ditambahkan.`);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal menambahkan data operator.',
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditClick = (operator: OperatorItem) => {
    setSelectedOperator(operator);
    setEditForm({
      nama: operator.nama,
      email: operator.email,
      status: operator.status,
      jenis: operator.jenis,
    });
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (operator: OperatorItem) => {
    setPendingDeleteAction(() => () => executeDeleteOperator(operator));
  };

  const executeDeleteOperator = async (operator: OperatorItem) => {
    setError(null);
    try {
      await userService.admin.deleteUser(operator.userId);
      await fetchOperators(false);
      showNotice(`Data operator ${operator.nama} berhasil dihapus.`);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal menghapus data operator.',
      );
    }
  };

  const handleToggleActive = async (item: OperatorItem) => {
    if (!item.userId) {
      setError('ID user operator tidak ditemukan.');
      return;
    }

    const nextIsActive = item.status !== 'Aktif';
    const nextStatus: OperatorStatus = nextIsActive ? 'Aktif' : 'Tidak Aktif';

    try {
      await userService.admin.toggleStatus(item.userId, nextIsActive);
      setData((prev) =>
        prev.map((row) =>
          row.id === item.id ? { ...row, status: nextStatus } : row,
        ),
      );
      showNotice(
        `Akun operator ${item.nama} berhasil ${nextIsActive ? 'diaktifkan' : 'dinonaktifkan'}.`,
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : `Gagal ${nextIsActive ? 'mengaktifkan' : 'menonaktifkan'} akun operator.`,
      );
    }
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedOperator) return;

    try {
      await userService.admin.updatePegawai(selectedOperator.id, {
        nip: selectedOperator.nip || String(selectedOperator.id),
        nama: editForm.nama.trim(),
        jabatan: `Operator ${editForm.jenis}`,
      });
      if (
        selectedOperator.userId &&
        editForm.status !== selectedOperator.status
      ) {
        await userService.admin.toggleStatus(
          selectedOperator.userId,
          editForm.status === 'Aktif',
        );
      }
      await fetchOperators(false);
      setIsEditModalOpen(false);
      setSelectedOperator(null);
      showNotice(`Perubahan data operator ${editForm.nama} berhasil disimpan.`);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal menyimpan perubahan data operator.',
      );
    }
  };

  const handleReset = () => {
    setSearch('');
    setFilterJenis('Semua');
    setFilterStatus('Semua');
    setCurrentPage(1);
    void fetchOperators(true);
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 font-sans text-[#24334D] sm:p-6 lg:p-7">
      <div className="w-full p-7">
        {/* HEADER */}
        <header className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Data Operator
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola data operator dari tiga program pembelajaran luar kampus
            (Asistensi Mengajar, KKN, dan Magang).
          </p>
        </header>

        <HybridDataBanner />

        {/* INFO BANNER */}
        <div className="mb-6 flex items-start gap-3 rounded-[10px] border border-[#B8CCFF] bg-[#EEF4FF] p-4">
          <Info size={17} className="mt-0.5 shrink-0 text-[#3569F6]" />
          <div>
            <p className="text-[10px] font-bold tracking-wide text-[#3569F6]">
              INFORMASI
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[#354660]">
              Data Operator mencakup seluruh penanggung jawab program AM, KKN,
              dan Magang. Kolom Jenis menunjukkan program yang dikelola, dan
              Operator dapat ditambah atau diedit melalui tombol aksi.
            </p>
          </div>
        </div>

        {/* CARD PENCARIAN & FILTER */}
        <section className="mb-6 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_3px_7px_rgba(31,52,80,0.08)]">
          <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[13px] font-bold text-[#172943]">
                Daftar Operator Program MBKM
              </h2>
              <p className="mt-1 text-[10px] text-[#8291A8]">
                Pengelolaan akun operator program Asistensi Mengajar, KKN, dan
                Magang.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex h-9 min-w-0 max-w-130 flex-1 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari berdasarkan nama, email, atau jenis program..."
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
              {/* Filter Jenis */}
              <div className="flex items-center gap-1.5 text-[11px] text-[#52627A]">
                <span className="font-semibold">Jenis:</span>
                <select
                  value={filterJenis}
                  onChange={(e) => {
                    setFilterJenis(e.target.value as 'Semua' | OperatorJenis);
                    setCurrentPage(1);
                  }}
                  className="h-9 rounded-md border border-[#B8CCFF] bg-white px-2.5 py-1 text-[11px] text-[#273750] outline-none focus:border-[#3569F6]"
                >
                  <option value="Semua">Semua Jenis</option>
                  <option value="AM">AM</option>
                  <option value="KKN">KKN</option>
                  <option value="Magang">Magang</option>
                </select>
              </div>

              {/* Filter Status */}
              <div className="flex items-center gap-1.5 text-[11px] text-[#52627A]">
                <span className="font-semibold">Status:</span>
                <select
                  value={filterStatus}
                  onChange={(e) => {
                    setFilterStatus(e.target.value as 'Semua' | OperatorStatus);
                    setCurrentPage(1);
                  }}
                  className="h-9 rounded-md border border-[#B8CCFF] bg-white px-2.5 py-1 text-[11px] text-[#273750] outline-none focus:border-[#3569F6]"
                >
                  <option value="Semua">Semua Status</option>
                  <option value="Aktif">Aktif</option>
                  <option value="Tidak Aktif">Tidak Aktif</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleOpenAddModal}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#3569F6] px-3.5 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]"
              >
                <Plus size={14} />
                Tambah Data Operator
              </button>

              <button
                type="button"
                onClick={handleReset}
                title="Refresh data"
                aria-label="Refresh data"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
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
            className="fixed right-5 top-5 z-70 flex w-81.5 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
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

        {/* TABEL DATA OPERATOR (KOLOM: NAMA, EMAIL, STATUS, JENIS, AKSI) */}
        <section className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#D9E5F7] bg-[#EEF4FF]">
                  <th className="px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO.
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    NAMA
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    EMAIL
                  </th>
                  <th className="px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    STATUS
                  </th>
                  <th className="px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    JENIS
                  </th>
                  <th className="w-20 px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    AKSI
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-[11px] text-[#8A99B0]"
                    >
                      Memuat data operator...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-[11px] text-red-600"
                    >
                      {error}
                    </td>
                  </tr>
                ) : paginatedData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-[11px] text-[#8A99B0]"
                    >
                      Tidak ada data operator yang sesuai dengan pencarian atau
                      filter.
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((item, index) => {
                    const isAktif = item.status === 'Aktif';

                    return (
                      <tr
                        key={item.id}
                        className="border-b border-[#EDF1F7] text-[10px] text-[#465670] last:border-b-0 hover:bg-[#FCFDFF]"
                      >
                        <td className="px-3 py-3">
                          {(safePage - 1) * itemsPerPage + index + 1}
                        </td>
                        <td className="px-3 py-3 font-semibold text-[#273750]">
                          {item.nama}
                        </td>
                        <td className="px-3 py-3 text-[#3569F6]">
                          {item.email}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <div className="inline-flex items-center justify-center gap-2">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={isAktif}
                              onClick={() => handleToggleActive(item)}
                              title={
                                isAktif
                                  ? 'Klik untuk nonaktifkan akun'
                                  : 'Klik untuk aktifkan akun'
                              }
                              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                                isAktif ? 'bg-[#3569F6]' : 'bg-slate-300'
                              }`}
                            >
                              <span
                                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                                  isAktif ? 'translate-x-4.5' : 'translate-x-1'
                                }`}
                              />
                            </button>
                            <span
                              className={`text-[10px] font-semibold ${
                                isAktif ? 'text-[#3569F6]' : 'text-slate-500'
                              }`}
                            >
                              {isAktif ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span
                            className={`inline-block rounded px-2 py-0.5 text-[9px] font-semibold ${
                              item.jenis === 'AM'
                                ? 'bg-purple-50 text-purple-700'
                                : item.jenis === 'KKN'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-blue-50 text-blue-700'
                            }`}
                          >
                            {item.jenis}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEditClick(item)}
                              title={`Edit ${item.nama}`}
                              aria-label={`Edit ${item.nama}`}
                              className="flex h-7 w-7 items-center justify-center rounded-md border border-blue-200 bg-white text-blue-500 transition hover:bg-blue-50"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteClick(item)}
                              title={`Hapus ${item.nama}`}
                              aria-label={`Hapus ${item.nama}`}
                              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#F5BFC3] bg-white text-[#EF4444] transition hover:bg-[#FFF1F2]"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* FOOTER PAGINATION */}
          <div className="flex flex-col gap-3 border-t border-[#EDF1F7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#71819B]">
              {filteredData.length === 0
                ? 'Menampilkan 0 data'
                : `Menampilkan ${(safePage - 1) * itemsPerPage + 1}–${Math.min(safePage * itemsPerPage, filteredData.length)} dari ${filteredData.length} data`}
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((c) => Math.max(1, c - 1))}
                aria-label="Halaman sebelumnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#52627A] transition hover:bg-[#F4F7FC] disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                      pageNum === safePage
                        ? 'bg-[#3569F6] text-white'
                        : 'border border-[#DCE5F1] text-[#52627A] hover:bg-[#F4F7FC]'
                    }`}
                  >
                    {pageNum}
                  </button>
                ),
              )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((c) => Math.min(totalPages, c + 1))
                }
                aria-label="Halaman selanjutnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E1E8F2] text-[#8295B0] disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>

        {/* MODAL TAMBAH DATA OPERATOR */}
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
            <div className="w-full max-w-lg rounded-xl border border-[#B8CCFF] bg-white p-6 shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-[#EDF1F7] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <Plus size={17} />
                  </div>
                  <h3 className="text-[14px] font-bold text-[#172943]">
                    Tambah Data Operator
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  aria-label="Tutup modal tambah operator"
                  className="rounded-md p-1 text-[#8295B0] hover:bg-slate-100 hover:text-[#172943]"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#354760]">
                    NIP
                  </label>
                  <input
                    type="text"
                    value={addForm.nip}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, nip: e.target.value }))
                    }
                    placeholder="Masukkan NIP operator"
                    className="h-9 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#354760]">
                    Nama Operator <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={addForm.nama}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, nama: e.target.value }))
                    }
                    placeholder="Masukkan nama operator"
                    className="h-9 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                    Email Operator <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={addForm.email}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="nama@undiksha.ac.id"
                    className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#34445E] outline-none focus:border-[#3569F6]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                    Password Awal <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={addForm.password}
                    onChange={(e) =>
                      setAddForm((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    placeholder="Minimal 8 karakter"
                    className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#34445E] outline-none focus:border-[#3569F6]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                      Status
                    </label>
                    <select
                      value={addForm.status}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          status: e.target.value as OperatorStatus,
                        }))
                      }
                      className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#34445E] outline-none focus:border-[#3569F6]"
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Tidak Aktif">Tidak Aktif</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                      Jenis Program
                    </label>
                    <select
                      value={addForm.jenis}
                      onChange={(e) =>
                        setAddForm((prev) => ({
                          ...prev,
                          jenis: e.target.value as OperatorJenis,
                        }))
                      }
                      className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#34445E] outline-none focus:border-[#3569F6]"
                    >
                      <option value="AM">AM</option>
                      <option value="KKN">KKN</option>
                      <option value="Magang">Magang</option>
                    </select>
                  </div>
                </div>

                <footer className="flex justify-end gap-2 border-t border-[#E8EEF7] pt-3">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="h-9 shrink-0 whitespace-nowrap rounded-md border border-[#DCE5F1] bg-white px-4 text-[11px] font-semibold text-[#52627A] hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4] disabled:opacity-50"
                  >
                    <Check size={14} />
                    {isCreating ? 'Menyimpan...' : 'Simpan Data'}
                  </button>
                </footer>
              </form>
            </div>
          </div>
        )}

        {/* MODAL EDIT DATA OPERATOR */}
        {isEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
            <div className="w-full max-w-lg rounded-xl border border-[#B8CCFF] bg-white p-6 shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-[#EDF1F7] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <Pencil size={17} />
                  </div>
                  <h3 className="text-[14px] font-bold text-[#172943]">
                    Edit Data Operator
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="rounded-md p-1 text-[#8295B0] hover:bg-slate-100 hover:text-[#172943]"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#354760]">
                    Nama Operator <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.nama}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, nama: e.target.value }))
                    }
                    className="h-9 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                    Email Operator <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={editForm.email}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#34445E] outline-none focus:border-[#3569F6]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                      Status
                    </label>
                    <select
                      value={editForm.status}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          status: e.target.value as OperatorStatus,
                        }))
                      }
                      className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#34445E] outline-none focus:border-[#3569F6]"
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Tidak Aktif">Tidak Aktif</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                      Jenis Program
                    </label>
                    <select
                      value={editForm.jenis}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          jenis: e.target.value as OperatorJenis,
                        }))
                      }
                      className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#34445E] outline-none focus:border-[#3569F6]"
                    >
                      <option value="AM">AM</option>
                      <option value="KKN">KKN</option>
                      <option value="Magang">Magang</option>
                    </select>
                  </div>
                </div>

                <footer className="flex justify-end gap-2 border-t border-[#E8EEF7] pt-3">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="h-9 rounded-md border border-[#DCE5F1] bg-white px-4 text-[11px] font-semibold text-[#52627A] hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]"
                  >
                    <Check size={14} />
                    Simpan Perubahan
                  </button>
                </footer>
              </form>
            </div>
          </div>
        )}

        <DeleteConfirmModal
          isOpen={pendingDeleteAction !== null}
          onClose={() => setPendingDeleteAction(null)}
          onConfirm={async () => {
            const action = pendingDeleteAction;
            setPendingDeleteAction(null);
            if (action) await action();
          }}
        />
      </div>
    </div>
  );
}
