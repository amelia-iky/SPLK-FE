import {
  CalendarClock,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Globe,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  School as SchoolIcon,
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
  type ReactNode,
  type RefObject,
} from 'react';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';
import { ApiError, tempatService } from '../../../../services';

type SekolahItem = {
  id: number;
  npsn: string;
  namaSekolah: string;
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
  noTelp: string;
  alamat: string;
  email: string;
  website: string;
  diperbarui: string;
};

type SekolahForm = Omit<SekolahItem, 'id' | 'diperbarui'>;

type Wilayah = { id: string; name: string };
const DUMMY_PROVINCES: Wilayah[] = [
  { id: '51', name: 'Bali' },
  { id: '35', name: 'Jawa Timur' },
  { id: '33', name: 'Jawa Tengah' },
  { id: '32', name: 'Jawa Barat' },
  { id: '31', name: 'DKI Jakarta' },
];
const DUMMY_REGENCIES: Record<string, Wilayah[]> = {
  '51': [
    { id: '5108', name: 'Buleleng' },
    { id: '5171', name: 'Denpasar' },
    { id: '5103', name: 'Badung' },
    { id: '5104', name: 'Gianyar' },
    { id: '5105', name: 'Klungkung' },
    { id: '5106', name: 'Bangli' },
    { id: '5102', name: 'Tabanan' },
    { id: '5101', name: 'Jembrana' },
    { id: '5107', name: 'Karangasem' },
  ],
  '35': [
    { id: '3578', name: 'Surabaya' },
    { id: '3573', name: 'Malang' },
    { id: '3510', name: 'Banyuwangi' },
  ],
  '33': [
    { id: '3374', name: 'Semarang' },
    { id: '3372', name: 'Surakarta' },
  ],
  '32': [
    { id: '3273', name: 'Bandung' },
    { id: '3271', name: 'Bogor' },
  ],
  '31': [
    { id: '3171', name: 'Jakarta Selatan' },
    { id: '3174', name: 'Jakarta Pusat' },
  ],
};
const DUMMY_DISTRICTS: Record<string, Wilayah[]> = {
  '5108': [
    { id: '5108060', name: 'Buleleng' },
    { id: '5108050', name: 'Sukasada' },
    { id: '5108040', name: 'Banjar' },
    { id: '5108030', name: 'Seririt' },
    { id: '5108070', name: 'Sawan' },
    { id: '5108080', name: 'Kubutambahan' },
  ],
  '5171': [
    { id: '5171010', name: 'Denpasar Selatan' },
    { id: '5171020', name: 'Denpasar Timur' },
    { id: '5171030', name: 'Denpasar Barat' },
    { id: '5171040', name: 'Denpasar Utara' },
  ],
  '5103': [
    { id: '5103010', name: 'Kuta Selatan' },
    { id: '5103020', name: 'Kuta' },
    { id: '5103030', name: 'Kuta Utara' },
    { id: '5103040', name: 'Mengwi' },
  ],
  '5105': [
    { id: '5105020', name: 'Banjarangkan' },
    { id: '5105030', name: 'Klungkung' },
  ],
};
const namaWilayah = (name: string) =>
  name
    .replace(/^(KABUPATEN|KOTA)\s+/i, '')
    .toLowerCase()
    .replace(/\b\w/g, (huruf) => huruf.toUpperCase());
const rapikanWilayah = (items: Wilayah[]) =>
  items.map((item) => ({
    ...item,
    name: namaWilayah(item.name),
  }));

const emptyForm: SekolahForm = {
  npsn: '',
  namaSekolah: '',
  provinsi: '',
  kabupaten: '',
  kecamatan: '',
  noTelp: '',
  alamat: '',
  email: '',
  website: '',
};

const inputClass =
  'mt-1.5 h-10 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[11px] text-[#354760] outline-none transition focus:border-[#3569F6]';

export default function Sekolah() {
  const [data, setData] = useState<SekolahItem[]>([]);
  const [pendingDeleteAction, setPendingDeleteAction] = useState<
    (() => void | Promise<void>) | null
  >(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');
  const [syncing, setSyncing] = useState(false);

  const loadData = useCallback(async (notifyOnDone = false) => {
    try {
      const res = await tempatService.list({
        jenis_program: 'asistensi_mengajar',
        limit: 100,
      });
      setData(
        res.data.map((t) => ({
          id: t.id,
          npsn: String(t.id),
          namaSekolah: t.nama,
          provinsi: 'Bali',
          kabupaten: t.kota || '-',
          kecamatan: '-',
          noTelp: t.kontak || '-',
          alamat: t.alamat || '-',
          email: '-',
          website: '-',
          diperbarui: new Date().toLocaleString('sv-SE').replace('T', ' '),
        })),
      );
      if (notifyOnDone) {
        setNotice('Data sekolah berhasil disinkronkan dari server.');
      }
    } catch (err) {
      setNotice(
        err instanceof ApiError ? err.message : 'Gagal memuat data sekolah.',
      );
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return loadData(false);
    });
    return () => {
      active = false;
    };
  }, [loadData]);

  const [modalOpen, setModalOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedData, setSelectedData] = useState<SekolahItem | null>(null);

  const [form, setForm] = useState<SekolahForm>({ ...emptyForm });
  const [error, setError] = useState('');
  const [wilayahError, setWilayahError] = useState('');
  const [highlightField, setHighlightField] = useState<
    'provinsi' | 'kabupaten' | null
  >(null);
  const provinsiRef = useRef<HTMLInputElement>(null);
  const kabupatenRef = useRef<HTMLInputElement>(null);

  const provinsiList = useMemo(() => rapikanWilayah(DUMMY_PROVINCES), []);

  const kabupatenList = useMemo(() => {
    if (!modalOpen || !form.provinsi) return [];
    const provinsi = provinsiList.find(
      (p) => p.name.toLowerCase() === form.provinsi.toLowerCase(),
    );
    if (!provinsi) return [];
    return rapikanWilayah(DUMMY_REGENCIES[provinsi.id] ?? []);
  }, [form.provinsi, provinsiList, modalOpen]);

  const kecamatanList = useMemo(() => {
    if (!modalOpen || !form.kabupaten) return [];
    const kabupaten = kabupatenList.find(
      (p) => p.name.toLowerCase() === form.kabupaten.toLowerCase(),
    );
    if (!kabupaten) return [];
    const list = DUMMY_DISTRICTS[kabupaten.id] ?? [
      { id: `${kabupaten.id}01`, name: `Kecamatan ${kabupaten.name} Kota` },
      { id: `${kabupaten.id}02`, name: `Kecamatan ${kabupaten.name} Barat` },
      { id: `${kabupaten.id}03`, name: `Kecamatan ${kabupaten.name} Timur` },
    ];
    return rapikanWilayah(list);
  }, [form.kabupaten, kabupatenList, modalOpen]);

  const pageSize = 10;

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => {
      setNotice('');
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) =>
      [
        item.npsn,
        item.namaSekolah,
        item.provinsi,
        item.kabupaten,
        item.kecamatan,
      ]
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

  function requireParent(field: 'kabupaten' | 'kecamatan') {
    if (!form.provinsi) {
      setHighlightField('provinsi');
      provinsiRef.current?.focus();
      return;
    }
    if (field === 'kecamatan' && !form.kabupaten) {
      setHighlightField('kabupaten');
      kabupatenRef.current?.focus();
    }
  }

  function openAdd() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError('');
    setWilayahError('');
    setHighlightField(null);
    setModalOpen(true);
  }

  function openEdit(item: SekolahItem) {
    setEditingId(item.id);
    setForm({
      npsn: item.npsn,
      namaSekolah: item.namaSekolah,
      provinsi: item.provinsi,
      kabupaten: item.kabupaten,
      kecamatan: item.kecamatan,
      noTelp: item.noTelp,
      alamat: item.alamat,
      email: item.email,
      website: item.website,
    });
    setError('');
    setWilayahError('');
    setHighlightField(null);
    setModalOpen(true);
  }

  function openDetail(item: SekolahItem) {
    setSelectedData(item);
    setDetailOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setError('');
  }

  function closeDetail() {
    setDetailOpen(false);
    setSelectedData(null);
  }

  function updateField<K extends keyof SekolahForm>(
    field: K,
    value: SekolahForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function saveData(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const npsn = form.npsn.trim();
    const namaSekolah = form.namaSekolah.trim();

    if (
      !npsn ||
      !namaSekolah ||
      !form.provinsi ||
      !form.kabupaten ||
      !form.kecamatan
    ) {
      setError(
        'NPSN, nama sekolah, provinsi, kabupaten, dan kecamatan wajib diisi.',
      );
      return;
    }

    try {
      if (editingId !== null) {
        await tempatService.admin.update(editingId, {
          nama: namaSekolah,
          jenis_program: 'asistensi_mengajar',
          alamat: form.alamat.trim() || '-',
          kota: form.kabupaten.trim() || undefined,
          kontak: form.noTelp.trim() || undefined,
          kuota: 0,
        });
        setPage(1);
        setNotice('Data sekolah berhasil diperbarui.');
      } else {
        await tempatService.admin.create({
          nama: namaSekolah,
          jenis_program: 'asistensi_mengajar',
          alamat: form.alamat.trim() || '-',
          kota: form.kabupaten.trim() || undefined,
          kontak: form.noTelp.trim() || undefined,
          kuota: 0,
        });
        setPage(1);
        setNotice('Data sekolah berhasil ditambahkan.');
      }
      await loadData(false);
      closeModal();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Gagal menyimpan data sekolah.',
      );
    }
  }

  async function deleteData(id: number) {
    setPendingDeleteAction(() => () => executeDeleteData(id));
    return;
  }

  async function executeDeleteData(id: number) {
    try {
      await tempatService.admin.delete(id);
      await loadData(false);
      setPage(1);
      setNotice('Data sekolah berhasil dihapus.');
    } catch (err) {
      setNotice(
        err instanceof ApiError ? err.message : 'Gagal menghapus data sekolah.',
      );
    }
  }

  function handleRefresh() {
    if (syncing) return;

    setSyncing(true);
    setSearch('');
    setPage(1);
    void loadData(true);
  }

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Data Sekolah
          </h1>

          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola dan lihat data sekolah yang terdaftar pada sistem.
          </p>
        </div>

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Sekolah
            </h2>

            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan kelola data sekolah berdasarkan NPSN, nama sekolah,
              provinsi, kabupaten, atau kecamatan.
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
                placeholder="Cari NPSN, nama sekolah, provinsi, kabupaten, kecamatan..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="ml-auto flex shrink-0 items-center justify-end gap-2">
              <button
                type="button"
                onClick={openAdd}
                className="items-center bg-[#3569F6] text-white transition hover:bg-[#2857E4] inline-flex h-9 min-w-35 justify-center gap-1.5 whitespace-nowrap rounded-md px-4 text-[11px] font-semibold"
              >
                <Plus size={15} />
                Tambah Data
              </button>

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
            <table className="w-full min-w-262.5 border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[5%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO.
                  </th>

                  <th className="w-[12%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    NPSN
                  </th>

                  <th className="w-[23%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    NAMA SEKOLAH
                  </th>

                  <th className="w-[13%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    PROVINSI
                  </th>

                  <th className="w-[15%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    KABUPATEN
                  </th>

                  <th className="w-[15%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    KECAMATAN
                  </th>

                  <th className="w-[17%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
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

                      <td className="px-3 py-4 text-[10px] font-semibold text-[#465670]">
                        {item.npsn}
                      </td>

                      <td className="px-3 py-4 text-[10px] font-semibold leading-4 text-[#273750]">
                        {item.namaSekolah}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {item.provinsi}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {item.kabupaten}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {item.kecamatan}
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetail(item)}
                            title="Lihat sekolah"
                            aria-label="Lihat sekolah"
                            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            title="Edit sekolah"
                            aria-label="Edit sekolah"
                            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteData(item.id)}
                            title="Hapus sekolah"
                            aria-label="Hapus sekolah"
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
                      colSpan={7}
                      className="px-4 py-12 text-center text-[11px] text-[#91A0B5]"
                    >
                      Tidak ada data sekolah yang sesuai dengan pencarian.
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
              sekolah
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
                      ? 'Edit Data Sekolah'
                      : 'Tambah Data Sekolah'}
                  </h2>
                </div>

                <p className="mt-1 text-[10px] text-[#8291A8]">
                  {editingId !== null
                    ? 'Perbarui informasi sekolah.'
                    : 'Lengkapi informasi sekolah.'}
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

            <form onSubmit={saveData} className="space-y-4 px-5 py-5">
              {/* NPSN */}
              <div>
                <label
                  htmlFor="sekolah-npsn"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  NPSN <span className="text-red-500">*</span>
                </label>

                <input
                  id="sekolah-npsn"
                  type="text"
                  required
                  value={form.npsn}
                  onChange={(event) => updateField('npsn', event.target.value)}
                  placeholder="Masukkan NPSN sekolah"
                  className={inputClass}
                />
              </div>

              {/* NAMA SEKOLAH */}
              <div>
                <label
                  htmlFor="sekolah-nama"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Nama Sekolah <span className="text-red-500">*</span>
                </label>

                <input
                  id="sekolah-nama"
                  type="text"
                  required
                  value={form.namaSekolah}
                  onChange={(event) =>
                    updateField('namaSekolah', event.target.value)
                  }
                  placeholder="Masukkan nama sekolah"
                  className={inputClass}
                />
              </div>

              <div className="border-t border-[#E8EEF7] pt-4">
                <h3 className="text-[11px] font-bold text-[#273750]">
                  Wilayah Sekolah
                </h3>
                <p className="mt-1 text-[10px] text-[#8291A8]">
                  Pilih provinsi terlebih dahulu, kemudian kabupaten dan
                  kecamatan.
                </p>
              </div>

              {/* Dropdown wilayah: sama untuk tambah dan edit */}
              <WilayahCombobox
                label="Provinsi"
                placeholder="Pilih atau ketik provinsi"
                value={form.provinsi}
                items={provinsiList}
                inputRef={provinsiRef}
                highlighted={highlightField === 'provinsi'}
                hint={
                  highlightField === 'provinsi'
                    ? 'Pilih provinsi terlebih dahulu.'
                    : undefined
                }
                onChange={(value) => {
                  setForm((current) => ({
                    ...current,
                    provinsi: value,
                    kabupaten: '',
                    kecamatan: '',
                  }));
                  setHighlightField(null);
                  setWilayahError('');
                }}
              />

              <WilayahCombobox
                label="Kabupaten/Kota"
                placeholder={
                  !form.provinsi
                    ? 'Pilih provinsi terlebih dahulu'
                    : 'Pilih atau ketik kabupaten/kota'
                }
                value={form.kabupaten}
                items={kabupatenList}
                locked={!form.provinsi}
                inputRef={kabupatenRef}
                highlighted={highlightField === 'kabupaten'}
                hint={
                  highlightField === 'kabupaten'
                    ? 'Pilih kabupaten/kota terlebih dahulu.'
                    : undefined
                }
                onBlocked={() => requireParent('kabupaten')}
                onChange={(value) => {
                  setForm((current) => ({
                    ...current,
                    kabupaten: value,
                    kecamatan: '',
                  }));
                  setHighlightField(null);
                  setWilayahError('');
                }}
              />

              <WilayahCombobox
                label="Kecamatan"
                placeholder={
                  !form.kabupaten
                    ? 'Pilih kabupaten/kota terlebih dahulu'
                    : 'Pilih atau ketik kecamatan'
                }
                value={form.kecamatan}
                items={kecamatanList}
                locked={!form.provinsi || !form.kabupaten}
                onBlocked={() => requireParent('kecamatan')}
                onChange={(value) => {
                  updateField('kecamatan', value);
                  setWilayahError('');
                }}
              />

              {wilayahError && (
                <p
                  role="alert"
                  className="rounded-md bg-red-50 px-3 py-2 text-[10px] text-red-600"
                >
                  {wilayahError}
                </p>
              )}

              {/* INFORMASI KONTAK */}
              <div className="border-t border-[#E8EEF7] pt-4">
                <h3 className="text-[11px] font-bold text-[#273750]">
                  Informasi Kontak dan Lokasi
                </h3>
              </div>

              <div>
                <label
                  htmlFor="sekolah-telp"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  No. Telp
                </label>

                <input
                  id="sekolah-telp"
                  type="text"
                  value={form.noTelp}
                  onChange={(event) =>
                    updateField('noTelp', event.target.value)
                  }
                  placeholder="Masukkan nomor telepon"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="sekolah-alamat"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Alamat
                </label>

                <textarea
                  id="sekolah-alamat"
                  rows={3}
                  value={form.alamat}
                  onChange={(event) =>
                    updateField('alamat', event.target.value)
                  }
                  placeholder="Masukkan alamat sekolah"
                  className="mt-1.5 w-full rounded-md border border-[#DCE5F1] bg-white px-3 py-2.5 text-[11px] text-[#354760] outline-none transition focus:border-[#3569F6]"
                />
              </div>

              <div>
                <label
                  htmlFor="sekolah-email"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Email
                </label>

                <input
                  id="sekolah-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  placeholder="Masukkan email sekolah"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="sekolah-website"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Website
                </label>

                <input
                  id="sekolah-website"
                  type="text"
                  value={form.website}
                  onChange={(event) =>
                    updateField('website', event.target.value)
                  }
                  placeholder="Masukkan website sekolah"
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

      {/* MODAL DETAIL */}
      {detailOpen && selectedData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDetail();
          }}
        >
          <div className="max-h-[90vh] w-full max-w-130 overflow-y-auto rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <SchoolIcon size={20} />
                </div>

                <div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    Detail Sekolah
                  </h2>

                  <p className="mt-1 text-[10px] text-[#8291A8]">
                    Informasi lengkap sekolah.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDetail}
                aria-label="Tutup detail"
                className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={17} />
              </button>
            </div>

            <div className="space-y-4 px-5 py-5">
              <div className="rounded-lg border border-[#DCE7F8] bg-[#F6F9FF] p-4">
                <p className="text-[9px] font-semibold uppercase tracking-wide text-[#8291A8]">
                  Nama Sekolah
                </p>

                <h3 className="mt-1 text-[14px] font-bold text-[#183B65]">
                  {selectedData.namaSekolah}
                </h3>

                <p className="mt-2 text-[10px] text-[#71819B]">
                  NPSN: {selectedData.npsn}
                </p>
              </div>

              <div>
                <DetailRow
                  icon={<Phone size={15} />}
                  label="No. Telp"
                  value={selectedData.noTelp}
                />

                <DetailRow
                  icon={<MapPin size={15} />}
                  label="Alamat"
                  value={selectedData.alamat}
                />

                <DetailRow
                  icon={<Mail size={15} />}
                  label="Email"
                  value={selectedData.email}
                />

                <DetailRow
                  icon={<Globe size={15} />}
                  label="Website"
                  value={selectedData.website}
                />

                <DetailRow
                  icon={<CalendarClock size={15} />}
                  label="Diperbarui"
                  value={selectedData.diperbarui}
                />
              </div>

              <div className="rounded-lg border border-[#E8EEF7] p-3">
                <p className="text-[9px] font-semibold text-[#8291A8]">
                  WILAYAH
                </p>

                <p className="mt-2 text-[11px] font-medium leading-5 text-[#354760]">
                  Provinsi {selectedData.provinsi}
                  <br />
                  Kabupaten/Kota {selectedData.kabupaten}
                  <br />
                  Kecamatan {selectedData.kecamatan}
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t border-[#E8EEF7] px-5 py-4">
              <button
                type="button"
                onClick={closeDetail}
                className="h-9 rounded-md bg-[#3569F6] px-5 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
              >
                Tutup
              </button>
            </div>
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

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-[#EDF1F7] py-3 sm:grid-cols-[180px_1fr] sm:gap-3">
      <div className="flex items-center gap-2 text-[10px] font-semibold text-[#52627A]">
        <span className="text-[#8298B8]">{icon}</span>
        {label}
      </div>

      <p className="wrap-wrap-break-word text-[10px] text-[#354760]">
        {value.trim() || '-'}
      </p>
    </div>
  );
}

function WilayahCombobox({
  label,
  placeholder,
  value,
  items,
  loading = false,
  locked = false,
  highlighted = false,
  hint,
  inputRef,
  onBlocked,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  items: Wilayah[];
  loading?: boolean;
  locked?: boolean;
  highlighted?: boolean;
  hint?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  onBlocked?: () => void;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const localRef = useRef<HTMLInputElement>(null);
  const fieldRef = inputRef ?? localRef;

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const filtered = items.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase().trim()),
  );

  return (
    <div ref={rootRef} className="relative">
      <label
        className={`text-[10px] font-semibold ${highlighted ? 'text-red-600' : 'text-[#43536B]'}`}
      >
        {label} <span className="text-red-500">*</span>
      </label>
      <div
        className={`relative mt-1.5 ${locked ? 'cursor-pointer' : ''}`}
        onMouseDown={(event) => {
          if (locked) {
            event.preventDefault();
            onBlocked?.();
          }
        }}
      >
        <input
          ref={fieldRef}
          type="text"
          role="combobox"
          aria-expanded={open && !locked}
          aria-autocomplete="list"
          autoComplete="off"
          readOnly={locked}
          value={open && !locked ? query : value}
          placeholder={placeholder}
          onFocus={() => {
            if (locked) {
              onBlocked?.();
              return;
            }
            setQuery('');
            setOpen(true);
          }}
          onChange={(event) => {
            if (locked) return;
            setQuery(event.target.value);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setOpen(false);
            if (event.key === 'Enter' && open) {
              event.preventDefault();
              if (filtered.length === 1) {
                onChange(filtered[0].name);
                setOpen(false);
                fieldRef.current?.blur();
              }
            }
          }}
          className={`h-10 w-full rounded-md border bg-white px-3 pr-9 text-[11px] text-[#354760] outline-none transition focus:border-[#3569F6] ${
            highlighted
              ? 'border-red-500 ring-1 ring-red-200'
              : 'border-[#DCE5F1]'
          } ${locked ? 'pointer-events-none bg-[#F1F5F9] text-[#91A0B5]' : ''}`}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Buka pilihan ${label}`}
          className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#8291A8]"
          onClick={() => {
            if (locked) {
              onBlocked?.();
              return;
            }
            if (open) setOpen(false);
            else fieldRef.current?.focus();
          }}
        >
          <ChevronDown size={15} />
        </button>
      </div>
      {hint && <p className="mt-1 text-[10px] text-red-600">{hint}</p>}
      {open && !locked && (
        <div className="absolute left-0 right-0 top-full z-80 mt-1 max-h-47.5 overflow-y-auto rounded-md border border-[#DCE5F1] bg-white py-1 shadow-lg">
          {loading ? (
            <p className="px-3 py-2 text-[11px] text-[#8291A8]">
              Memuat data...
            </p>
          ) : filtered.length === 0 ? (
            <p className="px-3 py-2 text-[11px] text-[#8291A8]">
              Tidak ada pilihan yang cocok.
            </p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onChange(item.name);
                  setOpen(false);
                  setQuery('');
                  fieldRef.current?.blur();
                }}
                className="block w-full px-3 py-2 text-left text-[11px] text-[#354760] hover:bg-[#EEF4FF]"
              >
                {item.name}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
