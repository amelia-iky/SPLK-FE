import { useMemo, useState, type FormEvent } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  ClipboardList,
  Trash,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

type StatusInstrumen = 'Aktif' | 'Tidak Aktif';
type TargetPenilai = 'Administrator' | 'Guru' | 'Dosen';

type Indikator = {
  id: number;
  nomorUrut: number;
  nilaiMaksimum: number;
  indikator: string;
};

type Instrumen = {
  id: number;
  nama: string;
  keterangan: string;
  khususProdi: string;
  prodiBerlawanan: string;
  targetPenilai: TargetPenilai[];
  status: StatusInstrumen;
  indikator: Indikator[];
};

type FormInstrumen = Omit<Instrumen, 'id'>;

const dataAwal: Instrumen[] = [
  {
    id: 1,
    nama: 'Instrumen Penilaian Guru',
    keterangan:
      'Penilaian terhadap kinerja mahasiswa selama kegiatan asistensi mengajar.',
    khususProdi: '',
    prodiBerlawanan: '',
    targetPenilai: ['Guru', 'Dosen'],
    status: 'Aktif',
    indikator: [
      {
        id: 1,
        nomorUrut: 1,
        nilaiMaksimum: 20,
        indikator: 'Kemampuan mengelola pembelajaran',
      },
      {
        id: 2,
        nomorUrut: 2,
        nilaiMaksimum: 30,
        indikator: 'Kemampuan menyampaikan materi',
      },
    ],
  },
  {
    id: 2,
    nama: 'Instrumen Penilaian Dosen',
    keterangan: 'Instrumen penilaian oleh dosen pembimbing.',
    khususProdi: '',
    prodiBerlawanan: '',
    targetPenilai: ['Dosen'],
    status: 'Aktif',
    indikator: [
      {
        id: 3,
        nomorUrut: 1,
        nilaiMaksimum: 25,
        indikator: 'Pelaksanaan program kerja',
      },
    ],
  },
  {
    id: 3,
    nama: 'Instrumen Khusus Prodi TP',
    keterangan:
      'Instrumen penilaian khusus untuk program studi Teknologi Pendidikan.',
    khususProdi: 'Teknologi Pendidikan (TP) (S1)',
    prodiBerlawanan: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    targetPenilai: ['Administrator', 'Dosen'],
    status: 'Tidak Aktif',
    indikator: [
      {
        id: 4,
        nomorUrut: 1,
        nilaiMaksimum: 40,
        indikator: 'Pengembangan media pembelajaran',
      },
    ],
  },
];

const formKosong: FormInstrumen = {
  nama: '',
  keterangan: '',
  khususProdi: '',
  prodiBerlawanan: '',
  targetPenilai: [],
  status: 'Aktif',
  indikator: [],
};

const daftarTarget: TargetPenilai[] = ['Administrator', 'Guru', 'Dosen'];

export default function InstrumenPenilaian() {
  const [dataInstrumen, setDataInstrumen] = useState<Instrumen[]>(dataAwal);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [modalForm, setModalForm] = useState(false);
  const [mode, setMode] = useState<'tambah' | 'edit'>('tambah');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<FormInstrumen>(formKosong);

  const [hapusTarget, setHapusTarget] = useState<Instrumen | null>(null);

  // FILTER DATA INSTRUMEN
  const dataFilter = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return dataInstrumen;

    return dataInstrumen.filter((item) =>
      [
        item.nama,
        item.keterangan,
        item.khususProdi,
        item.prodiBerlawanan,
        item.targetPenilai.join(' '),
        item.status,
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [search, dataInstrumen]);

  // PAGINATION
  const totalHalaman = Math.max(1, Math.ceil(dataFilter.length / itemsPerPage));

  // Menyesuaikan halaman secara otomatis tanpa useEffect
  const halamanAktif = Math.min(currentPage, totalHalaman);

  const dataHalaman = useMemo(() => {
    const awal = (halamanAktif - 1) * itemsPerPage;
    return dataFilter.slice(awal, awal + itemsPerPage);
  }, [dataFilter, halamanAktif]);

  const nomorAwal =
    dataFilter.length === 0 ? 0 : (halamanAktif - 1) * itemsPerPage + 1;

  const nomorAkhir = Math.min(halamanAktif * itemsPerPage, dataFilter.length);

  // BUKA MODAL TAMBAH
  const bukaModalTambah = () => {
    setMode('tambah');
    setSelectedId(null);
    setForm({
      ...formKosong,
      indikator: [],
      targetPenilai: [],
    });
    setModalForm(true);
  };

  // BUKA MODAL EDIT
  const bukaModalEdit = (item: Instrumen) => {
    setMode('edit');
    setSelectedId(item.id);
    setForm({
      nama: item.nama,
      keterangan: item.keterangan,
      khususProdi: item.khususProdi,
      prodiBerlawanan: item.prodiBerlawanan,
      targetPenilai: [...item.targetPenilai],
      status: item.status,
      indikator: item.indikator.map((indikator) => ({ ...indikator })),
    });
    setModalForm(true);
  };

  // PILIH TARGET PENILAI
  const ubahTargetPenilai = (target: TargetPenilai) => {
    setForm((prev) => ({
      ...prev,
      targetPenilai: prev.targetPenilai.includes(target)
        ? prev.targetPenilai.filter((item) => item !== target)
        : [...prev.targetPenilai, target],
    }));
  };

  // TAMBAH INDIKATOR
  const tambahIndikator = () => {
    setForm((prev) => ({
      ...prev,
      indikator: [
        ...prev.indikator,
        {
          id: Date.now(),
          nomorUrut: prev.indikator.length + 1,
          nilaiMaksimum: 0,
          indikator: '',
        },
      ],
    }));
  };

  // UBAH INDIKATOR
  const ubahIndikator = (
    id: number,
    field: keyof Indikator,
    value: string | number,
  ) => {
    setForm((prev) => ({
      ...prev,
      indikator: prev.indikator.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    }));
  };

  // HAPUS INDIKATOR
  const hapusIndikator = (id: number) => {
    setForm((prev) => ({
      ...prev,
      indikator: prev.indikator
        .filter((item) => item.id !== id)
        .map((item, index) => ({
          ...item,
          nomorUrut: index + 1,
        })),
    }));
  };

  // SIMPAN INSTRUMEN
  const simpanInstrumen = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (form.targetPenilai.length === 0) {
      alert('Pilih minimal satu target penilai.');
      return;
    }

    if (form.khususProdi && !form.prodiBerlawanan.trim()) {
      alert('Instrumen Prodi Berlawanan harus diisi.');
      return;
    }

    if (
      form.indikator.some(
        (item) => !item.indikator.trim() || item.nilaiMaksimum <= 0,
      )
    ) {
      alert('Lengkapi indikator dan nilai maksimum dengan benar.');
      return;
    }

    const dataForm: FormInstrumen = {
      ...form,
      indikator: form.indikator.map((item, index) => ({
        ...item,
        nomorUrut: index + 1,
      })),
    };

    if (mode === 'tambah') {
      const dataBaru: Instrumen = {
        id: Date.now(),
        ...dataForm,
      };

      setDataInstrumen((prev) => [...prev, dataBaru]);
      setCurrentPage(1);
    } else {
      setDataInstrumen((prev) =>
        prev.map((item) =>
          item.id === selectedId ? { ...item, ...dataForm } : item,
        ),
      );
    }

    setModalForm(false);
    setForm(formKosong);
  };

  // HAPUS INSTRUMEN
  const hapusInstrumen = () => {
    if (!hapusTarget) return;

    setDataInstrumen((prev) =>
      prev.filter((item) => item.id !== hapusTarget.id),
    );

    setHapusTarget(null);
  };

  const inputClass =
    'h-10 w-full rounded-md border border-[#B8CCFF] bg-[#F4F7FC] px-3 text-[11px] text-[#263957] outline-none transition placeholder:text-[#91A0B5] focus:border-[#3569F6] focus:bg-white';

  const labelClass = 'mb-1.5 block text-[11px] font-semibold text-[#263957]';

  const tombolModal =
    'inline-flex h-9 items-center justify-center gap-2 rounded-md px-4 text-[10px] font-semibold transition';

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1200px]">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Instrumen Penilaian
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola instrumen dan indikator penilaian Asistensi Mengajar.
          </p>
        </div>

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Instrumen Penilaian
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan kelola instrumen penilaian berdasarkan nama, keterangan,
              atau target penilai.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            {/* SEARCH */}
            <div className="flex h-9 w-full max-w-[520px] min-w-0 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari nama instrumen atau target penilai..."
                className="h-full min-w-0 flex-1 bg-transparent text-[11px] text-[#465670] outline-none placeholder:text-[#91A0B5]"
              />
            </div>

            {/* TOMBOL TAMBAH */}
            <div className="ml-auto flex shrink-0 items-center justify-end gap-2">
              <button
                type="button"
                onClick={bukaModalTambah}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-3.5 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]"
              >
                <Plus size={14} />
                Tambah Data
              </button>
            </div>
          </div>
        </div>

        {/* CARD TABEL */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-[1000px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[65px] whitespace-nowrap px-3 py-3 text-center text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                    No
                  </th>
                  <th className="whitespace-nowrap px-3 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                    Nama Instrumen
                  </th>
                  <th className="min-w-[220px] px-3 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                    Keterangan
                  </th>
                  <th className="min-w-[170px] px-3 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                    Target Penilai
                  </th>
                  <th className="whitespace-nowrap px-3 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                    Status
                  </th>
                  <th className="w-[110px] whitespace-nowrap px-3 py-3 text-center text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody>
                {dataHalaman.length > 0 ? (
                  dataHalaman.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF1F7] transition last:border-b-0 hover:bg-[#FCFDFF]"
                    >
                      <td className="whitespace-nowrap px-3 py-4 text-center text-[10px] text-[#8291A8]">
                        {nomorAwal + index}
                      </td>

                      <td className="whitespace-nowrap px-3 py-4 text-[10px] font-semibold text-[#465670]">
                        {item.nama}
                      </td>

                      <td className="px-3 py-4 text-[10px] leading-relaxed text-[#465670]">
                        {item.keterangan || '-'}
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {item.targetPenilai.map((target) => (
                            <span
                              key={target}
                              className="inline-flex rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[9px] font-semibold text-[#3569F6]"
                            >
                              {target}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3 py-4 text-[10px]">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                            item.status === 'Aktif'
                              ? 'bg-[#E8F7EF] text-[#219653]'
                              : 'bg-[#F1F3F6] text-[#7B8798]'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => bukaModalEdit(item)}
                            title="Edit"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Pencil size={13} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setHapusTarget(item)}
                            title="Hapus"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#F5CACA] text-[#E05252] transition hover:bg-[#FFF1F1]"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-[11px] text-[#8291A8]"
                    >
                      <ClipboardList
                        size={24}
                        className="mx-auto mb-2 opacity-50"
                      />
                      Data instrumen tidak ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* FOOTER DAN PAGINATION */}
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              <span className="font-semibold text-[#52627A]">
                {nomorAwal}-{nomorAkhir}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {dataFilter.length}
              </span>{' '}
              data instrumen
            </p>

            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={halamanAktif === 1}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE7F8] text-[#52627A] transition hover:bg-[#EEF4FF] disabled:cursor-not-allowed disabled:opacity-40"
                title="Halaman sebelumnya"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from(
                { length: totalHalaman },
                (_, index) => index + 1,
              ).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                    halamanAktif === page
                      ? 'bg-[#3569F6] text-white'
                      : 'border border-[#DCE7F8] text-[#52627A] hover:bg-[#EEF4FF]'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalHalaman, prev + 1))
                }
                disabled={halamanAktif === totalHalaman}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE7F8] text-[#52627A] transition hover:bg-[#EEF4FF] disabled:cursor-not-allowed disabled:opacity-40"
                title="Halaman selanjutnya"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* MODAL TAMBAH / EDIT */}
        {modalForm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-900/45 p-3 sm:p-5">
            <div className="my-auto w-full max-w-[650px] overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
              {/* HEADER MODAL */}
              <div className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
                <div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    {mode === 'tambah'
                      ? 'Tambah Instrumen Penilaian'
                      : 'Edit Instrumen Penilaian'}
                  </h2>
                  <p className="mt-1 text-[10px] text-[#71819B]">
                    Lengkapi informasi instrumen dan data indikator penilaian.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setModalForm(false)}
                  className="rounded-md p-1.5 text-[#8291A8] transition hover:bg-[#F1F4F8]"
                >
                  <X size={17} />
                </button>
              </div>

              <form onSubmit={simpanInstrumen}>
                <div className="max-h-[70vh] space-y-5 overflow-y-auto px-5 py-4">
                  {/* INFORMASI INSTRUMEN */}
                  <div className="space-y-3.5">
                    <h3 className="text-[12px] font-bold text-[#172943]">
                      Informasi Instrumen
                    </h3>

                    <div>
                      <label className={labelClass}>Nama Instrumen</label>
                      <input
                        type="text"
                        required
                        value={form.nama}
                        onChange={(event) =>
                          setForm({ ...form, nama: event.target.value })
                        }
                        placeholder="Masukkan nama instrumen"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Keterangan</label>
                      <textarea
                        rows={3}
                        value={form.keterangan}
                        onChange={(event) =>
                          setForm({ ...form, keterangan: event.target.value })
                        }
                        placeholder="Masukkan keterangan instrumen"
                        className="w-full rounded-md border border-[#B8CCFF] bg-[#F4F7FC] px-3 py-2.5 text-[11px] text-[#263957] outline-none transition placeholder:text-[#91A0B5] focus:border-[#3569F6] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Khusus Prodi (Hanya terlihat pada prodi yang dipilih)
                      </label>
                      <select
                        value={form.khususProdi}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            khususProdi: event.target.value,
                            prodiBerlawanan: '',
                          })
                        }
                        className={inputClass}
                      >
                        <option value="">Semua Prodi</option>
                        <option value="Teknologi Pendidikan (TP) (S1)">
                          Teknologi Pendidikan (TP) (S1)
                        </option>
                      </select>
                    </div>

                    {form.khususProdi && (
                      <div>
                        <label className={labelClass}>
                          Instrumen Prodi Berlawanan
                        </label>
                        <input
                          type="text"
                          required
                          value={form.prodiBerlawanan}
                          onChange={(event) =>
                            setForm({
                              ...form,
                              prodiBerlawanan: event.target.value,
                            })
                          }
                          placeholder="Masukkan instrumen prodi berlawanan"
                          className={inputClass}
                        />
                        <p className="mt-1 text-[9px] text-[#8291A8]">
                          Diisi jika pilihan Khusus Prodi digunakan.
                        </p>
                      </div>
                    )}

                    <div>
                      <label className={labelClass}>Status</label>
                      <select
                        value={form.status}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            status: event.target.value as StatusInstrumen,
                          })
                        }
                        className={inputClass}
                      >
                        <option value="Aktif">Aktif</option>
                        <option value="Tidak Aktif">Tidak Aktif</option>
                      </select>
                    </div>
                  </div>

                  {/* TARGET PENILAI */}
                  <div className="border-t border-[#E8EEF7] pt-4">
                    <h3 className="mb-2 text-[12px] font-bold text-[#172943]">
                      Target Penilai
                    </h3>
                    <p className="mb-3 text-[10px] text-[#71819B]">
                      Pilih satu atau lebih pihak yang dapat melakukan
                      penilaian.
                    </p>

                    <div className="flex flex-wrap gap-4">
                      {daftarTarget.map((target) => (
                        <label
                          key={target}
                          className="flex cursor-pointer items-center gap-2 text-[11px] text-[#52627A]"
                        >
                          <input
                            type="checkbox"
                            checked={form.targetPenilai.includes(target)}
                            onChange={() => ubahTargetPenilai(target)}
                            className="h-4 w-4 accent-[#3569F6]"
                          />
                          {target}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* DATA INDIKATOR */}
                  <div className="border-t border-[#E8EEF7] pt-4">
                    <div className="mb-1">
                      <h3 className="text-[12px] font-bold text-[#172943]">
                        Data Indikator Instrumen
                      </h3>
                      <p className="mt-1 text-[10px] leading-relaxed text-[#71819B]">
                        Berikut merupakan data indikator yang digunakan pada
                        Instrumen Penilaian Asistensi Mengajar.
                      </p>
                    </div>

                    <div className="mt-3 overflow-hidden rounded-lg border border-[#DCE7F8]">
                      <div className="grid grid-cols-[65px_110px_minmax(0,1fr)_45px] gap-2 bg-[#EEF4FF] px-3 py-2.5">
                        <span className="text-center text-[9px] font-bold uppercase text-[#52627A]">
                          Nomor Urut
                        </span>
                        <span className="text-center text-[9px] font-bold uppercase text-[#52627A]">
                          Nilai Maksimum
                        </span>
                        <span className="text-[9px] font-bold uppercase text-[#52627A]">
                          Indikator
                        </span>
                        <span className="text-center text-[9px] font-bold uppercase text-[#52627A]">
                          Aksi
                        </span>
                      </div>

                      {form.indikator.length > 0 ? (
                        form.indikator.map((item, index) => (
                          <div
                            key={item.id}
                            className="grid grid-cols-[65px_110px_minmax(0,1fr)_45px] items-center gap-2 border-t border-[#EDF1F7] px-3 py-2.5"
                          >
                            <span className="text-center text-[10px] text-[#52627A]">
                              {index + 1}
                            </span>

                            <input
                              type="number"
                              min="1"
                              required
                              value={item.nilaiMaksimum || ''}
                              onChange={(event) =>
                                ubahIndikator(
                                  item.id,
                                  'nilaiMaksimum',
                                  Number(event.target.value),
                                )
                              }
                              placeholder="Nilai"
                              className="h-9 w-full rounded-md border border-[#B8CCFF] bg-[#F4F7FC] px-2 text-center text-[10px] text-[#263957] outline-none focus:border-[#3569F6]"
                            />

                            <input
                              type="text"
                              required
                              value={item.indikator}
                              onChange={(event) =>
                                ubahIndikator(
                                  item.id,
                                  'indikator',
                                  event.target.value,
                                )
                              }
                              placeholder="Masukkan indikator"
                              className="h-9 w-full rounded-md border border-[#B8CCFF] bg-[#F4F7FC] px-2 text-[10px] text-[#263957] outline-none focus:border-[#3569F6]"
                            />

                            <button
                              type="button"
                              onClick={() => hapusIndikator(item.id)}
                              title="Hapus indikator"
                              className="mx-auto flex h-7 w-7 items-center justify-center rounded-md text-[#E05252] transition hover:bg-[#FFF1F1]"
                            >
                              <Trash size={13} />
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="border-t border-[#EDF1F7] px-3 py-6 text-center text-[10px] text-[#8291A8]">
                          Belum ada indikator. Klik tombol tambah indikator.
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={tambahIndikator}
                      className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-md border border-[#B8CCFF] px-3 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                    >
                      <Plus size={13} />
                      Tambah Indikator
                    </button>
                  </div>
                </div>

                {/* FOOTER MODAL */}
                <div className="flex justify-end gap-2 border-t border-[#E8EEF7] bg-[#FAFBFD] px-5 py-3">
                  <button
                    type="button"
                    onClick={() => setModalForm(false)}
                    className={`${tombolModal} border border-[#DCE4F0] text-[#64748B] hover:bg-white`}
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className={`${tombolModal} bg-[#3569F6] text-white hover:bg-[#2856D9]`}
                  >
                    <Save size={13} />
                    {mode === 'tambah' ? 'Simpan Data' : 'Simpan Perubahan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL KONFIRMASI HAPUS */}
        {hapusTarget && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/45 p-3 sm:p-5">
            <div className="w-full max-w-[360px] rounded-xl border border-[#DCE5F1] bg-white p-5 shadow-2xl">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF1F1] text-[#E05252]">
                <Trash2 size={18} />
              </div>

              <h2 className="text-center text-[14px] font-bold text-[#172943]">
                Hapus Instrumen?
              </h2>

              <p className="mt-2 text-center text-[11px] leading-relaxed text-[#71819B]">
                Apakah kamu yakin ingin menghapus instrumen{' '}
                <span className="font-semibold text-[#52627A]">
                  {hapusTarget.nama}
                </span>
                ?
              </p>

              <div className="mt-5 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setHapusTarget(null)}
                  className={`${tombolModal} border border-[#DCE4F0] text-[#64748B] hover:bg-[#F7F9FC]`}
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={hapusInstrumen}
                  className={`${tombolModal} bg-[#E05252] text-white hover:bg-[#C94040]`}
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
