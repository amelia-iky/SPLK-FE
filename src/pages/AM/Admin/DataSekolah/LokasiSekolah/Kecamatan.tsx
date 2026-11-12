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

type KecamatanItem = {
  id: number;
  nama: string;
  provinsi: string;
  kabupaten: string;
  biayaSingaraja: string;
  biayaDenpasar: string;
  diperbarui: string;
};

type KecamatanForm = {
  nama: string;
  provinsi: string;
  kabupaten: string;
  biayaSingaraja: string;
  biayaDenpasar: string;
};

const initialData: KecamatanItem[] = [
  {
    id: 1,
    nama: 'Buleleng',
    provinsi: 'Bali',
    kabupaten: 'Kabupaten Buleleng',
    biayaSingaraja: '0',
    biayaDenpasar: '150000',
    diperbarui: '2026-11-01 10:30:00',
  },
  {
    id: 2,
    nama: 'Sukasada',
    provinsi: 'Bali',
    kabupaten: 'Kabupaten Buleleng',
    biayaSingaraja: '15000',
    biayaDenpasar: '165000',
    diperbarui: '2026-11-02 09:15:00',
  },
  {
    id: 3,
    nama: 'Seririt',
    provinsi: 'Bali',
    kabupaten: 'Kabupaten Buleleng',
    biayaSingaraja: '35000',
    biayaDenpasar: '185000',
    diperbarui: '2026-11-03 14:20:00',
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

const daftarKabupaten: Record<string, string[]> = {
  Bali: [
    'Kabupaten Buleleng',
    'Kabupaten Jembrana',
    'Kabupaten Tabanan',
    'Kabupaten Badung',
    'Kabupaten Gianyar',
    'Kabupaten Klungkung',
    'Kabupaten Bangli',
    'Kabupaten Karangasem',
    'Kota Denpasar',
  ],
};

const emptyForm: KecamatanForm = {
  nama: '',
  provinsi: '',
  kabupaten: '',
  biayaSingaraja: '',
  biayaDenpasar: '',
};

const inputClass =
  'mt-1.5 h-10 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[11px] text-[#354760] outline-none transition focus:border-[#3569F6]';

const formatRupiah = (value: string) => {
  const angka = value.replace(/\D/g, '');
  return angka ? `Rp${Number(angka).toLocaleString('id-ID')}` : 'Rp0';
};

export default function KecamatanSekolah() {
  const [data, setData] = useState<KecamatanItem[]>(initialData);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<KecamatanItem | null>(null);

  const [form, setForm] = useState<KecamatanForm>({ ...emptyForm });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [syncing, setSyncing] = useState(false);

  const [provinsiOpen, setProvinsiOpen] = useState(false);
  const [provinsiSearch, setProvinsiSearch] = useState('');

  const [kabupatenOpen, setKabupatenOpen] = useState(false);
  const [kabupatenSearch, setKabupatenSearch] = useState('');

  const pageSize = 10;

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) =>
      [
        item.nama,
        item.provinsi,
        item.kabupaten,
        item.biayaSingaraja,
        item.biayaDenpasar,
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

  const filteredProvinsi = daftarProvinsi.filter((item) =>
    item.toLowerCase().includes(provinsiSearch.toLowerCase().trim()),
  );

  const filteredKabupaten = (daftarKabupaten[form.provinsi] || []).filter(
    (item) => item.toLowerCase().includes(kabupatenSearch.toLowerCase().trim()),
  );

  function showNotice(message: string) {
    setNotice(message);

    window.setTimeout(() => {
      setNotice('');
    }, 3500);
  }

  function openAdd() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setProvinsiSearch('');
    setKabupatenSearch('');
    setProvinsiOpen(false);
    setKabupatenOpen(false);
    setError('');
    setModalOpen(true);
  }

  function openEdit(item: KecamatanItem) {
    setEditingId(item.id);

    setForm({
      nama: item.nama,
      provinsi: item.provinsi,
      kabupaten: item.kabupaten,
      biayaSingaraja: item.biayaSingaraja.replace(/\D/g, ''),
      biayaDenpasar: item.biayaDenpasar.replace(/\D/g, ''),
    });

    setProvinsiSearch('');
    setKabupatenSearch('');
    setProvinsiOpen(false);
    setKabupatenOpen(false);
    setError('');
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setProvinsiSearch('');
    setKabupatenSearch('');
    setProvinsiOpen(false);
    setKabupatenOpen(false);
    setError('');
  }

  function saveData(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nama = form.nama.trim();
    const provinsi = form.provinsi.trim();
    const kabupaten = form.kabupaten.trim();
    const biayaSingaraja = form.biayaSingaraja.trim();
    const biayaDenpasar = form.biayaDenpasar.trim();

    if (!nama || !provinsi || !kabupaten || !biayaSingaraja || !biayaDenpasar) {
      setError('Semua kolom wajib diisi.');
      return;
    }

    const duplicateNama = data.some(
      (item) =>
        item.id !== editingId &&
        item.nama.toLowerCase() === nama.toLowerCase() &&
        item.kabupaten.toLowerCase() === kabupaten.toLowerCase(),
    );

    if (duplicateNama) {
      setError('Kecamatan tersebut sudah terdaftar pada kabupaten ini.');
      return;
    }

    const waktu = new Date().toLocaleString('sv-SE').replace('T', ' ');

    const updatedData: KecamatanItem = {
      id: editingId ?? Date.now(),
      nama,
      provinsi,
      kabupaten,
      biayaSingaraja,
      biayaDenpasar,
      diperbarui: waktu,
    };

    if (editingId !== null) {
      setData((current) =>
        current.map((item) => (item.id === editingId ? updatedData : item)),
      );

      showNotice('Data kecamatan berhasil diperbarui.');
    } else {
      setData((current) => [updatedData, ...current]);
      setPage(1);
      showNotice('Data kecamatan berhasil ditambahkan.');
    }

    closeModal();
  }

  function deleteData(id: number) {
    const confirmed = window.confirm(
      'Apakah kamu yakin ingin menghapus data kecamatan ini?',
    );

    if (!confirmed) return;

    setData((current) => current.filter((item) => item.id !== id));
    setPage(1);
    showNotice('Data kecamatan berhasil dihapus.');
  }

  function handleRefresh() {
    if (syncing) return;

    setSyncing(true);
    setSearch('');
    setPage(1);

    window.setTimeout(() => {
      setSyncing(false);
      showNotice('Data kecamatan berhasil diperbarui.');
    }, 1000);
  }

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1200px]">
        {/* JUDUL */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Data Kecamatan
          </h1>

          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola data kecamatan berdasarkan provinsi dan kabupaten/kota.
          </p>
        </div>

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Kecamatan
            </h2>

            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan kelola data berdasarkan nama kecamatan, kabupaten,
              provinsi, atau biaya perjalanan.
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
                placeholder="Cari kecamatan, kabupaten, atau provinsi..."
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
            <table className="w-full min-w-[1150px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[5%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO.
                  </th>

                  <th className="w-[16%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    NAMA KECAMATAN
                  </th>

                  <th className="w-[17%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    KABUPATEN/KOTA
                  </th>

                  <th className="w-[12%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    PROVINSI
                  </th>

                  <th className="w-[15%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    BIAYA DARI SINGARAJA
                  </th>

                  <th className="w-[15%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    BIAYA DARI DENPASAR
                  </th>

                  <th className="w-[10%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    DIPERBARUI
                  </th>

                  <th className="w-[10%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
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
                        {item.kabupaten}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {item.provinsi}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {formatRupiah(item.biayaSingaraja)}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {formatRupiah(item.biayaDenpasar)}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {item.diperbarui}
                      </td>

                      {/* AKSI LIHAT, EDIT, HAPUS */}
                      <td className="px-3 py-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            title="Edit kecamatan"
                            aria-label="Edit kecamatan"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteData(item.id)}
                            title="Hapus kecamatan"
                            aria-label="Hapus kecamatan"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#FFB8B8] bg-white text-[#FF3333] transition hover:bg-red-50"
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
                      colSpan={8}
                      className="px-4 py-12 text-center text-[11px] text-[#91A0B5]"
                    >
                      Tidak ada data kecamatan yang sesuai dengan pencarian.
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
              kecamatan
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
                    ? 'Edit Data Kecamatan'
                    : 'Tambah Data Kecamatan'}
                </h2>

                <p className="mt-1 text-[10px] text-[#8291A8]">
                  {editingId !== null
                    ? 'Perbarui informasi kecamatan.'
                    : 'Lengkapi informasi kecamatan.'}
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
              {/* NAMA KECAMATAN */}
              <div>
                <label
                  htmlFor="kecamatan-nama"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Nama Kecamatan <span className="text-red-500">*</span>
                </label>

                <input
                  id="kecamatan-nama"
                  type="text"
                  required
                  value={form.nama}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      nama: event.target.value,
                    }))
                  }
                  placeholder="Masukkan nama kecamatan"
                  className={inputClass}
                />
              </div>

              {/* PROVINSI */}
              <div className="relative">
                <label
                  htmlFor="kecamatan-provinsi"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Provinsi <span className="text-red-500">*</span>
                </label>

                <div className="relative mt-1.5">
                  <input
                    id="kecamatan-provinsi"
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
                      setKabupatenOpen(false);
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
                          kabupaten: '',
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
                    onClick={() => {
                      setProvinsiOpen((current) => !current);
                      setKabupatenOpen(false);
                    }}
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
                                kabupaten: '',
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

              {/* KABUPATEN */}
              <div className="relative">
                <label
                  htmlFor="kecamatan-kabupaten"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Kabupaten/Kota <span className="text-red-500">*</span>
                </label>

                <div className="relative mt-1.5">
                  <input
                    id="kecamatan-kabupaten"
                    type="text"
                    role="combobox"
                    aria-expanded={kabupatenOpen}
                    aria-autocomplete="list"
                    autoComplete="off"
                    disabled={!form.provinsi}
                    value={kabupatenOpen ? kabupatenSearch : form.kabupaten}
                    placeholder={
                      form.provinsi
                        ? 'Pilih atau ketik kabupaten/kota'
                        : 'Pilih provinsi terlebih dahulu'
                    }
                    onFocus={() => {
                      if (!form.provinsi) return;

                      setKabupatenSearch('');
                      setKabupatenOpen(true);
                      setProvinsiOpen(false);
                    }}
                    onChange={(event) => {
                      setKabupatenSearch(event.target.value);
                      setKabupatenOpen(true);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') {
                        setKabupatenOpen(false);
                      }

                      if (
                        event.key === 'Enter' &&
                        kabupatenOpen &&
                        filteredKabupaten.length === 1
                      ) {
                        event.preventDefault();

                        setForm((current) => ({
                          ...current,
                          kabupaten: filteredKabupaten[0],
                        }));

                        setKabupatenOpen(false);
                        setKabupatenSearch('');
                      }
                    }}
                    className={`${inputClass} pr-9 disabled:cursor-not-allowed disabled:bg-[#F4F7FC]`}
                  />

                  <button
                    type="button"
                    tabIndex={-1}
                    disabled={!form.provinsi}
                    aria-label="Buka pilihan kabupaten"
                    className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#8291A8] disabled:cursor-not-allowed"
                    onClick={() => {
                      setKabupatenOpen((current) => !current);
                      setProvinsiOpen(false);
                    }}
                  >
                    <ChevronDown size={15} />
                  </button>
                </div>

                {kabupatenOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Tutup pilihan kabupaten"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setKabupatenOpen(false)}
                    />

                    <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-[190px] overflow-y-auto rounded-md border border-[#DCE5F1] bg-white py-1 shadow-lg">
                      {filteredKabupaten.length === 0 ? (
                        <p className="px-3 py-2 text-[11px] text-[#8291A8]">
                          Kabupaten/kota belum tersedia untuk provinsi ini.
                        </p>
                      ) : (
                        filteredKabupaten.map((item) => (
                          <button
                            key={item}
                            type="button"
                            onClick={() => {
                              setForm((current) => ({
                                ...current,
                                kabupaten: item,
                              }));

                              setKabupatenOpen(false);
                              setKabupatenSearch('');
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

              {/* BIAYA SINGARAJA */}
              <div>
                <label
                  htmlFor="biaya-singaraja"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Biaya Perjalanan dari Singaraja{' '}
                  <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-[#8291A8]">
                    Rp
                  </span>

                  <input
                    id="biaya-singaraja"
                    type="text"
                    inputMode="numeric"
                    required
                    value={form.biayaSingaraja}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        biayaSingaraja: event.target.value.replace(/\D/g, ''),
                      }))
                    }
                    placeholder="Masukkan biaya perjalanan"
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>

              {/* BIAYA DENPASAR */}
              <div>
                <label
                  htmlFor="biaya-denpasar"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Biaya Perjalanan dari Denpasar{' '}
                  <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-[#8291A8]">
                    Rp
                  </span>

                  <input
                    id="biaya-denpasar"
                    type="text"
                    inputMode="numeric"
                    required
                    value={form.biayaDenpasar}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        biayaDenpasar: event.target.value.replace(/\D/g, ''),
                      }))
                    }
                    placeholder="Masukkan biaya perjalanan"
                    className={`${inputClass} pl-9`}
                  />
                </div>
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

      {/* MODAL LIHAT DETAIL */}
      {detailOpen && selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setDetailOpen(false);
              setSelected(null);
            }
          }}
        >
          <div className="max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div>
                <h2 className="text-[14px] font-bold text-[#172943]">
                  Detail Data Kecamatan
                </h2>

                <p className="mt-1 text-[10px] text-[#8291A8]">
                  Informasi lengkap data kecamatan.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDetailOpen(false);
                  setSelected(null);
                }}
                aria-label="Tutup detail"
                className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={17} />
              </button>
            </div>

            <div className="space-y-4 px-5 py-5">
              <div>
                <p className="text-[10px] font-semibold text-[#8291A8]">
                  Nama Kecamatan
                </p>
                <p className="mt-1 text-[12px] font-semibold text-[#273750]">
                  {selected.nama}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-[#E8EEF7] pt-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-semibold text-[#8291A8]">
                    Provinsi
                  </p>
                  <p className="mt-1 text-[11px] text-[#354760]">
                    {selected.provinsi}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-semibold text-[#8291A8]">
                    Kabupaten/Kota
                  </p>
                  <p className="mt-1 text-[11px] text-[#354760]">
                    {selected.kabupaten}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-semibold text-[#8291A8]">
                    Biaya Perjalanan dari Singaraja
                  </p>
                  <p className="mt-1 text-[11px] text-[#354760]">
                    {formatRupiah(selected.biayaSingaraja)}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-semibold text-[#8291A8]">
                    Biaya Perjalanan dari Denpasar
                  </p>
                  <p className="mt-1 text-[11px] text-[#354760]">
                    {formatRupiah(selected.biayaDenpasar)}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#E8EEF7] pt-4">
                <p className="text-[10px] font-semibold text-[#8291A8]">
                  Terakhir Diperbarui
                </p>
                <p className="mt-1 text-[11px] text-[#354760]">
                  {selected.diperbarui}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E8EEF7] px-5 py-4">
              <button
                type="button"
                onClick={() => {
                  setDetailOpen(false);
                  setSelected(null);
                }}
                className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-slate-50"
              >
                Tutup
              </button>

              <button
                type="button"
                onClick={() => {
                  setDetailOpen(false);
                  openEdit(selected);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-blue-700"
              >
                <Pencil size={14} />
                Edit Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
