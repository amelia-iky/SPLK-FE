import { useMemo, useState, type FormEvent } from 'react';
import {
  Search,
  RefreshCw,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Pencil,
  Trash2,
  FileText,
  Download,
  ArrowLeft,
  Plus,
} from 'lucide-react';

type SPDItem = {
  id: number;
  tanggal: string;
  prodi: string;
  kelompok: string;
  sekolah: string;
  dosen: string;
  lokasiDosen: string;
  noSPD: string;
};

type PeriodeItem = {
  id: number;
  periode: string;
  perihal: string;
  nomorSPDBase: string;
  status: 'Aktif' | 'Tidak Aktif';
  diperbarui: string;
  spd: SPDItem[];
};

type SPDForm = {
  tanggal: string;
  prodi: string;
  kelompok: string;
  sekolah: string;
  dosen: string;
  lokasiDosen: string;
  noSPD: string;
};

const initialData: PeriodeItem[] = [
  {
    id: 1,
    periode: 'AKTIVITAS ORIENTASI DAN OBSERVASI 2026 GANJIL',
    perihal: 'Perihal 2026 Ganjil',
    nomorSPDBase: 'xaoixia',
    status: 'Aktif',
    diperbarui: '2026-10-13 09:04:34',
    spd: [
      {
        id: 1,
        tanggal: '2026-10-13',
        prodi: 'Sistem Informasi',
        kelompok: 'Kelompok 1',
        sekolah: 'SMA Negeri 1 Singaraja',
        dosen: 'Dosen Pendamping 1',
        lokasiDosen: 'Singaraja',
        noSPD: 'SPD/001/2026',
      },
    ],
  },
  {
    id: 2,
    periode: 'AKTIVITAS ORIENTASI DAN OBSERVASI 2025 GENAP - PART 2',
    perihal: 'Pembimbingan 1 (Luring)',
    nomorSPDBase: 'UN48.15/KU/2025',
    status: 'Tidak Aktif',
    diperbarui: '2026-04-28 07:03:40',
    spd: [],
  },
  {
    id: 3,
    periode:
      'AKTIVITAS PENGEMBANGAN DAN IMPLEMENTASI PROGRAM STRATEGIS 2025 GENAP - PART 2',
    perihal:
      'Pembimbingan 4 Aktivitas Pengembangan dan Implementasi Program Strategis',
    nomorSPDBase: 'UN48.15/KU/2025',
    status: 'Tidak Aktif',
    diperbarui: '2026-04-28 07:03:40',
    spd: [],
  },
  {
    id: 4,
    periode:
      'AKTIVITAS PENGEMBANGAN DAN IMPLEMENTASI PROGRAM STRATEGIS 2025 GENAP - PART 2',
    perihal: 'Pembimbingan 7 (Luring)',
    nomorSPDBase: 'UN48.15/KU/2025',
    status: 'Tidak Aktif',
    diperbarui: '2026-04-28 07:03:40',
    spd: [],
  },
  {
    id: 5,
    periode:
      'AKTIVITAS PENGEMBANGAN DAN IMPLEMENTASI PROGRAM STRATEGIS 2025 GENAP - PART 2',
    perihal: 'Pembimbingan 5 (Luring)',
    nomorSPDBase: 'UN48.15/KU/2025',
    status: 'Tidak Aktif',
    diperbarui: '2026-04-28 07:04:03',
    spd: [],
  },
];

const emptyForm: SPDForm = {
  tanggal: '',
  prodi: '',
  kelompok: '',
  sekolah: '',
  dosen: '',
  lokasiDosen: '',
  noSPD: '',
};

const inputClass =
  'mt-1.5 h-10 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[11px] text-[#354760] outline-none transition focus:border-[#3569F6]';

export default function SuratPerjalananDinas() {
  const [data, setData] = useState<PeriodeItem[]>(initialData);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [openMenu, setOpenMenu] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalView, setModalView] = useState<'list' | 'form'>('list');
  const [selectedPeriodeId, setSelectedPeriodeId] = useState<number | null>(
    null,
  );

  const [spdSearch, setSpdSearch] = useState('');
  const [spdPage, setSpdPage] = useState(1);
  const [editingSpdId, setEditingSpdId] = useState<number | null>(null);
  const [form, setForm] = useState<SPDForm>({ ...emptyForm });

  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [syncing, setSyncing] = useState(false);

  const pageSize = 10;

  const selectedPeriode = data.find((item) => item.id === selectedPeriodeId);

  // PENCARIAN PERIODE
  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) =>
      [
        item.periode,
        item.perihal,
        item.nomorSPDBase,
        item.status,
        item.diperbarui,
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

  // PENCARIAN DATA SPD
  const filteredSPD = useMemo(() => {
    const keyword = spdSearch.trim().toLowerCase();

    return (selectedPeriode?.spd ?? []).filter((item) =>
      [
        item.tanggal,
        item.prodi,
        item.kelompok,
        item.sekolah,
        item.dosen,
        item.lokasiDosen,
        item.noSPD,
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [selectedPeriode, spdSearch]);

  const totalSPDPages = Math.max(1, Math.ceil(filteredSPD.length / pageSize));

  const safeSPDPage = Math.min(spdPage, totalSPDPages);

  const visibleSPD = filteredSPD.slice(
    (safeSPDPage - 1) * pageSize,
    safeSPDPage * pageSize,
  );

  // NOTIFIKASI
  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3500);
  }

  // BUKA DAFTAR SPD
  function openSPDList(item: PeriodeItem) {
    setSelectedPeriodeId(item.id);
    setModalView('list');
    setModalOpen(true);
    setSpdSearch('');
    setSpdPage(1);
    setEditingSpdId(null);
    setError('');
    setOpenMenu(null);
  }

  // BUKA FORM TAMBAH / EDIT SPD
  function openSPDForm(item?: SPDItem) {
    if (item) {
      setEditingSpdId(item.id);
      setForm({
        tanggal: item.tanggal,
        prodi: item.prodi,
        kelompok: item.kelompok,
        sekolah: item.sekolah,
        dosen: item.dosen,
        lokasiDosen: item.lokasiDosen,
        noSPD: item.noSPD,
      });
    } else {
      setEditingSpdId(null);
      setForm({ ...emptyForm });
    }

    setError('');
    setModalView('form');
  }

  // KEMBALI KE DAFTAR SPD
  function backToSPDList() {
    setModalView('list');
    setEditingSpdId(null);
    setForm({ ...emptyForm });
    setError('');
  }

  // TUTUP MODAL
  function closeModal() {
    setModalOpen(false);
    setModalView('list');
    setSelectedPeriodeId(null);
    setEditingSpdId(null);
    setForm({ ...emptyForm });
    setError('');
    setSpdSearch('');
  }

  // SIMPAN SPD
  function saveSPD(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !form.tanggal ||
      !form.prodi ||
      !form.kelompok.trim() ||
      !form.sekolah.trim() ||
      !form.dosen.trim() ||
      !form.lokasiDosen.trim() ||
      !form.noSPD.trim()
    ) {
      setError('Semua data SPD wajib diisi.');
      return;
    }

    if (selectedPeriodeId === null) return;

    const isEditing = editingSpdId !== null;

    setData((current) =>
      current.map((periode) => {
        if (periode.id !== selectedPeriodeId) return periode;

        const newSPD: SPDItem = {
          id: editingSpdId ?? Date.now(),
          ...form,
        };

        const updatedSPD = isEditing
          ? periode.spd.map((item) =>
              item.id === editingSpdId ? newSPD : item,
            )
          : [...periode.spd, newSPD];

        return {
          ...periode,
          spd: updatedSPD,
          diperbarui: new Date().toLocaleString('sv-SE').replace('T', ' '),
        };
      }),
    );

    backToSPDList();

    showNotice(
      isEditing
        ? 'Data SPD berhasil diperbarui.'
        : 'Data SPD berhasil ditambahkan.',
    );
  }

  // HAPUS SPD
  function deleteSPD(id: number) {
    const confirmed = window.confirm(
      'Apakah kamu yakin ingin menghapus data SPD ini?',
    );

    if (!confirmed || selectedPeriodeId === null) return;

    setData((current) =>
      current.map((periode) =>
        periode.id === selectedPeriodeId
          ? {
              ...periode,
              spd: periode.spd.filter((item) => item.id !== id),
            }
          : periode,
      ),
    );

    showNotice('Data SPD berhasil dihapus.');
  }

  // HAPUS PERIODE
  function deletePeriode(item: PeriodeItem) {
    const confirmed = window.confirm(`Hapus periode "${item.periode}"?`);

    if (!confirmed) return;

    setData((current) => current.filter((periode) => periode.id !== item.id));

    setOpenMenu(null);
    showNotice('Periode berhasil dihapus.');
  }

  // REFRESH DATA
  function handleRefresh() {
    if (syncing) return;

    setSyncing(true);
    setSearch('');
    setPage(1);
    setOpenMenu(null);

    window.setTimeout(() => {
      setSyncing(false);
      showNotice('Data berhasil diperbarui.');
    }, 1000);
  }

  // UNDUH DATA SPD DALAM FORMAT CSV
  function downloadSPDData() {
    if (!selectedPeriode) return;

    const rows = [
      [
        'Tanggal',
        'Prodi',
        'Kelompok',
        'Sekolah',
        'Dosen',
        'Lokasi Kerja Dosen',
        'No SPD',
      ],
      ...selectedPeriode.spd.map((item) => [
        item.tanggal,
        item.prodi,
        item.kelompok,
        item.sekolah,
        item.dosen,
        item.lokasiDosen,
        item.noSPD,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','),
      )
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `Data-SPD-${selectedPeriode.id}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1200px]">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Surat Perjalanan Dinas
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola surat perjalanan dinas untuk kegiatan Asistensi Mengajar.
          </p>
        </div>

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Surat Perjalanan Dinas
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Daftar periode dan pengelolaan surat perjalanan dinas.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            <div className="flex h-9 w-full max-w-[520px] items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari periode, perihal, atau nomor SPD..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={syncing}
                title="Refresh data"
                aria-label="Refresh data"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF] disabled:opacity-60"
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
            className="fixed right-5 top-5 z-[80] flex w-[326px] max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-lg"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-[#24334D]">
                Berhasil
              </p>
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

        {/* TABEL PERIODE */}
        <div className="overflow-visible rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto hide-scrollbar rounded-[10px]">
            <table className="w-full min-w-[1050px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[5%] px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    NO
                  </th>
                  <th className="w-[29%] px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    PERIODE ASISTENSI MENGAJAR
                  </th>
                  <th className="w-[23%] px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    PERIHAL
                  </th>
                  <th className="w-[13%] px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    NOMOR SPD BASE
                  </th>
                  <th className="w-[10%] px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    STATUS
                  </th>
                  <th className="w-[13%] px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    DIPERBARUI
                  </th>
                  <th className="w-[7%] px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    AKSI
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleData.length > 0 ? (
                  visibleData.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF1F7] last:border-0 hover:bg-[#FCFDFF]"
                    >
                      <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                        {(safePage - 1) * pageSize + index + 1}
                      </td>

                      <td className="px-3 py-4 text-[10px] font-semibold leading-5 text-[#273750]">
                        {item.periode}
                      </td>

                      <td className="px-3 py-4 text-[10px] leading-5 text-[#465670]">
                        {item.perihal}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {item.nomorSPDBase}
                      </td>

                      <td className="px-3 py-4 text-center">
                        {item.status === 'Aktif' ? (
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-600">
                            Aktif
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-red-50 px-2.5 py-1 text-[9px] font-semibold text-red-600">
                            Tidak Aktif
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {item.diperbarui}
                      </td>

                      {/* MENU AKSI */}
                      <td className="relative px-3 py-3 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenu(openMenu === item.id ? null : item.id)
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#52627A] hover:bg-[#EEF4FF]"
                          aria-label="Buka menu aksi"
                        >
                          <ChevronDown size={15} />
                        </button>

                        {openMenu === item.id && (
                          <>
                            <button
                              type="button"
                              aria-label="Tutup menu"
                              className="fixed inset-0 z-30 cursor-default"
                              onClick={() => setOpenMenu(null)}
                            />

                            <div className="absolute right-3 top-11 z-40 w-[175px] rounded-lg border border-[#E1E8F2] bg-white p-1.5 text-left shadow-xl">
                              <button
                                type="button"
                                onClick={() => openSPDList(item)}
                                className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-[10px] text-[#43536B] hover:bg-[#EEF4FF] hover:text-[#3569F6]"
                              >
                                <FileText size={14} />
                                SPD Tersimpan
                                <span className="ml-auto rounded-full bg-blue-50 px-1.5 py-0.5 text-[9px] text-blue-600">
                                  {item.spd.length}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenu(null);
                                  showNotice(
                                    'Form edit periode belum tersedia.',
                                  );
                                }}
                                className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-[10px] text-[#43536B] hover:bg-[#EEF4FF]"
                              >
                                <Pencil size={14} />
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => deletePeriode(item)}
                                className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-[10px] text-red-500 hover:bg-red-50"
                              >
                                <Trash2 size={14} />
                                Hapus
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-12 text-center text-[11px] text-[#91A0B5]"
                    >
                      Tidak ada data periode yang sesuai.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION PERIODE */}
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredData.length > 0 ? (safePage - 1) * pageSize + 1 : 0}–
                {Math.min(safePage * pageSize, filteredData.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredData.length}
              </span>{' '}
              data
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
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
                disabled={safePage === totalPages}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SATU MODAL: DAFTAR SPD / FORM SPD */}
      {modalOpen && selectedPeriode && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-[1050px] flex-col overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            {/* HEADER MODAL */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#E8EEF7] bg-white px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  {modalView === 'list' ? (
                    <FileText size={18} />
                  ) : (
                    <Plus size={18} />
                  )}
                </div>

                <div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    {modalView === 'list'
                      ? 'Data SPD Tersimpan'
                      : editingSpdId !== null
                        ? 'Edit Data SPD'
                        : 'Tambah Data SPD'}
                  </h2>

                  <p className="mt-0.5 text-[10px] text-[#8291A8]">
                    {selectedPeriode.periode}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal"
                className="rounded-md p-1.5 text-[#8291A8] hover:bg-slate-100 hover:text-[#172943]"
              >
                <X size={18} />
              </button>
            </div>

            {/* TAMPILAN DAFTAR SPD */}
            {modalView === 'list' && (
              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
                {/* INFORMASI PERIODE */}
                <div className="mb-4 rounded-lg border border-[#B8CCFF] bg-[#F8FAFF] p-4">
                  <p className="text-[11px] font-medium text-[#8291A8]">
                    Perihal
                  </p>
                  <h3 className="mt-1 text-[17px] font-bold text-[#172943]">
                    {selectedPeriode.perihal}
                  </h3>
                  <p className="mt-1 text-[11px] text-[#52627A]">
                    {selectedPeriode.periode}
                  </p>
                </div>

                {/* TOMBOL */}
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={downloadSPDData}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                  >
                    <Download size={14} />
                    Unduh Data SPD
                  </button>

                  <button
                    type="button"
                    onClick={() => openSPDForm()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-3.5 text-[10px] font-semibold text-white transition hover:bg-blue-700"
                  >
                    <Plus size={14} />
                    Tambah Data SPD
                  </button>
                </div>

                {/* PENCARIAN SPD */}
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex h-9 w-full max-w-[380px] items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
                    <Search size={14} className="text-[#8EA3C0]" />
                    <input
                      type="search"
                      value={spdSearch}
                      onChange={(event) => {
                        setSpdSearch(event.target.value);
                        setSpdPage(1);
                      }}
                      placeholder="Cari tanggal, sekolah, dosen, atau nomor SPD..."
                      className="w-full bg-transparent text-[10px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
                    />
                  </div>

                  <p className="text-[10px] text-[#8291A8]">
                    Total {selectedPeriode.spd.length} data SPD
                  </p>
                </div>

                {/* TABEL SPD */}
                <div className="overflow-hidden rounded-lg border border-[#B8CCFF]">
                  <div className="overflow-x-auto hide-scrollbar">
                    <table className="w-full min-w-[900px] border-collapse text-left">
                      <thead>
                        <tr className="border-b border-[#DCE7F8] bg-[#EEF4FF]">
                          <th className="w-[6%] px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                            NO
                          </th>
                          <th className="px-3 py-3 text-[9px] font-bold text-[#52627A]">
                            TANGGAL
                          </th>
                          <th className="px-3 py-3 text-[9px] font-bold text-[#52627A]">
                            PRODI
                          </th>
                          <th className="px-3 py-3 text-[9px] font-bold text-[#52627A]">
                            KELOMPOK
                          </th>
                          <th className="px-3 py-3 text-[9px] font-bold text-[#52627A]">
                            SEKOLAH
                          </th>
                          <th className="px-3 py-3 text-[9px] font-bold text-[#52627A]">
                            DOSEN
                          </th>
                          <th className="px-3 py-3 text-[9px] font-bold text-[#52627A]">
                            LOKASI KERJA DOSEN
                          </th>
                          <th className="px-3 py-3 text-[9px] font-bold text-[#52627A]">
                            NO SPD
                          </th>
                          <th className="px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                            AKSI
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {visibleSPD.length > 0 ? (
                          visibleSPD.map((item, index) => (
                            <tr
                              key={item.id}
                              className="border-b border-[#EDF1F7] last:border-0 hover:bg-[#FCFDFF]"
                            >
                              <td className="px-3 py-3.5 text-center text-[10px] text-[#465670]">
                                {(safeSPDPage - 1) * pageSize + index + 1}
                              </td>
                              <td className="px-3 py-3.5 text-[10px] text-[#465670]">
                                {item.tanggal}
                              </td>
                              <td className="px-3 py-3.5 text-[10px] text-[#465670]">
                                {item.prodi}
                              </td>
                              <td className="px-3 py-3.5 text-[10px] text-[#465670]">
                                {item.kelompok}
                              </td>
                              <td className="px-3 py-3.5 text-[10px] text-[#465670]">
                                {item.sekolah}
                              </td>
                              <td className="px-3 py-3.5 text-[10px] text-[#465670]">
                                {item.dosen}
                              </td>
                              <td className="px-3 py-3.5 text-[10px] text-[#465670]">
                                {item.lokasiDosen}
                              </td>
                              <td className="px-3 py-3.5 text-[10px] text-[#465670]">
                                {item.noSPD}
                              </td>
                              <td className="px-3 py-3.5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => openSPDForm(item)}
                                    title="Edit SPD"
                                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] text-[#3569F6] hover:bg-[#EEF4FF]"
                                  >
                                    <Pencil size={13} />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => deleteSPD(item.id)}
                                    title="Hapus SPD"
                                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#FFB8B8] text-red-500 hover:bg-red-50"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={9} className="px-4 py-12 text-center">
                              <div className="mx-auto flex max-w-[300px] flex-col items-center">
                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF] text-[#3569F6]">
                                  <FileText size={22} />
                                </div>
                                <p className="text-[11px] font-semibold text-[#52627A]">
                                  Belum ada data SPD
                                </p>
                                <p className="mt-1 text-[10px] text-[#91A0B5]">
                                  Tambahkan data SPD untuk periode ini.
                                </p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* PAGINATION SPD */}
                  <div className="flex items-center justify-between border-t border-[#E8EEF7] px-3 py-3">
                    <p className="text-[10px] text-[#8291A8]">
                      Menampilkan{' '}
                      {filteredSPD.length > 0
                        ? (safeSPDPage - 1) * pageSize + 1
                        : 0}
                      –{Math.min(safeSPDPage * pageSize, filteredSPD.length)}{' '}
                      dari {filteredSPD.length} data
                    </p>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={safeSPDPage === 1}
                        onClick={() =>
                          setSpdPage((current) => Math.max(1, current - 1))
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
                      >
                        <ChevronLeft size={13} />
                      </button>

                      <span className="px-2 text-[10px] text-[#52627A]">
                        {safeSPDPage} / {totalSPDPages}
                      </span>

                      <button
                        type="button"
                        disabled={safeSPDPage === totalSPDPages}
                        onClick={() =>
                          setSpdPage((current) =>
                            Math.min(totalSPDPages, current + 1),
                          )
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
                      >
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* FORM SPD DALAM MODAL YANG SAMA */}
            {modalView === 'form' && (
              <form
                onSubmit={saveSPD}
                className="min-h-0 flex-1 overflow-y-auto"
              >
                <div className="px-5 py-5 sm:px-7">
                  {/* INFORMASI PERIODE */}
                  <div className="mb-5 rounded-lg border border-[#B8CCFF] bg-[#F8FAFF] px-4 py-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8291A8]">
                      Periode Asistensi Mengajar
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-[#273750]">
                      {selectedPeriode.periode}
                    </p>
                    <p className="mt-1 text-[10px] text-[#71819B]">
                      {selectedPeriode.perihal}
                    </p>
                  </div>

                  <div className="mb-4 border-b border-[#E8EEF7] pb-3">
                    <h3 className="text-[12px] font-bold text-[#273750]">
                      Informasi Surat Perjalanan Dinas
                    </h3>
                    <p className="mt-1 text-[10px] text-[#8291A8]">
                      Lengkapi data SPD sesuai informasi perjalanan dinas.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
                    {/* PRODI */}
                    <div>
                      <label className="text-[10px] font-semibold text-[#43536B]">
                        Prodi <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={form.prodi}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            prodi: event.target.value,
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="">Pilih Prodi</option>
                        <option>Sistem Informasi</option>
                        <option>Pendidikan Teknik Informatika</option>
                        <option>Manajemen Informatika</option>
                        <option>Pendidikan Matematika</option>
                      </select>
                    </div>

                    {/* KELOMPOK */}
                    <div>
                      <label className="text-[10px] font-semibold text-[#43536B]">
                        Kelompok <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={form.kelompok}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            kelompok: event.target.value,
                          }))
                        }
                        placeholder="Masukkan kelompok"
                        className={inputClass}
                      />
                    </div>

                    {/* SEKOLAH */}
                    <div>
                      <label className="text-[10px] font-semibold text-[#43536B]">
                        Sekolah <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={form.sekolah}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            sekolah: event.target.value,
                          }))
                        }
                        placeholder="Masukkan nama sekolah"
                        className={inputClass}
                      />
                    </div>

                    {/* DOSEN */}
                    <div>
                      <label className="text-[10px] font-semibold text-[#43536B]">
                        Dosen <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={form.dosen}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            dosen: event.target.value,
                          }))
                        }
                        placeholder="Masukkan nama dosen"
                        className={inputClass}
                      />
                    </div>

                    {/* LOKASI DOSEN */}
                    <div>
                      <label className="text-[10px] font-semibold text-[#43536B]">
                        Lokasi Kerja Dosen{' '}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={form.lokasiDosen}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            lokasiDosen: event.target.value,
                          }))
                        }
                        placeholder="Masukkan lokasi kerja dosen"
                        className={inputClass}
                      />
                    </div>

                    {/* NO SPD */}
                    <div>
                      <label className="text-[10px] font-semibold text-[#43536B]">
                        No SPD <span className="text-red-500">*</span>
                      </label>
                      <input
                        value={form.noSPD}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            noSPD: event.target.value,
                          }))
                        }
                        placeholder="Masukkan nomor SPD"
                        className={inputClass}
                      />
                    </div>

                    {/* TANGGAL */}
                    <div>
                      <label className="text-[10px] font-semibold text-[#43536B]">
                        Tanggal <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={form.tanggal}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            tanggal: event.target.value,
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="mt-4 rounded-md border border-red-100 bg-red-50 px-3 py-2 text-[10px] text-red-600"
                    >
                      {error}
                    </p>
                  )}
                </div>

                {/* FOOTER FORM */}
                <div className="sticky bottom-0 flex items-center justify-between border-t border-[#E8EEF7] bg-white px-5 py-4 sm:px-7">
                  <button
                    type="button"
                    onClick={backToSPDList}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DCE5F1] px-3.5 text-[10px] font-semibold text-[#52627A] hover:bg-[#F4F7FC]"
                  >
                    <ArrowLeft size={14} />
                    Kembali
                  </button>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] hover:bg-slate-50"
                    >
                      Batal
                    </button>

                    <button
                      type="submit"
                      className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white hover:bg-blue-700"
                    >
                      <Check size={14} />
                      Simpan Data
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
