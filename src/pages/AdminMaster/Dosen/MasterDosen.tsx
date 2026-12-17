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
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import DeleteConfirmModal from '../../../components/common/DeleteConfirmModal';
import HybridDataBanner from '../../../components/common/HybridDataBanner';
import { ApiError, akademikService, userService } from '../../../services';

export type DosenJenis = 'Dosen Pembimbing (Dosbing)' | 'Dosen Penguji (Dosji)';

export type MasterDosenItem = {
  id: number;
  userId?: number;
  nip?: string;
  idProdi?: number;
  nama: string;
  email: string;
  noHp: string;
  jenis: DosenJenis;
  isActive: boolean;
};

const emptyDosenForm = {
  nama: '',
  email: '',
  noHp: '',
  jenis: 'Dosen Pembimbing (Dosbing)' as DosenJenis,
};

export default function MasterDosen() {
  const [data, setData] = useState<MasterDosenItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [defaultProdiId, setDefaultProdiId] = useState<number>(1);
  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState<'Semua' | DosenJenis>('Semua');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // Modal Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ ...emptyDosenForm });
  const [deletingItem, setDeletingItem] = useState<MasterDosenItem | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const fetchDosen = useCallback(async (notifyOnDone = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const [dosenRes, prodiRes] = await Promise.all([
        userService.admin.listDosen({ limit: 100 }),
        akademikService.listProgramStudi(),
      ]);
      if (prodiRes.data.length > 0) {
        setDefaultProdiId(prodiRes.data[0].id);
      }
      setData(
        dosenRes.data.map((d) => {
          const fullName = [d.gelar_depan, d.nama, d.gelar_belakang].filter(Boolean).join(' ');
          return {
            id: d.id,
            userId: d.id_user,
            nip: d.nip,
            idProdi: d.id_prodi,
            nama: fullName || d.nama,
            email: d.email,
            noHp: d.nip || '-',
            jenis: 'Dosen Pembimbing (Dosbing)',
            isActive: d.is_active ?? true,
          };
        })
      );
      if (notifyOnDone) {
        showNotice('Data dosen berhasil disegarkan dari server.');
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memuat data dosen dari server.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return fetchDosen(false);
    });
    return () => {
      active = false;
    };
  }, [fetchDosen]);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) => {
      const matchSearch =
        !keyword ||
        item.nama.toLowerCase().includes(keyword) ||
        item.email.toLowerCase().includes(keyword) ||
        item.noHp.toLowerCase().includes(keyword) ||
        item.jenis.toLowerCase().includes(keyword);

      const matchJenis = filterJenis === 'Semua' || item.jenis === filterJenis;

      return matchSearch && matchJenis;
    });
  }, [data, search, filterJenis]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, safePage, pageSize]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ ...emptyDosenForm });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: MasterDosenItem) => {
    setEditingId(item.id);
    setFormData({
      nama: item.nama,
      email: item.email,
      noHp: item.noHp,
      jenis: item.jenis,
    });
    setIsModalOpen(true);
  };

  const handleToggleActive = async (item: MasterDosenItem) => {
    if (!item.userId) {
      setError('ID user dosen tidak ditemukan.');
      return;
    }

    const nextStatus = !item.isActive;
    try {
      await userService.admin.toggleStatus(item.userId, nextStatus);
      setData((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, isActive: nextStatus } : row))
      );
      showNotice(
        `Akun dosen ${item.nama} berhasil ${nextStatus ? 'diaktifkan' : 'dinonaktifkan'}.`
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : `Gagal ${nextStatus ? 'mengaktifkan' : 'menonaktifkan'} akun dosen.`
      );
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();

    if (editingId) {
      const currentItem = data.find((d) => d.id === editingId);
      try {
        await userService.admin.updateDosen(editingId, {
          nip: currentItem?.nip || formData.noHp.trim() || String(editingId),
          nama: formData.nama.trim(),
          id_prodi: currentItem?.idProdi || defaultProdiId,
        });
        await fetchDosen(false);
        showNotice(`Data dosen ${formData.nama} berhasil diperbarui.`);
        setIsModalOpen(false);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Gagal memperbarui data dosen.');
      }
    } else {
      try {
        const emailClean = formData.email.trim().toLowerCase();
        const username = emailClean.split('@')[0] || `dosen_${Date.now()}`;
        await userService.admin.createDosen({
          username,
          email: emailClean,
          password: 'DosenPassword123!',
          nip: formData.noHp.trim() || String(Date.now()).slice(-10),
          nama: formData.nama.trim(),
          id_prodi: defaultProdiId,
        });
        await fetchDosen(false);
        setPage(1);
        showNotice(`Dosen baru ${formData.nama} berhasil ditambahkan.`);
        setIsModalOpen(false);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Gagal menambahkan data dosen.');
      }
    }
  };

  const handleDelete = async () => {
    if (!deletingItem || !deletingItem.userId) return;

    try {
      await userService.admin.toggleStatus(deletingItem.userId, false);
      await fetchDosen(false);
      showNotice(`Akun dosen ${deletingItem.nama} berhasil dinonaktifkan.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menonaktifkan akun dosen.');
    } finally {
      setDeletingItem(null);
    }
  };

  const handleRefresh = () => {
    setSearch('');
    setFilterJenis('Semua');
    setPage(1);
    void fetchDosen(true);
  };

  return (
    <div className='min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 font-sans text-[#24334D] sm:p-6 lg:p-7'>
      <div className='w-full p-7'>
        {/* HEADER */}
        <header className='mb-5'>
          <h1 className='text-[22px] font-bold tracking-[-0.4px] text-[#172943]'>
            Master Data Dosen
          </h1>
          <p className='mt-2 text-[12px] leading-5 text-[#71819B]'>
            Kelola master data dosen pembimbing dan dosen penguji Universitas Pendidikan Ganesha.
          </p>
        </header>

        <HybridDataBanner />

        {/* INFO BANNER */}
        <div className='mb-6 flex items-start gap-3 rounded-[10px] border border-[#B8CCFF] bg-[#EEF4FF] p-4'>
          <Info size={17} className='mt-0.5 shrink-0 text-[#3569F6]' />
          <div>
            <p className='text-[10px] font-bold tracking-wide text-[#3569F6]'>INFORMASI</p>
            <p className='mt-1 text-[11px] leading-5 text-[#354660]'>
              Data Dosen digunakan untuk penetapan dosen pembimbing (dosbing) dan dosen penguji
              (dosji) pada program magang, KKN, serta program asistensi mengajar.
            </p>
          </div>
        </div>

        {/* CARD PENCARIAN & FILTER */}
        <section className='mb-6 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_3px_7px_rgba(31,52,80,0.08)]'>
          <div className='mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center'>
            <div>
              <h2 className='text-[13px] font-bold text-[#172943]'>Daftar Dosen</h2>
              <p className='mt-1 text-[10px] text-[#8291A8]'>
                Pencarian dan filter data dosen pembimbing & penguji.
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
                placeholder='Cari berdasarkan nama dosen, email, atau nomor HP...'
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

            <div className='flex flex-wrap items-center gap-2'>
              <div className='flex items-center gap-1.5 text-[11px] text-[#52627A]'>
                <span className='font-semibold'>Jenis:</span>
                <select
                  value={filterJenis}
                  onChange={(e) => {
                    setFilterJenis(e.target.value as 'Semua' | DosenJenis);
                    setPage(1);
                  }}
                  className='h-9 rounded-md border border-[#B8CCFF] bg-white px-2.5 py-1 text-[11px] text-[#273750] outline-none focus:border-[#3569F6]'
                >
                  <option value='Semua'>Semua Jenis</option>
                  <option value='Dosen Pembimbing (Dosbing)'>Dosen Pembimbing</option>
                  <option value='Dosen Penguji (Dosji)'>Dosen Penguji</option>
                </select>
              </div>

              <button
                type='button'
                onClick={handleOpenAdd}
                className='items-center justify-center bg-[#3569F6] text-white transition hover:bg-[#2857E4] inline-flex h-9 min-w-35 gap-1.5 whitespace-nowrap rounded-md px-4 text-[11px] font-semibold'
              >
                <Plus size={14} />
                Tambah Dosen
              </button>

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

        {/* TABEL DATA DOSEN */}
        <section className='overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.04)]'>
          <div className='overflow-x-auto'>
            <table className='w-full min-w-187.5 border-collapse text-left'>
              <thead>
                <tr className='border-b border-[#D9E5F7] bg-[#EEF4FF]'>
                  <th className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                    NO.
                  </th>
                  <th className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                    NAMA DOSEN
                  </th>
                  <th className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                    EMAIL
                  </th>
                  <th className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                    NOMOR HP
                  </th>
                  <th className='px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]'>
                    JENIS DOSEN
                  </th>
                  <th className='px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]'>
                    STATUS
                  </th>
                  <th className='w-20 px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]'>
                    AKSI
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className='px-4 py-12 text-center text-[12px] text-[#8A99B0]'>
                      Memuat data dosen...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={7} className='px-4 py-12 text-center text-[12px] text-red-600'>
                      {error}
                    </td>
                  </tr>
                ) : paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className='px-4 py-12 text-center text-[12px] text-[#8A99B0]'>
                      Tidak ada data dosen yang sesuai dengan pencarian atau filter.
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
                      <td className='px-3 py-3 text-[10px] font-semibold text-[#273750]'>
                        {item.nama}
                      </td>
                      <td className='px-3 py-3 text-[10px] text-[#3569F6]'>{item.email}</td>
                      <td className='px-3 py-3 text-[10px] text-[#52627A]'>{item.noHp}</td>
                      <td className='px-3 py-3 text-center'>
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[9px] font-medium ${item.jenis === 'Dosen Pembimbing (Dosbing)'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-emerald-50 text-emerald-700'
                            }`}
                        >
                          {item.jenis === 'Dosen Pembimbing (Dosbing)' ? 'Pembimbing' : 'Penguji'}
                        </span>
                      </td>
                      <td className='px-3 py-3 text-center'>
                        <div className='inline-flex items-center justify-center gap-2'>
                          <button
                            type='button'
                            role='switch'
                            aria-checked={item.isActive}
                            onClick={() => handleToggleActive(item)}
                            title={
                              item.isActive
                                ? 'Klik untuk nonaktifkan akun'
                                : 'Klik untuk aktifkan akun'
                            }
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${item.isActive ? 'bg-[#3569F6]' : 'bg-slate-300'
                              }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${item.isActive ? 'translate-x-4.5' : 'translate-x-1'
                                }`}
                            />
                          </button>
                          <span
                            className={`text-[10px] font-semibold ${item.isActive ? 'text-[#3569F6]' : 'text-slate-500'
                              }`}
                          >
                            {item.isActive ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </div>
                      </td>
                      <td className='px-3 py-3 text-center'>
                        <div className='flex items-center justify-center gap-1.5'>
                          <button
                            type='button'
                            onClick={() => handleOpenEdit(item)}
                            title='Edit dosen'
                            className='flex h-7 w-7 items-center justify-center rounded-md border border-blue-200 text-blue-500 transition hover:bg-blue-50'
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            type='button'
                            onClick={() => setDeletingItem(item)}
                            title='Nonaktifkan dosen'
                            className='flex h-7 w-7 items-center justify-center rounded-md border border-red-200 text-red-500 transition hover:bg-red-50'
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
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
              dosen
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

        {/* MODAL TAMBAH / EDIT DOSEN */}
        {isModalOpen && (
          <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs'>
            <div className='w-full max-w-lg rounded-xl border border-[#B8CCFF] bg-white p-6 shadow-2xl'>
              <div className='mb-4 flex items-center justify-between border-b border-[#EDF1F7] pb-3'>
                <div className='flex items-center gap-2.5'>
                  <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]'>
                    {editingId ? <Pencil size={17} /> : <Plus size={17} />}
                  </div>
                  <h3 className='text-[14px] font-bold text-[#172943]'>
                    {editingId ? 'Edit Data Dosen' : 'Tambah Dosen Baru'}
                  </h3>
                </div>
                <button
                  type='button'
                  onClick={() => setIsModalOpen(false)}
                  className='rounded-md p-1 text-[#8295B0] hover:bg-slate-100 hover:text-[#172943]'
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSave} className='space-y-4'>
                <div>
                  <label className='mb-1 block text-[11px] font-semibold text-[#354760]'>
                    Nama Lengkap & Gelar <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    required
                    value={formData.nama}
                    onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                    placeholder='Contoh: Dr. I Gede Wirawan, S.Kom., M.T.'
                    className='h-9 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]'
                  />
                </div>

                <div>
                  <label className='mb-1 block text-[11px] font-semibold text-[#354760]'>
                    Email Resmi (@undiksha.ac.id) <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='email'
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder='wirawan@undiksha.ac.id'
                    className='h-9 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]'
                  />
                </div>

                <div className='grid grid-cols-2 gap-3'>
                  <div>
                    <label className='mb-1 block text-[11px] font-semibold text-[#354760]'>
                      Nomor HP
                    </label>
                    <input
                      type='text'
                      value={formData.noHp}
                      onChange={(e) => setFormData({ ...formData, noHp: e.target.value })}
                      placeholder='081238491029'
                      className='h-9 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]'
                    />
                  </div>

                  <div>
                    <label className='mb-1 block text-[11px] font-semibold text-[#354760]'>
                      Jenis Dosen
                    </label>
                    <select
                      value={formData.jenis}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          jenis: e.target.value as DosenJenis,
                        })
                      }
                      className='h-9 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]'
                    >
                      <option value='Dosen Pembimbing (Dosbing)'>Dosen Pembimbing</option>
                      <option value='Dosen Penguji (Dosji)'>Dosen Penguji</option>
                    </select>
                  </div>
                </div>

                <div className='flex justify-end gap-2 border-t border-[#EDF1F7] pt-4'>
                  <button
                    type='button'
                    onClick={() => setIsModalOpen(false)}
                    className='h-9 rounded-md border border-[#DCE5F1] px-4 text-[11px] font-medium text-[#52627A] hover:bg-slate-50'
                  >
                    Batal
                  </button>
                  <button
                    type='submit'
                    className='inline-flex h-9 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4] items-center justify-center gap-1.5'
                  >
                    <Check size={14} />
                    {editingId ? 'Simpan Perubahan' : 'Tambah Dosen'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL KONFIRMASI HAPUS */}
        <DeleteConfirmModal
          isOpen={Boolean(deletingItem)}
          title='Konfirmasi Nonaktifkan'
          description='Apakah Anda yakin ingin menonaktifkan akun dosen ini?'
          onClose={() => setDeletingItem(null)}
          onConfirm={handleDelete}
        />
      </div>
    </div>
  );
}