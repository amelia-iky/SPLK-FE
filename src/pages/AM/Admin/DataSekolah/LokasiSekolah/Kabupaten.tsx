import { useMemo, useState, type FormEvent } from 'react';
import {
  Search,
  RefreshCw,
  Plus,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  ChevronDown,
} from 'lucide-react';

type KabupatenItem = {
  id: number;
  nama: string;
  provinsi: string;
  kodeDapodik: string;
  diperbarui: string;
};

type KabupatenForm = {
  nama: string;
  provinsi: string;
  kodeDapodik: string;
};

const initialData: KabupatenItem[] = [
  {
    id: 1,
    nama: 'Buleleng',
    provinsi: 'Bali',
    kodeDapodik: '220800',
    diperbarui: '2020-06-11 05:34:02',
  },
  {
    id: 2,
    nama: 'Jembrana',
    provinsi: 'Bali',
    kodeDapodik: '220100',
    diperbarui: '2020-06-11 05:34:02',
  },
  {
    id: 3,
    nama: 'Tabanan',
    provinsi: 'Bali',
    kodeDapodik: '220200',
    diperbarui: '2020-06-11 05:34:02',
  },
];

const daftarProvinsi = [
  'Aceh',
  'Sumatera Utara',
  'Sumatera Barat',
  'Riau',
  'Jambi',
  'Sumatera Selatan',
  'Bengkulu',
  'Lampung',
  'Kepulauan Bangka Belitung',
  'Kepulauan Riau',
  'DKI Jakarta',
  'Jawa Barat',
  'Jawa Tengah',
  'DI Yogyakarta',
  'Jawa Timur',
  'Banten',
  'Bali',
  'Nusa Tenggara Barat',
  'Nusa Tenggara Timur',
  'Kalimantan Barat',
  'Kalimantan Tengah',
  'Kalimantan Selatan',
  'Kalimantan Timur',
  'Kalimantan Utara',
  'Sulawesi Utara',
  'Sulawesi Tengah',
  'Sulawesi Selatan',
  'Sulawesi Tenggara',
  'Gorontalo',
  'Sulawesi Barat',
  'Maluku',
  'Maluku Utara',
  'Papua',
  'Papua Barat',
  'Papua Selatan',
  'Papua Tengah',
  'Papua Pegunungan',
  'Papua Barat Daya',
];

const emptyForm: KabupatenForm = {
  nama: '',
  provinsi: '',
  kodeDapodik: '',
};

const inputClass =
  'mt-1.5 h-10 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[11px] text-[#354760] outline-none transition focus:border-[#3569F6]';

export default function Kabupaten() {
  const [data, setData] = useState<KabupatenItem[]>(initialData);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState<KabupatenForm>({ ...emptyForm });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [syncing, setSyncing] = useState(false);

  const [provinsiOpen, setProvinsiOpen] = useState(false);
  const [provinsiSearch, setProvinsiSearch] = useState('');

  const pageSize = 10;

  // PENCARIAN DATA
  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) =>
      [item.nama, item.provinsi, item.kodeDapodik]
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

  const filteredProvinsi = daftarProvinsi.filter((item) =>
    item.toLowerCase().includes(provinsiSearch.toLowerCase().trim()),
  );

  // NOTIFIKASI
  function showNotice(message: string) {
    setNotice(message);

    window.setTimeout(() => {
      setNotice('');
    }, 3500);
  }

  // TAMBAH DATA
  function openAdd() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setProvinsiSearch('');
    setProvinsiOpen(false);
    setError('');
    setModalOpen(true);
  }

  // EDIT DATA
  function openEdit(item: KabupatenItem) {
    setEditingId(item.id);

    setForm({
      nama: item.nama,
      provinsi: item.provinsi,
      kodeDapodik: item.kodeDapodik,
    });

    setProvinsiSearch('');
    setProvinsiOpen(false);
    setError('');
    setModalOpen(true);
  }

  // TUTUP MODAL
  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setProvinsiSearch('');
    setProvinsiOpen(false);
    setError('');
  }

  // SIMPAN DATA
  function saveData(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nama = form.nama.trim();
    const provinsi = form.provinsi.trim();
    const kodeDapodik = form.kodeDapodik.trim();

    if (!nama || !provinsi || !kodeDapodik) {
      setError('Nama kabupaten/kota, provinsi, dan kode Dapodik wajib diisi.');
      return;
    }

    const duplicateNama = data.some(
      (item) =>
        item.id !== editingId &&
        item.nama.toLowerCase() === nama.toLowerCase() &&
        item.provinsi.toLowerCase() === provinsi.toLowerCase(),
    );

    if (duplicateNama) {
      setError('Kabupaten/kota tersebut sudah terdaftar pada provinsi ini.');
      return;
    }

    const duplicateKode = data.some(
      (item) => item.id !== editingId && item.kodeDapodik === kodeDapodik,
    );

    if (duplicateKode) {
      setError('Kode Dapodik sudah digunakan.');
      return;
    }

    const waktu = new Date().toLocaleString('sv-SE').replace('T', ' ');

    if (editingId !== null) {
      setData((current) =>
        current.map((item) =>
          item.id === editingId
            ? {
                ...item,
                nama,
                provinsi,
                kodeDapodik,
                diperbarui: waktu,
              }
            : item,
        ),
      );

      showNotice('Data kabupaten/kota berhasil diperbarui.');
    } else {
      setData((current) => [
        {
          id: Date.now(),
          nama,
          provinsi,
          kodeDapodik,
          diperbarui: waktu,
        },
        ...current,
      ]);

      setPage(1);
      showNotice('Data kabupaten/kota berhasil ditambahkan.');
    }

    closeModal();
  }

  // HAPUS DATA
  function deleteData(id: number) {
    const confirmed = window.confirm(
      'Apakah kamu yakin ingin menghapus data kabupaten/kota ini?',
    );

    if (!confirmed) return;

    setData((current) => current.filter((item) => item.id !== id));
    setPage(1);
    showNotice('Data kabupaten/kota berhasil dihapus.');
  }

  // REFRESH DATA
  function handleRefresh() {
    if (syncing) return;

    setSyncing(true);
    setSearch('');
    setPage(1);

    window.setTimeout(() => {
      setSyncing(false);
      showNotice('Data kabupaten/kota berhasil diperbarui.');
    }, 1000);
  }

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1200px]">
        {/* JUDUL */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Data Kabupaten/Kota
          </h1>

          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola data kabupaten/kota yang terdaftar pada setiap provinsi.
          </p>
        </div>

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Kabupaten/Kota
            </h2>

            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan kelola data berdasarkan nama kabupaten/kota, provinsi,
              atau kode Dapodik.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            {/* SEARCH */}
            <div className="flex h-9 w-full max-w-[520px] min-w-0 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari kabupaten/kota, provinsi, atau kode Dapodik..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="ml-auto flex shrink-0 items-center justify-end gap-2">
              {/* TAMBAH */}
              <button
                type="button"
                onClick={openAdd}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-3.5 text-[10px] font-semibold text-white transition hover:bg-blue-700"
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
            className="fixed right-5 top-5 z-[70] flex w-[326px] max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-lg"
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
            <table className="w-full min-w-[950px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[6%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO.
                  </th>

                  <th className="w-[23%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    NAMA KABUPATEN/KOTA
                  </th>

                  <th className="w-[19%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    PROVINSI
                  </th>

                  <th className="w-[17%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    KODE DAPODIK
                  </th>

                  <th className="w-[21%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    DIPERBARUI
                  </th>

                  <th className="w-[14%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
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
                        {item.nama}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {item.provinsi}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {item.kodeDapodik}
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
                            title="Edit kabupaten/kota"
                            aria-label="Edit kabupaten/kota"
                            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteData(item.id)}
                            title="Hapus kabupaten/kota"
                            aria-label="Hapus kabupaten/kota"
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
                      colSpan={6}
                      className="px-4 py-12 text-center text-[11px] text-[#91A0B5]"
                    >
                      Tidak ada data kabupaten/kota yang sesuai dengan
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
              kabupaten/kota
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
          <div className="max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            {/* HEADER MODAL */}
            <div className="flex items-start justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div>
                <h2 className="text-[14px] font-bold text-[#172943]">
                  {editingId !== null
                    ? 'Edit Data Kabupaten/Kota'
                    : 'Tambah Data Kabupaten/Kota'}
                </h2>

                <p className="mt-1 text-[10px] text-[#8291A8]">
                  {editingId !== null
                    ? 'Perbarui informasi kabupaten/kota.'
                    : 'Lengkapi informasi kabupaten/kota.'}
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
              {/* NAMA KABUPATEN */}
              <div>
                <label
                  htmlFor="kabupaten-nama"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Nama Kabupaten/Kota <span className="text-red-500">*</span>
                </label>

                <input
                  id="kabupaten-nama"
                  type="text"
                  required
                  value={form.nama}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      nama: event.target.value,
                    }))
                  }
                  placeholder="Masukkan nama kabupaten/kota"
                  className={inputClass}
                />
              </div>

              {/* PROVINSI */}
              <div className="relative">
                <label className="text-[10px] font-semibold text-[#43536B]">
                  Provinsi <span className="text-red-500">*</span>
                </label>

                <div className="relative mt-1.5">
                  <input
                    type="text"
                    role="combobox"
                    aria-expanded={provinsiOpen}
                    aria-autocomplete="list"
                    autoComplete="off"
                    value={provinsiOpen ? provinsiSearch : form.provinsi}
                    placeholder="Pilih atau ketik provinsi"
                    onFocus={() => {
                      setProvinsiSearch('');
                      setProvinsiOpen(true);
                    }}
                    onChange={(event) => {
                      setProvinsiSearch(event.target.value);
                      setProvinsiOpen(true);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') {
                        setProvinsiOpen(false);
                      }

                      if (
                        event.key === 'Enter' &&
                        provinsiOpen &&
                        filteredProvinsi.length === 1
                      ) {
                        event.preventDefault();

                        setForm((current) => ({
                          ...current,
                          provinsi: filteredProvinsi[0],
                        }));

                        setProvinsiOpen(false);
                        setProvinsiSearch('');
                      }
                    }}
                    className={`${inputClass} pr-9`}
                  />

                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Buka pilihan provinsi"
                    className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#8291A8]"
                    onClick={() => setProvinsiOpen((current) => !current)}
                  >
                    <ChevronDown size={15} />
                  </button>
                </div>

                {provinsiOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Tutup pilihan provinsi"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setProvinsiOpen(false)}
                    />

                    <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-[190px] overflow-y-auto rounded-md border border-[#DCE5F1] bg-white py-1 shadow-lg">
                      {filteredProvinsi.length === 0 ? (
                        <p className="px-3 py-2 text-[11px] text-[#8291A8]">
                          Provinsi tidak ditemukan.
                        </p>
                      ) : (
                        filteredProvinsi.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => {
                              setForm((current) => ({
                                ...current,
                                provinsi: item,
                              }));

                              setProvinsiOpen(false);
                              setProvinsiSearch('');
                            }}
                            className="block w-full px-3 py-2 text-left text-[11px] text-[#354760] transition hover:bg-[#EEF4FF]"
                          >
                            {item}
                          </button>
                        ))
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* KODE DAPODIK */}
              <div>
                <label
                  htmlFor="kabupaten-kode"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Kode Dapodik <span className="text-red-500">*</span>
                </label>

                <input
                  id="kabupaten-kode"
                  type="text"
                  required
                  value={form.kodeDapodik}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      kodeDapodik: event.target.value,
                    }))
                  }
                  placeholder="Masukkan kode Dapodik"
                  className={inputClass}
                />

                <p className="mt-1.5 text-[10px] text-[#91A0B5]">
                  Masukkan kode Dapodik sesuai data kabupaten/kota.
                </p>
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
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-blue-700"
                >
                  <Check size={14} />
                  {editingId !== null ? 'Simpan Perubahan' : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
