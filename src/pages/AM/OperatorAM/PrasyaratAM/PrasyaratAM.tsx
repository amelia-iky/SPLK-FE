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

type TipeNilai = 'Integer' | 'Boolean';

type FungsiItem = {
  nama: string;
  tipe: TipeNilai;
};

type PrasyaratItem = {
  id: number;
  prasyarat: string;
  fungsi: string;
  tipeNilai: TipeNilai;
  parameterFungsi: string;
  nilaiFungsi: string;
  diperbarui: string;
};

type FormData = {
  prasyarat: string;
  fungsi: string;
  nilaiFungsi: string;
  parameterFungsi: string;
};

const fungsiTersedia: FungsiItem[] = [
  { nama: 'Lulus PPL Awal', tipe: 'Boolean' },
  { nama: 'Status Mahasiswa Aktif', tipe: 'Boolean' },
  { nama: 'Tidak Sedang Cuti Kuliah', tipe: 'Boolean' },
  { nama: 'Terdaftar Program Asistensi Mengajar', tipe: 'Boolean' },
  { nama: 'Minimal SKS', tipe: 'Integer' },
  { nama: 'Minimal Semester', tipe: 'Integer' },
];

const daftarOperator = ['>=', '<=', '=', '>', '<'];

const initialData: PrasyaratItem[] = [
  {
    id: 1,
    prasyarat: 'Minimal 120 SKS (PPL Real)',
    fungsi: 'Minimal SKS',
    tipeNilai: 'Integer',
    parameterFungsi: '>=',
    nilaiFungsi: '120',
    diperbarui: '2021-01-04 03:36:39',
  },
  {
    id: 2,
    prasyarat: 'Lulus PPL Awal',
    fungsi: 'Lulus PPL Awal',
    tipeNilai: 'Boolean',
    parameterFungsi: '',
    nilaiFungsi: 'true',
    diperbarui: '2022-02-15 09:20:10',
  },
  {
    id: 3,
    prasyarat: 'Status Mahasiswa Aktif',
    fungsi: 'Status Mahasiswa Aktif',
    tipeNilai: 'Boolean',
    parameterFungsi: '',
    nilaiFungsi: 'true',
    diperbarui: '2022-05-10 10:15:30',
  },
  {
    id: 4,
    prasyarat: 'Tidak Sedang Cuti Kuliah',
    fungsi: 'Tidak Sedang Cuti Kuliah',
    tipeNilai: 'Boolean',
    parameterFungsi: '',
    nilaiFungsi: 'true',
    diperbarui: '2022-08-12 08:30:00',
  },
  {
    id: 5,
    prasyarat: 'Minimal Semester 6',
    fungsi: 'Minimal Semester',
    tipeNilai: 'Integer',
    parameterFungsi: '>=',
    nilaiFungsi: '6',
    diperbarui: '2023-01-20 11:45:00',
  },
  {
    id: 6,
    prasyarat: 'Terdaftar Program Asistensi Mengajar',
    fungsi: 'Terdaftar Program Asistensi Mengajar',
    tipeNilai: 'Boolean',
    parameterFungsi: '',
    nilaiFungsi: 'true',
    diperbarui: '2023-05-17 07:36:12',
  },
];

const emptyForm: FormData = {
  prasyarat: '',
  fungsi: '',
  nilaiFungsi: '',
  parameterFungsi: '>=',
};

const inputClass =
  'mt-1.5 h-10 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[11px] text-[#354760] outline-none transition focus:border-[#3569F6]';

export default function PrasyaratAM() {
  const [data, setData] = useState<PrasyaratItem[]>(initialData);
  const [pendingDeleteAction, setPendingDeleteAction] = useState<
    (() => void | Promise<void>) | null
  >(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormData>({ ...emptyForm });

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    setDummyFallbackStatus(
      true,
      'Menampilkan data dummy dari FE karena endpoint Prasyarat Asistensi Mengajar di BE belum tersedia.',
    );
    return () => {
      setDummyFallbackStatus(false);
    };
  }, []);

  // TIPE NILAI DITENTUKAN OLEH FUNGSI
  const selectedFunction = fungsiTersedia.find(
    (item) => item.nama === form.fungsi,
  );

  const tipeNilai = selectedFunction?.tipe ?? null;

  // FILTER DATA
  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) =>
      [
        item.prasyarat,
        item.fungsi,
        item.tipeNilai,
        item.parameterFungsi,
        item.nilaiFungsi,
        item.diperbarui,
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [data, search]);

  const totalPages =
    pageSize === -1
      ? 1
      : Math.max(1, Math.ceil(filteredData.length / pageSize));

  const safePage = Math.min(page, totalPages);

  const visibleData =
    pageSize === -1
      ? filteredData
      : filteredData.slice((safePage - 1) * pageSize, safePage * pageSize);

  // NOTIFIKASI
  function showNotice(message: string) {
    setNotice(message);

    window.setTimeout(() => {
      setNotice('');
    }, 3500);
  }

  // TAMBAH
  function openAdd() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError('');
    setModalOpen(true);
  }

  // EDIT
  function openEdit(item: PrasyaratItem) {
    setEditingId(item.id);

    setForm({
      prasyarat: item.prasyarat,
      fungsi: item.fungsi,
      nilaiFungsi: item.nilaiFungsi,
      parameterFungsi: item.parameterFungsi || '>=',
    });

    setError('');
    setModalOpen(true);
  }

  // GANTI FUNGSI
  function handleFungsiChange(fungsi: string) {
    setForm((current) => ({
      ...current,
      fungsi,
      nilaiFungsi: '',
      parameterFungsi: '>=',
    }));
  }

  // TUTUP MODAL
  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setError('');
  }

  // SIMPAN
  function saveData(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.prasyarat.trim()) {
      setError('Nama prasyarat wajib diisi.');
      return;
    }

    if (!form.fungsi) {
      setError('Fungsi tersedia wajib dipilih.');
      return;
    }

    if (!tipeNilai) {
      setError('Tipe fungsi tidak ditemukan.');
      return;
    }

    if (!form.nilaiFungsi) {
      setError('Nilai fungsi wajib diisi.');
      return;
    }

    if (tipeNilai === 'Integer' && !/^-?\d+$/.test(form.nilaiFungsi)) {
      setError('Nilai fungsi harus berupa angka bulat.');
      return;
    }

    const duplicate = data.some(
      (item) => item.id !== editingId && item.fungsi === form.fungsi,
    );

    if (duplicate) {
      setError('Fungsi tersebut sudah digunakan.');
      return;
    }

    const waktu = new Date().toLocaleString('sv-SE').replace('T', ' ');

    const newData: Omit<PrasyaratItem, 'id'> = {
      prasyarat: form.prasyarat.trim(),
      fungsi: form.fungsi,
      tipeNilai,
      parameterFungsi: tipeNilai === 'Integer' ? form.parameterFungsi : '',
      nilaiFungsi: form.nilaiFungsi,
      diperbarui: waktu,
    };

    if (editingId !== null) {
      setData((current) =>
        current.map((item) =>
          item.id === editingId ? { ...item, ...newData } : item,
        ),
      );

      showNotice('Data prasyarat berhasil diperbarui.');
    } else {
      setData((current) => [{ id: Date.now(), ...newData }, ...current]);

      setPage(1);
      showNotice('Data prasyarat berhasil ditambahkan.');
    }

    closeModal();
  }

  // HAPUS
  function deleteData(id: number) {
    setPendingDeleteAction(() => () => executeDeleteData(id));
    return;
  }

  function executeDeleteData(id: number) {
    setData((current) => current.filter((item) => item.id !== id));

    setPage(1);
    showNotice('Data prasyarat berhasil dihapus.');
  }

  // REFRESH
  function handleRefresh() {
    if (syncing) return;

    setSyncing(true);
    setSearch('');
    setPage(1);
    setPageSize(10);

    window.setTimeout(() => {
      setSyncing(false);
      showNotice('Data prasyarat berhasil diperbarui.');
    }, 1000);
  }

  // WARNA BADGE
  function getTipeColor(tipe: TipeNilai) {
    return tipe === 'Boolean'
      ? {
          bg: 'bg-emerald-50',
          text: 'text-emerald-600',
          dot: 'bg-emerald-500',
        }
      : {
          bg: 'bg-blue-50',
          text: 'text-blue-600',
          dot: 'bg-blue-500',
        };
  }

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Prasyarat Asistensi Mengajar
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola data prasyarat untuk peserta Asistensi Mengajar.
          </p>
        </div>

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Prasyarat Asistensi Mengajar
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan kelola data prasyarat, tipe nilai, fungsi, dan parameter.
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
                placeholder="Cari prasyarat, tipe nilai, fungsi, atau parameter..."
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
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF] disabled:opacity-60"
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
              className="text-[#52627A] hover:text-[#172943]"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* TABEL */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-237.5 border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[7%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO
                  </th>
                  <th className="w-[27%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    PRASYARAT
                  </th>
                  <th className="w-[14%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    TIPE NILAI
                  </th>
                  <th className="w-[17%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    FUNGSI
                  </th>
                  <th className="w-[20%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    PARAMETER
                  </th>
                  <th className="w-[15%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    AKSI
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleData.length > 0 ? (
                  visibleData.map((item, index) => {
                    const color = getTipeColor(item.tipeNilai);

                    return (
                      <tr
                        key={item.id}
                        className="border-b border-[#EDF1F7] transition last:border-b-0 hover:bg-[#FCFDFF]"
                      >
                        <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                          {pageSize === -1
                            ? index + 1
                            : (safePage - 1) * pageSize + index + 1}
                        </td>

                        <td className="px-3 py-4 text-[10px] font-semibold text-[#273750]">
                          {item.prasyarat}
                        </td>

                        <td className="px-3 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-medium ${color.bg} ${color.text}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${color.dot}`}
                            />
                            {item.tipeNilai}
                          </span>
                        </td>

                        <td className="px-3 py-4 text-[10px] text-[#465670]">
                          {item.fungsi}
                        </td>

                        <td className="px-3 py-4 text-[10px] text-[#465670]">
                          {item.tipeNilai === 'Boolean'
                            ? item.nilaiFungsi === 'true'
                              ? 'True'
                              : 'False'
                            : `${item.parameterFungsi} ${item.nilaiFungsi}`}
                        </td>

                        <td className="px-3 py-3.5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              title="Edit prasyarat"
                              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteData(item.id)}
                              title="Hapus prasyarat"
                              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#FFB8B8] bg-white text-[#FF3333] transition hover:bg-red-50"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-[11px] text-[#91A0B5]"
                    >
                      Tidak ada data prasyarat yang sesuai dengan pencarian.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[10px] text-[#8291A8]">
                Menampilkan{' '}
                <span className="font-semibold text-[#52627A]">
                  {filteredData.length > 0
                    ? pageSize === -1
                      ? 1
                      : (safePage - 1) * pageSize + 1
                    : 0}
                  –
                  {pageSize === -1
                    ? filteredData.length
                    : Math.min(safePage * pageSize, filteredData.length)}
                </span>{' '}
                dari{' '}
                <span className="font-semibold text-[#52627A]">
                  {filteredData.length}
                </span>{' '}
                data
              </p>
            </div>

            {pageSize !== -1 && (
              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={safePage === 1}
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC] disabled:opacity-40"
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
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  disabled={safePage === totalPages}
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC] disabled:opacity-40"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="max-h-[92vh] w-full max-w-130 overflow-y-auto rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  {editingId !== null ? (
                    <Pencil size={17} />
                  ) : (
                    <Plus size={17} />
                  )}
                </div>
                <div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    {editingId !== null
                      ? 'Edit Prasyarat Asistensi Mengajar'
                      : 'Tambah Prasyarat Asistensi Mengajar'}
                  </h2>
                  <p className="mt-1 text-[10px] text-[#8291A8]">
                    Lengkapi informasi prasyarat Asistensi Mengajar.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={saveData} className="space-y-4 px-5 py-5">
              {/* NAMA PRASYARAT */}
              <div>
                <label
                  htmlFor="prasyarat-am"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Nama Prasyarat <span className="text-red-500">*</span>
                </label>

                <input
                  id="prasyarat-am"
                  type="text"
                  required
                  value={form.prasyarat}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      prasyarat: event.target.value,
                    }))
                  }
                  placeholder="Masukkan nama prasyarat"
                  className={inputClass}
                />
              </div>

              {/* FUNGSI TERSEDIA */}
              <div>
                <label
                  htmlFor="fungsi-am"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Fungsi Tersedia <span className="text-red-500">*</span>
                </label>

                <select
                  id="fungsi-am"
                  required
                  value={form.fungsi}
                  onChange={(event) => handleFungsiChange(event.target.value)}
                  className={inputClass}
                >
                  <option value="">Pilih fungsi tersedia</option>

                  {fungsiTersedia.map((item) => (
                    <option key={item.nama} value={item.nama}>
                      {item.nama}
                    </option>
                  ))}
                </select>
              </div>

              {/* FIELD LANJUTAN */}
              {selectedFunction && (
                <>
                  {/* TIPE NILAI */}
                  <div>
                    <label className="text-[10px] font-semibold text-[#43536B]">
                      Tipe Nilai
                    </label>

                    <div className="mt-1.5 flex h-10 items-center rounded-md border border-[#DCE5F1] bg-[#F4F7FC] px-3 text-[11px] text-[#52627A]">
                      {tipeNilai}
                    </div>
                  </div>

                  {/* PARAMETER FUNGSI UNTUK INTEGER */}
                  {tipeNilai === 'Integer' && (
                    <div>
                      <label
                        htmlFor="parameter-am"
                        className="text-[10px] font-semibold text-[#43536B]"
                      >
                        Parameter Fungsi <span className="text-red-500">*</span>
                      </label>

                      <select
                        id="parameter-am"
                        required
                        value={form.parameterFungsi}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            parameterFungsi: event.target.value,
                          }))
                        }
                        className={inputClass}
                      >
                        {daftarOperator.map((operator) => (
                          <option key={operator} value={operator}>
                            {operator}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* NILAI FUNGSI */}
                  <div>
                    <label
                      htmlFor="nilai-am"
                      className="text-[10px] font-semibold text-[#43536B]"
                    >
                      Nilai Fungsi <span className="text-red-500">*</span>
                    </label>

                    {tipeNilai === 'Boolean' ? (
                      <select
                        id="nilai-am"
                        required
                        value={form.nilaiFungsi}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            nilaiFungsi: event.target.value,
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="">Pilih nilai</option>
                        <option value="true">True</option>
                        <option value="false">False</option>
                      </select>
                    ) : (
                      <input
                        id="nilai-am"
                        type="number"
                        step="1"
                        required
                        value={form.nilaiFungsi}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            nilaiFungsi: event.target.value,
                          }))
                        }
                        placeholder="Masukkan angka bulat"
                        className={inputClass}
                      />
                    )}
                  </div>
                </>
              )}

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
