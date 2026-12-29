import {
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  MapPin,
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
  useRef,
  useState,
  type FormEvent,
} from 'react';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';
import { ApiError, tempatService } from '../../../../services';

type JenisTempat = 'Internal' | 'Eksternal';

type TempatMagangItem = {
  id: number;
  nama: string;
  unit: string;
  program: string;
  kontak: string;
  wilayah: string;
  alamatTempat: string;
  lokasi: string;
  jenis: JenisTempat;
};

const TEMPAT_ADMIN_ONLY_REASON =
  'Mode lihat saja untuk perubahan/penghapusan: mengubah atau menghapus tempat magang di server dibatasi untuk peran admin.';

const emptyForm: Omit<TempatMagangItem, 'id'> = {
  nama: '',
  unit: '',
  program: '',
  kontak: '',
  wilayah: '',
  alamatTempat: '',
  lokasi: '',
  jenis: 'Eksternal',
};

function extractOptionalProgram(raw: unknown): string {
  if (!raw || typeof raw !== 'object') return '-';
  const rec = raw as Record<string, unknown>;
  const candidate =
    rec.program_studi ??
    rec.programStudi ??
    rec.prodi ??
    rec.nama_prodi ??
    null;
  return typeof candidate === 'string' && candidate.trim()
    ? candidate.trim()
    : '-';
}

export default function TempatPIC() {
  const [data, setData] = useState<TempatMagangItem[]>([]);
  const [pendingDeleteAction, setPendingDeleteAction] = useState<
    (() => void | Promise<void>) | null
  >(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [expandedLocations, setExpandedLocations] = useState<number[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [notice, setNotice] = useState('');

  const mountedRef = useRef(true);
  const pageSize = 10;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchTempat = useCallback(async (isCancelled?: () => boolean) => {
    const res = await tempatService.list({
      jenis_program: 'magang',
      limit: 100,
    });
    if (isCancelled?.() || !mountedRef.current) return;

    const rows = Array.isArray(res?.data) ? res.data : [];
    setData(
      rows.map((t) => ({
        id: t.id,
        nama: t.nama,
        unit: t.bidang || '-',
        program: extractOptionalProgram(t),
        kontak: t.kontak || '-',
        wilayah: t.kota || '-',
        alamatTempat: t.alamat || '-',
        lokasi: [t.alamat, t.kota].filter(Boolean).join(', ') || '-',
        jenis: t.nama.toLowerCase().includes('undiksha')
          ? 'Internal'
          : 'Eksternal',
      })),
    );
  }, []);

  const reloadTempat = useCallback(
    async (notifyOnDone = false) => {
      try {
        await fetchTempat();
        if (notifyOnDone && mountedRef.current) {
          setNotice(
            'Sinkronisasi berhasil. Data tempat magang dimuat dari server.',
          );
        }
      } catch (err) {
        if (!mountedRef.current) return;
        setNotice(
          err instanceof ApiError
            ? err.message
            : 'Gagal memuat data tempat magang.',
        );
      }
    },
    [fetchTempat],
  );

  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        await fetchTempat(() => cancelled);
      } catch (err) {
        if (cancelled || !mountedRef.current) return;
        setNotice(
          err instanceof ApiError
            ? err.message
            : 'Gagal memuat data tempat magang.',
        );
      }
    }

    void run();

    return () => {
      cancelled = true;
    };
  }, [fetchTempat]);

  useEffect(() => {
    if (!notice) return;

    const timeoutId = window.setTimeout(() => {
      setNotice('');
    }, 3500);

    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) => {
      const matchesSearch =
        !keyword ||
        `${item.nama} ${item.unit} ${item.program} ${item.kontak} ${item.lokasi}`
          .toLowerCase()
          .includes(keyword);

      return matchesSearch;
    });
  }, [data, search]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleData = filteredData.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  function openAdd() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setFormOpen(true);
  }

  function openEdit(item: TempatMagangItem) {
    setEditingId(item.id);
    setForm({
      nama: item.nama,
      unit: item.unit === '-' ? '' : item.unit,
      program: item.program === '-' ? '' : item.program,
      kontak: item.kontak === '-' ? '' : item.kontak,
      wilayah: item.wilayah === '-' ? '' : item.wilayah,
      alamatTempat: item.alamatTempat === '-' ? '' : item.alamatTempat,
      lokasi: item.lokasi === '-' ? '' : item.lokasi,
      jenis: item.jenis,
    });
    setFormOpen(true);
  }

  async function saveData(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (editingId !== null) {
      setNotice(TEMPAT_ADMIN_ONLY_REASON);
      return;
    }

    try {
      const alamat = form.alamatTempat.trim() || form.lokasi.trim() || '-';
      const kota = form.wilayah.trim() || undefined;
      const bidang = form.unit.trim() || undefined;
      const kontak = form.kontak.trim() || undefined;

      await tempatService.create({
        nama: form.nama.trim(),
        jenis_program: 'magang',
        alamat,
        kota,
        bidang,
        kontak,
        kuota: 0,
      });
      setPage(1);
      setNotice('Tempat magang berhasil ditambahkan.');

      await reloadTempat(false);
      setFormOpen(false);
    } catch (err) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : 'Gagal menyimpan data tempat magang.',
      );
    }
  }

  function deleteData(id: number) {
    setPendingDeleteAction(() => () => executeDeleteData(id));
  }

  async function executeDeleteData(id: number) {
    try {
      await tempatService.admin.delete(id);
      await reloadTempat(false);
      setExpandedLocations((current) =>
        current.filter((itemId) => itemId !== id),
      );
      setPage(1);
      setNotice('Data tempat magang berhasil dihapus.');
    } catch (err) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : 'Gagal menghapus tempat magang.',
      );
    }
  }

  function toggleLocation(id: number) {
    setExpandedLocations((current) =>
      current.includes(id)
        ? current.filter((itemId) => itemId !== id)
        : [...current, id],
    );
  }

  function syncData() {
    setSearch('');
    setPage(1);
    void reloadTempat(true);
  }

  const inputClass =
    'mt-1.5 h-10 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]';

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <div className="w-full">
        <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
          <div className="w-full">
            <div className="mb-5">
              <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
                Tempat Magang
              </h1>
              <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
                Kelola tempat pelaksanaan program Magang yang tersedia bagi
                mahasiswa.
              </p>
            </div>

            <div className="mb-6 flex items-start gap-3 rounded-[10px] border border-[#B8CCFF] bg-[#EEF4FF] p-4">
              <Info size={17} className="mt-0.5 shrink-0 text-[#3569F6]" />
              <div>
                <p className="text-[10px] font-bold tracking-wide text-[#3569F6]">
                  INFORMASI
                </p>
                <p className="mt-1 text-[11px] leading-5 text-[#354660]">
                  Tambahkan tempat Magang jika instansi belum tersedia. Lengkapi
                  alamat dan informasi kontak agar data tempat Magang lebih
                  mudah digunakan.
                </p>
              </div>
            </div>

            <div className="mb-6 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_3px_7px_rgba(31,52,80,0.08)]">
              <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-[13px] font-bold text-[#172943]">
                    Tempat Magang
                  </h2>
                  <p className="mt-1 text-[10px] text-[#8291A8]">
                    Daftar perusahaan dan instansi yang tersedia sebagai tempat
                    pelaksanaan Magang.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex h-9 min-w-0 max-w-130 flex-1 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
                  <Search size={15} className="shrink-0 text-[#8EA3C0]" />
                  <input
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPage(1);
                    }}
                    placeholder="Cari nama tempat, unit/divisi, atau lokasi..."
                    className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
                  />
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={openAdd}
                    className="inline-flex h-9 min-w-35 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]"
                  >
                    <Plus size={14} />
                    Tambah Tempat Magang
                  </button>

                  <button
                    type="button"
                    onClick={syncData}
                    title="Sinkronisasi data"
                    aria-label="Sinkronisasi data"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] text-[#8295B0] transition hover:bg-blue-50 hover:text-[#3569F6]"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              </div>
            </div>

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
                    {notice.toLowerCase().includes('sinkronisasi')
                      ? 'Sinkronisasi berhasil'
                      : notice.toLowerCase().includes('dihapus')
                        ? 'Data berhasil dihapus'
                        : notice.toLowerCase().includes('diperbarui')
                          ? 'Perubahan berhasil disimpan'
                          : 'Berhasil'}
                  </p>
                  <p className="mt-1 text-[11px] leading-4 text-[#71819B]">
                    {notice}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setNotice('')}
                  aria-label="Tutup notifikasi"
                  className="shrink-0 rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.04)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-250 table-fixed border-collapse">
                  <thead>
                    <tr className="border-b border-[#E8EEF7] bg-[#EEF4FF]">
                      <th className="w-[5%] px-3 py-3 text-left text-[9px] font-bold tracking-wide text-[#52627A]">
                        NO.
                      </th>
                      <th className="w-[15%] px-3 py-3 text-left text-[9px] font-bold tracking-wide text-[#52627A]">
                        NAMA TEMPAT
                      </th>
                      <th className="w-[14%] px-3 py-3 text-left text-[9px] font-bold tracking-wide text-[#52627A]">
                        UNIT / DIVISI
                      </th>
                      <th className="w-[14%] px-3 py-3 text-left text-[9px] font-bold tracking-wide text-[#52627A]">
                        PROGRAM STUDI
                      </th>
                      <th className="w-[10%] px-3 py-3 text-left text-[9px] font-bold tracking-wide text-[#52627A]">
                        KONTAK
                      </th>
                      <th className="w-[20%] px-3 py-3 text-left text-[9px] font-bold tracking-wide text-[#52627A]">
                        LOKASI
                      </th>
                      <th className="w-[10%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                        JENIS
                      </th>
                      <th className="w-[12%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                        AKSI
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {visibleData.map((item, index) => {
                      const expanded = expandedLocations.includes(item.id);
                      const shortLocation =
                        item.lokasi.length > 35
                          ? `${item.lokasi.slice(0, 35).trim()}...`
                          : item.lokasi;

                      return (
                        <tr
                          key={item.id}
                          className="border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#FCFDFF]"
                        >
                          <td className="px-3 py-4 text-left text-[10px] text-[#465670]">
                            {(safePage - 1) * pageSize + index + 1}
                          </td>
                          <td className="px-3 py-4 text-left text-[10px] font-semibold leading-4 text-[#273750]">
                            {item.nama}
                          </td>
                          <td className="px-3 py-4 text-left text-[10px] leading-4 text-[#465670]">
                            {item.unit}
                          </td>
                          <td className="px-3 py-4 text-left text-[10px] text-[#465670]">
                            {item.program}
                          </td>
                          <td className="px-3 py-4 text-left text-[10px] text-[#465670]">
                            {item.kontak}
                          </td>
                          <td className="px-3 py-4 text-left">
                            <div className="flex items-start gap-1.5">
                              <MapPin
                                size={12}
                                className="mt-0.5 shrink-0 text-[#8295B0]"
                              />
                              <div className="min-w-0">
                                <p className="break-words text-[10px] leading-4 text-[#465670]">
                                  {expanded ? item.lokasi : shortLocation}
                                </p>
                                {item.lokasi.length > 35 && (
                                  <button
                                    type="button"
                                    onClick={() => toggleLocation(item.id)}
                                    className="mt-1 text-[9px] font-medium text-[#3569F6] hover:underline"
                                  >
                                    {expanded
                                      ? 'Sembunyikan'
                                      : 'Lihat selengkapnya'}
                                  </button>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-4 text-center">
                            <span
                              className={`inline-flex rounded-full px-2 py-1 text-[9px] font-medium ${
                                item.jenis === 'Internal'
                                  ? 'bg-emerald-50 text-emerald-600'
                                  : 'bg-blue-50 text-blue-600'
                              }`}
                            >
                              {item.jenis}
                            </span>
                          </td>
                          <td className="px-3 py-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEdit(item)}
                                title="Edit tempat magang (pratinjau)"
                                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] text-[#3569F6] hover:bg-blue-50"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                disabled
                                aria-disabled="true"
                                onClick={() => deleteData(item.id)}
                                title={TEMPAT_ADMIN_ONLY_REASON}
                                className="flex h-7 w-7 cursor-not-allowed items-center justify-center rounded-md border border-red-200 text-red-500 opacity-40"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {visibleData.length === 0 && (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-4 py-12 text-center text-[12px] text-[#8A99B0]"
                        >
                          Tidak ada tempat magang yang sesuai dengan pencarian.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[10px] text-[#8291A8]">
                  Menampilkan{' '}
                  {filteredData.length === 0
                    ? 0
                    : (safePage - 1) * pageSize + 1}
                  –{Math.min(safePage * pageSize, filteredData.length)} dari{' '}
                  {filteredData.length} tempat Magang
                </p>

                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                    aria-label="Halaman sebelumnya"
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={14} />
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1,
                  ).map((number) => (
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
                  ))}

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() =>
                      setPage((current) => Math.min(totalPages, current + 1))
                    }
                    aria-label="Halaman berikutnya"
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {formOpen && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 sm:p-5"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                  setFormOpen(false);
                }
              }}
            >
              <div className="max-h-[90vh] w-full max-w-140 overflow-y-auto rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
                <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#E8EEF7] bg-white px-5 py-4">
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
                          ? 'Edit Tempat Magang'
                          : 'Tambah Tempat Magang'}
                      </h2>
                    </div>
                    <p className="mt-1 text-[10px] text-[#8291A8]">
                      {editingId !== null
                        ? 'Perbarui informasi tempat pelaksanaan Magang.'
                        : 'Lengkapi informasi tempat pelaksanaan Magang.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    aria-label="Tutup formulir"
                    className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100"
                  >
                    <X size={17} />
                  </button>
                </div>

                <form onSubmit={saveData} className="space-y-4 px-5 py-4">
                  <section>
                    <div className="mb-3 flex items-center gap-2 border-b border-[#E8EEF7] pb-2">
                      <Info size={13} className="text-[#3569F6]" />
                      <h3 className="text-[10px] font-bold tracking-wide text-[#34445E]">
                        INFORMASI TEMPAT
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-y-3">
                      <label className="block text-[10px] font-semibold text-[#43536B]">
                        Nama Tempat <span className="text-red-500">*</span>
                        <input
                          required
                          value={form.nama}
                          onChange={(event) =>
                            setForm({ ...form, nama: event.target.value })
                          }
                          className={inputClass}
                          placeholder="Masukkan nama tempat"
                        />
                      </label>

                      <label className="block text-[10px] font-semibold text-[#43536B]">
                        Unit / Divisi <span className="text-red-500">*</span>
                        <input
                          required
                          value={form.unit}
                          onChange={(event) =>
                            setForm({ ...form, unit: event.target.value })
                          }
                          className={inputClass}
                          placeholder="Masukkan unit atau divisi"
                        />
                      </label>

                      <label className="block text-[10px] font-semibold text-[#43536B]">
                        Kecamatan / Kabupaten / Provinsi{' '}
                        <span className="text-red-500">*</span>
                        <input
                          required
                          value={form.wilayah}
                          onChange={(event) =>
                            setForm({ ...form, wilayah: event.target.value })
                          }
                          className={inputClass}
                          placeholder="Contoh: Denpasar Timur, Denpasar, Bali"
                        />
                      </label>

                      <label className="block text-[10px] font-semibold text-[#43536B]">
                        Alamat Tempat <span className="text-red-500">*</span>
                        <input
                          required
                          value={form.alamatTempat}
                          onChange={(event) =>
                            setForm({
                              ...form,
                              alamatTempat: event.target.value,
                            })
                          }
                          className={inputClass}
                          placeholder="Nama jalan dan nomor"
                        />
                      </label>

                      <label className="block text-[10px] font-semibold text-[#43536B]">
                        Program Studi <span className="text-red-500">*</span>
                        <select
                          required
                          value={form.program}
                          onChange={(event) =>
                            setForm({ ...form, program: event.target.value })
                          }
                          className={inputClass}
                        >
                          <option value="">Pilih program studi</option>
                          <option>Sistem Informasi (S1)</option>
                          <option>Ilmu Komputer (S1)</option>
                          <option>Manajemen Informatika (D3)</option>
                          <option>Ilmu Hukum (S1)</option>
                          <option>Pendidikan Teknik Informatika (S1)</option>
                        </select>
                      </label>

                      <label className="block text-[10px] font-semibold text-[#43536B]">
                        Kontak <span className="text-red-500">*</span>
                        <input
                          required
                          value={form.kontak}
                          onChange={(event) =>
                            setForm({ ...form, kontak: event.target.value })
                          }
                          className={inputClass}
                          placeholder="Nomor telepon yang bisa dihubungi"
                        />
                      </label>

                      <label className="block text-[10px] font-semibold text-[#43536B]">
                        Jenis Tempat <span className="text-red-500">*</span>
                        <select
                          required
                          value={form.jenis}
                          onChange={(event) =>
                            setForm({
                              ...form,
                              jenis: event.target.value as JenisTempat,
                            })
                          }
                          className={inputClass}
                        >
                          <option value="Eksternal">Eksternal</option>
                          <option value="Internal">Internal</option>
                        </select>
                      </label>
                    </div>
                  </section>

                  <section>
                    <div className="mb-3 flex items-center gap-2 border-b border-[#E8EEF7] pb-2">
                      <MapPin size={13} className="text-[#3569F6]" />
                      <h3 className="text-[10px] font-bold tracking-wide text-[#34445E]">
                        LOKASI TEMPAT MAGANG
                      </h3>
                    </div>

                    <label className="mb-3 block text-[10px] font-semibold text-[#43536B]">
                      Lokasi <span className="text-red-500">*</span>
                      <input
                        required
                        value={form.lokasi}
                        onChange={(event) =>
                          setForm({ ...form, lokasi: event.target.value })
                        }
                        className={inputClass}
                        placeholder="Masukkan alamat lengkap lokasi"
                      />
                    </label>
                  </section>

                  <div className="sticky bottom-0 space-y-2.5 border-t border-[#E8EEF7] bg-white pt-3">
                    {editingId !== null && (
                      <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] leading-4 text-amber-800">
                        {TEMPAT_ADMIN_ONLY_REASON}
                      </div>
                    )}

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setFormOpen(false)}
                        className="h-9 shrink-0 whitespace-nowrap rounded-md border border-[#DCE5F1] px-4 text-[11px] font-semibold text-[#52627A] hover:bg-slate-50"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={editingId !== null}
                        aria-disabled={editingId !== null}
                        title={
                          editingId !== null
                            ? TEMPAT_ADMIN_ONLY_REASON
                            : undefined
                        }
                        className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white hover:bg-[#2857E4] ${
                          editingId !== null
                            ? 'cursor-not-allowed opacity-50'
                            : ''
                        }`}
                      >
                        <Check size={14} strokeWidth={2.5} />
                        {editingId !== null
                          ? 'Simpan Perubahan'
                          : 'Simpan Data'}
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
      </div>
    </div>
  );
}
