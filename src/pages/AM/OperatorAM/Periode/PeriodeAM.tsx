import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, periodeService } from '../../../../services';

type StatusPeriode = 'Aktif' | 'Tidak Aktif';

type PeriodeItem = {
  id: number;
  tahun: string;
  tahap: string;
  deskripsi: string;
  status: StatusPeriode;
  rentangPendaftaran: string;
  prasyarat: string[];
  jenisAsistensi: string;
  semester: string;
  putaran: string;
};

type CreatePeriodeForm = {
  nama: string;
  tahun_semester: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  tanggal_buka_daftar: string;
  tanggal_tutup_daftar: string;
  status: 'aktif' | 'tidak_aktif';
};

const createInitialForm = (): CreatePeriodeForm => {
  const today = new Date().toISOString().slice(0, 10);
  return {
    nama: '',
    tahun_semester: '2026/2027 Ganjil',
    tanggal_mulai: today,
    tanggal_selesai: today,
    tanggal_buka_daftar: '',
    tanggal_tutup_daftar: '',
    status: 'aktif',
  };
};

export default function PeriodeAM() {
  const navigate = useNavigate();

  const [data, setData] = useState<PeriodeItem[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [refreshing, setRefreshing] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<CreatePeriodeForm>(() =>
    createInitialForm(),
  );

  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fetchPeriodeAM = useCallback(async () => {
    try {
      const res = await periodeService.list({
        jenis_program: 'asistensi_mengajar',
        limit: 100,
      });
      setData(
        res.data.map((p) => {
          const semLower = (p.tahun_semester || '').toLowerCase();
          return {
            id: p.id,
            tahun: p.tahun_semester.slice(0, 4) || '-',
            tahap: p.nama,
            deskripsi: `Periode ${p.nama} (${p.tahun_semester})`,
            status: p.status === 'aktif' ? 'Aktif' : 'Tidak Aktif',
            rentangPendaftaran:
              p.tanggal_buka_daftar && p.tanggal_tutup_daftar
                ? `${p.tanggal_buka_daftar} - ${p.tanggal_tutup_daftar}`
                : `${p.tanggal_mulai} - ${p.tanggal_selesai}`,
            prasyarat: [],
            jenisAsistensi: 'Asistensi Mengajar',
            semester: semLower.includes('genap') ? 'Genap' : 'Ganjil',
            putaran: '1',
          };
        }),
      );
    } catch (err) {
      setData([]);
      setNotice({
        type: 'error',
        message:
          err instanceof ApiError
            ? err.message
            : 'Gagal memuat data periode Asistensi Mengajar.',
      });
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return fetchPeriodeAM();
    });
    return () => {
      active = false;
    };
  }, [fetchPeriodeAM]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!addOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) {
        setAddOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [addOpen, saving]);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return data;

    return data.filter((item) =>
      [
        item.tahun,
        item.tahap,
        item.deskripsi,
        item.status,
        item.rentangPendaftaran,
        ...item.prasyarat,
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [data, search]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const visibleData = filteredData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function openAddModal() {
    setForm(createInitialForm());
    setFormError(null);
    setAddOpen(true);
  }

  function closeAddModal() {
    if (saving) return;
    setAddOpen(false);
    setFormError(null);
  }

  async function handleCreatePeriode(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const namaClean = form.nama.trim();
    const semesterClean = form.tahun_semester.trim();

    if (
      !namaClean ||
      !semesterClean ||
      !form.tanggal_mulai ||
      !form.tanggal_selesai
    ) {
      setFormError(
        'Nama periode, tahun semester, dan tanggal pelaksanaan wajib diisi.',
      );
      return;
    }

    if (form.tanggal_selesai < form.tanggal_mulai) {
      setFormError(
        'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.',
      );
      return;
    }

    setSaving(true);
    try {
      await periodeService.admin.create({
        jenis_program: 'asistensi_mengajar',
        nama: namaClean,
        tahun_semester: semesterClean,
        tanggal_mulai: form.tanggal_mulai,
        tanggal_selesai: form.tanggal_selesai,
        tanggal_buka_daftar: form.tanggal_buka_daftar || undefined,
        tanggal_tutup_daftar: form.tanggal_tutup_daftar || undefined,
      });
      setAddOpen(false);
      setPage(1);
      await fetchPeriodeAM();
      setNotice({
        type: 'success',
        message: 'Periode Asistensi Mengajar berhasil ditambahkan.',
      });
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Gagal menambahkan periode Asistensi Mengajar.';
      setFormError(msg);
      setNotice({ type: 'error', message: msg });
    } finally {
      setSaving(false);
    }
  }

  function handleDetail(id: number) {
    navigate(`/admin/am/periode-asistensi-mengajar/${id}`);
  }

  function handleDelete() {
    setNotice({
      type: 'error',
      message:
        'Penghapusan periode tidak tersedia di server; gunakan aktivasi atau penyelesaian periode.',
    });
  }

  function handleRefresh() {
    setRefreshing(true);
    setSearch('');
    setPage(1);
    void fetchPeriodeAM();
  }

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Periode Asistensi Mengajar
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola periode pelaksanaan kegiatan Asistensi Mengajar.
          </p>
        </div>

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Periode Asistensi Mengajar
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan kelola data periode pelaksanaan Asistensi Mengajar.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            <div className="flex h-9 w-full max-w-130 min-w-0 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari tahun, tahap aktivitas, status, atau prasyarat..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="ml-auto flex shrink-0 items-center justify-end gap-2">
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-3.5 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
              >
                <Plus size={15} />
                Tambah Periode
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                title="Refresh data"
                aria-label="Refresh data"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={15}
                  className={refreshing ? 'animate-spin' : ''}
                />
              </button>
            </div>
          </div>
        </div>

        {/* CARD TABEL */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-262.5 border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-13.75 px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO
                  </th>
                  <th className="w-21.25 px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    TAHUN
                  </th>
                  <th className="px-3 py-3 text-left text-[9px] font-bold tracking-wide text-[#52627A]">
                    TAHAP AKTIVITAS
                  </th>
                  <th className="w-26.25 px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    STATUS
                  </th>
                  <th className="w-47.5 px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    RENTANG PENDAFTARAN
                  </th>
                  <th className="w-52.5 px-3 py-3 text-left text-[9px] font-bold tracking-wide text-[#52627A]">
                    PRASYARAT
                  </th>
                  <th className="w-27.5 px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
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
                        {(currentPage - 1) * pageSize + index + 1}
                      </td>

                      <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                        {item.tahun}
                      </td>

                      <td className="px-3 py-4">
                        <p className="text-[10px] font-semibold leading-5 text-[#354760]">
                          {item.tahap}
                        </p>
                        <p className="mt-1 text-[9px] leading-4 text-[#91A0B5]">
                          {item.deskripsi}
                        </p>
                      </td>

                      <td className="px-3 py-4 text-center">
                        <span
                          className={`inline-flex rounded-sm px-2 py-1 text-[9px] font-semibold ${
                            item.status === 'Aktif'
                              ? 'bg-[#E5F7EC] text-[#269653]'
                              : 'bg-[#FDEAEA] text-[#D94A4A]'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                        {item.rentangPendaftaran}
                      </td>

                      <td className="px-3 py-4">
                        {item.prasyarat.length ? (
                          <ul className="list-disc space-y-1 pl-4 text-[10px] leading-4 text-[#465670]">
                            {item.prasyarat.map((syarat) => (
                              <li key={syarat}>{syarat}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-[10px] text-[#91A0B5]">-</span>
                        )}
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDetail(item.id)}
                            title="Lihat detail"
                            aria-label="Lihat detail"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={handleDelete}
                            title="Hapus periode"
                            aria-label="Hapus periode"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F5BABA] bg-white text-[#E05252] transition hover:bg-[#FFF1F1]"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-12 text-center text-[11px] text-[#91A0B5]"
                    >
                      Data periode tidak ditemukan.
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
              {filteredData.length ? (currentPage - 1) * pageSize + 1 : 0}
              {' - '}
              {Math.min(currentPage * pageSize, filteredData.length)} dari{' '}
              {filteredData.length} data
            </p>

            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={currentPage === 1}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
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
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={currentPage === totalPages}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL TAMBAH PERIODE */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeAddModal();
          }}
        >
          <div className="w-full max-w-lg rounded-xl border border-[#B8CCFF] bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E8EEF7] pb-3">
              <div>
                <h3 className="text-[14px] font-bold text-[#172943]">
                  Tambah Periode Asistensi Mengajar
                </h3>
                <p className="mt-0.5 text-[11px] text-[#71819B]">
                  Lengkapi informasi periode pelaksanaan dan pendaftaran.
                </p>
              </div>
              <button
                type="button"
                onClick={closeAddModal}
                disabled={saving}
                aria-label="Tutup modal"
                className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleCreatePeriode(e)}
              className="space-y-3"
            >
              <div>
                <label className="text-[11px] font-semibold text-[#354760]">
                  Nama Periode / Tahap Aktivitas
                </label>
                <input
                  type="text"
                  required
                  value={form.nama}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, nama: e.target.value }))
                  }
                  placeholder="Contoh: Gelombang 1 / Tahap 1"
                  className="mt-1 h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-semibold text-[#354760]">
                    Tahun Semester
                  </label>
                  <input
                    type="text"
                    required
                    value={form.tahun_semester}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        tahun_semester: e.target.value,
                      }))
                    }
                    placeholder="Contoh: 2026/2027 Ganjil"
                    className="mt-1 h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#354760]">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        status: e.target.value as 'aktif' | 'tidak_aktif',
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  >
                    <option value="aktif">Aktif</option>
                    <option value="tidak_aktif">Tidak Aktif</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-semibold text-[#354760]">
                    Tanggal Mulai
                  </label>
                  <input
                    type="date"
                    required
                    value={form.tanggal_mulai}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        tanggal_mulai: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#354760]">
                    Tanggal Selesai
                  </label>
                  <input
                    type="date"
                    required
                    value={form.tanggal_selesai}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        tanggal_selesai: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-semibold text-[#354760]">
                    Buka Pendaftaran (Opsional)
                  </label>
                  <input
                    type="date"
                    value={form.tanggal_buka_daftar}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        tanggal_buka_daftar: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#354760]">
                    Tutup Pendaftaran (Opsional)
                  </label>
                  <input
                    type="date"
                    value={form.tanggal_tutup_daftar}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        tanggal_tutup_daftar: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700"
                >
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeAddModal}
                  disabled={saving}
                  className="h-9 rounded-md border border-[#B8CCFF] bg-white px-4 text-[11px] font-medium text-[#52627A] transition hover:bg-[#EEF4FF] disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4] disabled:opacity-50"
                >
                  <Check size={14} />
                  {saving ? 'Menyimpan...' : 'Simpan Periode'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NOTIFIKASI */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-5 top-5 z-100 flex w-81.5 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)] ${
            notice.type === 'error' ? 'border-rose-200' : 'border-emerald-200'
          }`}
        >
          <span
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
              notice.type === 'error'
                ? 'bg-rose-50 text-rose-600'
                : 'bg-emerald-50 text-emerald-600'
            }`}
          >
            {notice.type === 'error' ? <X size={19} /> : <Check size={19} />}
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold text-[#172943]">
              {notice.type === 'error' ? 'Gagal' : 'Berhasil'}
            </p>
            <p className="mt-1 text-[11px] leading-4 text-[#71819B]">
              {notice.message}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Tutup notifikasi"
            className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
