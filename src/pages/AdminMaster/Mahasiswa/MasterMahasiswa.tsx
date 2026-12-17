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
import AdminAutocompleteInput from '../../../components/layout/adminmaster/AdminAutocompleteInput';
import HybridDataBanner from '../../../components/common/HybridDataBanner';
import { ApiError, akademikService, userService } from '../../../services';
import type { Fakultas, Jurusan, ProgramStudi } from '../../../types/api';

export type MahasiswaMasterItem = {
  id: number;
  userId?: number;
  idProdi?: number;
  angkatan?: number;
  nama: string;
  nim: string;
  jurusan: string;
  prodi: string;
  telepon: string;
  isActive: boolean;
};

const emptyForm = {
  nama: '',
  nim: '',
  jurusan: '',
  prodi: '',
  telepon: '',
};

export default function MasterMahasiswa() {
  const [data, setData] = useState<MahasiswaMasterItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fakultasList, setFakultasList] = useState<Fakultas[]>([]);
  const [jurusanList, setJurusanList] = useState<Jurusan[]>([]);
  const [prodiList, setProdiList] = useState<ProgramStudi[]>([]);
  const [selectedProdiId, setSelectedProdiId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [filterProdi, setFilterProdi] = useState('Semua Prodi');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // Modal Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ ...emptyForm });
  const [modalError, setModalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingItem, setDeletingItem] = useState<MahasiswaMasterItem | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const fetchMahasiswa = useCallback(async (notifyOnDone = false) => {
    setIsLoading(true);
    setError(null);
    try {
      const [mhsResult, prodiResult, jurResult, fakResult] = await Promise.allSettled([
        userService.admin.listMahasiswa({ limit: 100 }),
        akademikService.listProgramStudi(),
        akademikService.listJurusan(),
        akademikService.listFakultas(),
      ]);

      const prodiData = prodiResult.status === 'fulfilled' ? prodiResult.value.data : [];
      const jurData = jurResult.status === 'fulfilled' ? jurResult.value.data : [];
      const fakData = fakResult.status === 'fulfilled' ? fakResult.value.data : [];
      setFakultasList(fakData);
      setJurusanList(jurData);
      setProdiList(prodiData);

      if (mhsResult.status === 'rejected') {
        throw mhsResult.reason;
      }

      const jurMap = new Map(jurData.map((j) => [j.id, j.nama]));
      const prodiMap = new Map(prodiData.map((p) => [p.id, p]));

      setData(
        mhsResult.value.data.map((m) => {
          const p = prodiMap.get(m.id_prodi);
          return {
            id: m.id,
            userId: m.id_user,
            idProdi: m.id_prodi,
            angkatan: m.angkatan,
            nama: m.nama,
            nim: m.nim,
            jurusan: p ? p.nama_jurusan || jurMap.get(p.id_jurusan) || '-' : '-',
            prodi: m.nama_prodi || p?.nama || '-',
            telepon: m.no_hp || '-',
            isActive: m.is_active ?? true,
          };
        })
      );
      if (notifyOnDone) {
        showNotice('Data mahasiswa berhasil disegarkan dari server.');
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memuat data mahasiswa dari server.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return fetchMahasiswa(false);
    });
    return () => {
      active = false;
    };
  }, [fetchMahasiswa]);

  const jurusanById = useMemo(() => new Map(jurusanList.map((j) => [j.id, j])), [jurusanList]);

  const fakultasById = useMemo(() => new Map(fakultasList.map((f) => [f.id, f])), [fakultasList]);

  const prodiOptionsForModal = useMemo(() => {
    const jurQuery = formData.jurusan.trim().toLowerCase();
    const matchedByJurusan = jurQuery
      ? prodiList.filter((p) => {
        const jurNama = jurusanById.get(p.id_jurusan)?.nama || p.nama_jurusan || '';
        return jurNama.toLowerCase().includes(jurQuery);
      })
      : prodiList;

    const source = matchedByJurusan.length > 0 ? matchedByJurusan : prodiList;
    return source.map((p) => {
      const jurNama = jurusanById.get(p.id_jurusan)?.nama || p.nama_jurusan;
      return {
        id: p.id,
        label: p.nama,
        subtitle: jurNama || p.kode || undefined,
      };
    });
  }, [formData.jurusan, jurusanById, prodiList]);

  const prodiOptions = useMemo(() => {
    const list = Array.from(new Set(data.map((item) => item.prodi))).sort();
    return ['Semua Prodi', ...list];
  }, [data]);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) => {
      const matchSearch =
        !keyword ||
        item.nama.toLowerCase().includes(keyword) ||
        item.nim.toLowerCase().includes(keyword) ||
        item.jurusan.toLowerCase().includes(keyword) ||
        item.prodi.toLowerCase().includes(keyword) ||
        item.telepon.toLowerCase().includes(keyword);

      const matchProdi = filterProdi === 'Semua Prodi' || item.prodi === filterProdi;

      return matchSearch && matchProdi;
    });
  }, [data, search, filterProdi]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, safePage, pageSize]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setSelectedProdiId(null);
    setModalError(null);
    setFormData({ ...emptyForm });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: MahasiswaMasterItem) => {
    setEditingId(item.id);
    setSelectedProdiId(item.idProdi ?? null);
    setModalError(null);
    setFormData({
      nama: item.nama,
      nim: item.nim,
      jurusan: item.jurusan,
      prodi: item.prodi,
      telepon: item.telepon,
    });
    setIsModalOpen(true);
  };

  const handleToggleActive = async (item: MahasiswaMasterItem) => {
    if (!item.userId) {
      setError('ID user mahasiswa tidak ditemukan.');
      return;
    }

    const nextStatus = !item.isActive;
    try {
      await userService.admin.toggleStatus(item.userId, nextStatus);
      setData((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, isActive: nextStatus } : row))
      );
      showNotice(
        `Akun mahasiswa ${item.nama} berhasil ${nextStatus ? 'diaktifkan' : 'dinonaktifkan'}.`
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : `Gagal ${nextStatus ? 'mengaktifkan' : 'menonaktifkan'} akun mahasiswa.`
      );
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setModalError(null);

    const prodiQuery = formData.prodi.trim().toLowerCase();
    const matchedProdi =
      (selectedProdiId ? prodiList.find((p) => p.id === selectedProdiId) : undefined) ||
      (prodiQuery
        ? prodiList.find((p) => p.nama.toLowerCase() === prodiQuery) ||
        prodiList.find((p) => p.nama.toLowerCase().includes(prodiQuery))
        : undefined);

    if (editingId) {
      const currentItem = data.find((d) => d.id === editingId);
      const targetProdiId = matchedProdi?.id || currentItem?.idProdi;
      if (!targetProdiId) {
        setModalError('Program Studi tidak valid. Pilih Program Studi dari daftar yang tersedia.');
        return;
      }
      setIsSubmitting(true);
      try {
        await userService.admin.updateMahasiswa(editingId, {
          nim: formData.nim.trim(),
          nama: formData.nama.trim(),
          id_prodi: targetProdiId,
          angkatan: currentItem?.angkatan || new Date().getFullYear(),
          no_hp: formData.telepon.trim() || undefined,
        });
        await fetchMahasiswa(false);
        showNotice(`Data mahasiswa ${formData.nama} berhasil diperbarui.`);
        setIsModalOpen(false);
      } catch (err) {
        setModalError(err instanceof ApiError ? err.message : 'Gagal memperbarui data mahasiswa.');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      const nimClean = formData.nim.trim();
      if (!nimClean || /\s/.test(nimClean)) {
        setModalError('NIM tidak boleh kosong atau mengandung spasi.');
        return;
      }
      if (nimClean.length > 20) {
        setModalError('NIM maksimal 20 karakter.');
        return;
      }
      if (!matchedProdi?.id) {
        setModalError(
          'Program Studi tidak ditemukan. Pilih Program Studi dari daftar saran yang tersedia di sistem.'
        );
        return;
      }
      const generatedPassword = nimClean.length >= 4 ? `${nimClean}1234` : `${nimClean}12345678`;
      const noHpClean = formData.telepon.trim();

      setIsSubmitting(true);
      try {
        await userService.admin.createMahasiswa({
          username: nimClean,
          email: `${nimClean}@student.undiksha.ac.id`,
          password: generatedPassword,
          nim: nimClean,
          nama: formData.nama.trim(),
          id_prodi: matchedProdi.id,
          angkatan: new Date().getFullYear(),
          no_hp: noHpClean ? noHpClean.slice(0, 20) : undefined,
        });
        await fetchMahasiswa(false);
        setPage(1);
        showNotice(`Mahasiswa baru ${formData.nama} berhasil ditambahkan.`);
        setIsModalOpen(false);
      } catch (err) {
        setModalError(err instanceof ApiError ? err.message : 'Gagal menambahkan data mahasiswa.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleDelete = async () => {
    if (!deletingItem || !deletingItem.userId) return;

    try {
      await userService.admin.toggleStatus(deletingItem.userId, false);
      await fetchMahasiswa(false);
      showNotice(`Akun mahasiswa ${deletingItem.nama} berhasil dinonaktifkan.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menonaktifkan akun mahasiswa.');
    } finally {
      setDeletingItem(null);
    }
  };

  const handleRefresh = () => {
    setSearch('');
    setFilterProdi('Semua Prodi');
    setPage(1);
    void fetchMahasiswa(true);
  };

  return (
    <div className='min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7'>
      <div className='w-full p-7'>
        {/* HEADER */}
        <header className='mb-5'>
          <h1 className='text-[22px] font-bold tracking-[-0.4px] text-[#172943]'>
            Master Data Mahasiswa
          </h1>
          <p className='mt-2 text-[12px] leading-5 text-[#71819B]'>
            Kelola master data mahasiswa Universitas Pendidikan Ganesha sebagai basis data peserta
            program.
          </p>
        </header>

        <HybridDataBanner />

        {/* INFO BANNER */}
        <div className='mb-6 flex items-start gap-3 rounded-[10px] border border-[#B8CCFF] bg-[#EEF4FF] p-4'>
          <Info size={17} className='mt-0.5 shrink-0 text-[#3569F6]' />
          <div>
            <p className='text-[10px] font-bold tracking-wide text-[#3569F6]'>INFORMASI</p>
            <p className='mt-1 text-[11px] leading-5 text-[#354660]'>
              Master Data Mahasiswa menjadi acuan utama verifikasi kepesertaan mahasiswa pada
              seluruh program pembelajaran luar kampus. Pastikan NIM, jurusan, dan prodi terdaftar
              secara valid.
            </p>
          </div>
        </div>

        {/* CARD PENCARIAN & FILTER */}
        <section className='mb-6 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_3px_7px_rgba(31,52,80,0.08)]'>
          <div className='mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center'>
            <div>
              <h2 className='text-[13px] font-bold text-[#172943]'>Daftar Mahasiswa</h2>
              <p className='mt-1 text-[10px] text-[#8291A8]'>
                Pencarian dan filter data mahasiswa aktif.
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
                placeholder='Cari berdasarkan nama, NIM, jurusan, atau prodi...'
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
                <span className='font-semibold'>Prodi:</span>
                <select
                  value={filterProdi}
                  onChange={(e) => {
                    setFilterProdi(e.target.value);
                    setPage(1);
                  }}
                  className='h-9 rounded-md border border-[#B8CCFF] bg-white px-2.5 py-1 text-[11px] text-[#273750] outline-none focus:border-[#3569F6]'
                >
                  {prodiOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type='button'
                onClick={handleOpenAdd}
                className='items-center justify-center bg-[#3569F6] text-white transition hover:bg-[#2857E4] inline-flex h-9 min-w-35 gap-1.5 whitespace-nowrap rounded-md px-4 text-[11px] font-semibold'
              >
                <Plus size={14} />
                Tambah Mahasiswa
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

        {/* TABEL DATA MAHASISWA */}
        <section className='overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.04)]'>
          <div className='overflow-x-auto'>
            <table className='w-full min-w-212.5 border-collapse text-left'>
              <thead>
                <tr className='border-b border-[#D9E5F7] bg-[#EEF4FF]'>
                  <th className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                    NO.
                  </th>
                  <th className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                    NAMA MAHASISWA
                  </th>
                  <th className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                    NIM
                  </th>
                  <th className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                    JURUSAN
                  </th>
                  <th className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                    PROGRAM STUDI
                  </th>
                  <th className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                    TELEPON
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
                    <td colSpan={8} className='px-4 py-12 text-center text-[12px] text-[#8A99B0]'>
                      Memuat data mahasiswa...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={8} className='px-4 py-12 text-center text-[12px] text-red-600'>
                      {error}
                    </td>
                  </tr>
                ) : paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={8} className='px-4 py-12 text-center text-[12px] text-[#8A99B0]'>
                      Tidak ada data mahasiswa yang sesuai dengan pencarian atau filter.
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
                      <td className='px-3 py-3 text-[10px] font-mono text-[#52627A]'>{item.nim}</td>
                      <td className='px-3 py-3 text-[10px] text-[#465670]'>{item.jurusan}</td>
                      <td className='px-3 py-3 text-[10px] text-[#465670]'>{item.prodi}</td>
                      <td className='px-3 py-3 text-[10px] text-[#52627A]'>{item.telepon}</td>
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
                            title='Edit mahasiswa'
                            className='flex h-7 w-7 items-center justify-center rounded-md border border-blue-200 text-blue-500 transition hover:bg-blue-50'
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            type='button'
                            onClick={() => setDeletingItem(item)}
                            title='Nonaktifkan mahasiswa'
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
              mahasiswa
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

        {/* MODAL TAMBAH / EDIT MAHASISWA */}
        {isModalOpen && (
          <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs'>
            <div className='w-full max-w-lg rounded-xl border border-[#B8CCFF] bg-white p-6 shadow-2xl'>
              <div className='mb-4 flex items-center justify-between border-b border-[#EDF1F7] pb-3'>
                <div className='flex items-center gap-2.5'>
                  <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]'>
                    {editingId ? <Pencil size={17} /> : <Plus size={17} />}
                  </div>
                  <h3 className='text-[14px] font-bold text-[#172943]'>
                    {editingId ? 'Edit Data Mahasiswa' : 'Tambah Mahasiswa Baru'}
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
                {modalError && (
                  <div
                    role='alert'
                    className='rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700'
                  >
                    {modalError}
                  </div>
                )}

                <div>
                  <label className='mb-1 block text-[11px] font-semibold text-[#354760]'>
                    Nama Lengkap <span className='text-red-500'>*</span>
                  </label>
                  <input
                    type='text'
                    required
                    value={formData.nama}
                    onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                    placeholder='Contoh: Amelia Rizky Yuniar'
                    className='h-9 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]'
                  />
                </div>

                <div className='grid grid-cols-2 gap-3'>
                  <div>
                    <label className='mb-1 block text-[11px] font-semibold text-[#354760]'>
                      NIM <span className='text-red-500'>*</span>
                    </label>
                    <input
                      type='text'
                      required
                      value={formData.nim}
                      onChange={(e) => setFormData({ ...formData, nim: e.target.value })}
                      placeholder='Contoh: 2115101024'
                      className='h-9 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]'
                    />
                  </div>
                  <div>
                    <label className='mb-1 block text-[11px] font-semibold text-[#354760]'>
                      Nomor Telepon
                    </label>
                    <input
                      type='text'
                      value={formData.telepon}
                      onChange={(e) => setFormData({ ...formData, telepon: e.target.value })}
                      placeholder='081234567890'
                      className='h-9 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]'
                    />
                  </div>
                </div>

                <div>
                  <label className='mb-1 block text-[11px] font-semibold text-[#354760]'>
                    Jurusan <span className='text-red-500'>*</span>
                  </label>
                  <AdminAutocompleteInput
                    required
                    value={formData.jurusan}
                    onChange={(value) => setFormData({ ...formData, jurusan: value })}
                    options={jurusanList.map((j) => ({
                      id: j.id,
                      label: j.nama,
                      subtitle:
                        fakultasById.get(j.id_fakultas)?.nama ||
                        j.nama_fakultas ||
                        j.kode_jurusan ||
                        undefined,
                    }))}
                    placeholder='Contoh: Teknik Informatika'
                  />
                </div>

                <div>
                  <label className='mb-1 block text-[11px] font-semibold text-[#354760]'>
                    Program Studi <span className='text-red-500'>*</span>
                  </label>
                  <AdminAutocompleteInput
                    required
                    value={formData.prodi}
                    onChange={(value) => {
                      setSelectedProdiId(null);
                      setFormData({ ...formData, prodi: value });
                    }}
                    onSelect={(opt) => {
                      const p = prodiList.find((item) => item.id === Number(opt.id));
                      const jurNama = p
                        ? jurusanById.get(p.id_jurusan)?.nama || p.nama_jurusan
                        : undefined;
                      setSelectedProdiId(Number(opt.id));
                      setFormData((prev) => ({
                        ...prev,
                        prodi: opt.label,
                        jurusan: jurNama || prev.jurusan,
                      }));
                    }}
                    options={prodiOptionsForModal}
                    placeholder='Contoh: S1 Pendidikan Teknik Informatika'
                  />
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
                    disabled={isSubmitting}
                    className='h-9 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4] disabled:cursor-not-allowed disabled:opacity-60'
                  >
                    {isSubmitting
                      ? 'Menyimpan...'
                      : editingId
                        ? 'Simpan Perubahan'
                        : 'Tambah Mahasiswa'}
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
          description='Apakah Anda yakin ingin menonaktifkan akun mahasiswa ini?'
          onClose={() => setDeletingItem(null)}
          onConfirm={handleDelete}
        />
      </div>
    </div>
  );
}