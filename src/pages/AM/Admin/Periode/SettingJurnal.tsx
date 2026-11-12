import { useMemo, useState, type FormEvent } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  CalendarPlus,
  FileText,
  Save,
} from 'lucide-react';

type StatusJurnal = 'Aktif' | 'Tidak Aktif';

type Jurnal = {
  id: number;
  nama: string;
  tanggalBuka: string;
  tanggalTutup: string;
  status: StatusJurnal;
  diperbarui: string;
};

type FormJurnal = {
  nama: string;
  tanggalBuka: string;
  tanggalTutup: string;
  status: StatusJurnal;
};

const dataAwal: Jurnal[] = [
  {
    id: 1,
    nama: 'Jurnal Minggu 1',
    tanggalBuka: '2026-11-02',
    tanggalTutup: '2026-11-08',
    status: 'Aktif',
    diperbarui: '03 Nov 2026',
  },
  {
    id: 2,
    nama: 'Jurnal Minggu 2',
    tanggalBuka: '2026-11-09',
    tanggalTutup: '2026-11-15',
    status: 'Aktif',
    diperbarui: '03 Nov 2026',
  },
  {
    id: 3,
    nama: 'Jurnal Minggu 3',
    tanggalBuka: '2026-11-16',
    tanggalTutup: '2026-11-22',
    status: 'Tidak Aktif',
    diperbarui: '03 Nov 2026',
  },
];

const formKosong: FormJurnal = {
  nama: '',
  tanggalBuka: '',
  tanggalTutup: '',
  status: 'Aktif',
};

const formatTanggal = (tanggal: string) => {
  if (!tanggal) return '-';

  return new Date(`${tanggal}T00:00:00`).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const tanggalSekarang = () =>
  new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const formatTanggalInput = (tanggal: Date) => {
  const tahun = tanggal.getFullYear();
  const bulan = String(tanggal.getMonth() + 1).padStart(2, '0');
  const hari = String(tanggal.getDate()).padStart(2, '0');

  return `${tahun}-${bulan}-${hari}`;
};

export default function SettingJurnal() {
  const [dataJurnal, setDataJurnal] = useState<Jurnal[]>(dataAwal);
  const [search, setSearch] = useState('');

  const [modalForm, setModalForm] = useState(false);
  const [mode, setMode] = useState<'tambah' | 'edit'>('tambah');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<FormJurnal>(formKosong);

  const [modalGenerate, setModalGenerate] = useState(false);
  const [tanggalGenerateBuka, setTanggalGenerateBuka] = useState('');
  const [tanggalGenerateTutup, setTanggalGenerateTutup] = useState('');

  const [hapusTarget, setHapusTarget] = useState<Jurnal | null>(null);

  const dataFilter = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return dataJurnal;

    return dataJurnal.filter((item) =>
      [
        item.nama,
        item.tanggalBuka,
        item.tanggalTutup,
        item.status,
        formatTanggal(item.tanggalBuka),
        formatTanggal(item.tanggalTutup),
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [search, dataJurnal]);

  // BUKA MODAL TAMBAH
  const bukaModalTambah = () => {
    setMode('tambah');
    setSelectedId(null);
    setForm(formKosong);
    setModalForm(true);
  };

  // BUKA MODAL EDIT
  const bukaModalEdit = (item: Jurnal) => {
    setMode('edit');
    setSelectedId(item.id);
    setForm({
      nama: item.nama,
      tanggalBuka: item.tanggalBuka,
      tanggalTutup: item.tanggalTutup,
      status: item.status,
    });
    setModalForm(true);
  };

  // SIMPAN DATA JURNAL
  const simpanJurnal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (form.tanggalTutup < form.tanggalBuka) {
      alert(
        'Tanggal jurnal ditutup tidak boleh lebih awal dari tanggal dibuka.',
      );
      return;
    }

    if (mode === 'tambah') {
      const dataBaru: Jurnal = {
        id: Date.now(),
        ...form,
        diperbarui: tanggalSekarang(),
      };

      setDataJurnal((prev) => [...prev, dataBaru]);
    } else {
      setDataJurnal((prev) =>
        prev.map((item) =>
          item.id === selectedId
            ? { ...item, ...form, diperbarui: tanggalSekarang() }
            : item,
        ),
      );
    }

    setModalForm(false);
    setForm(formKosong);
  };

  // HAPUS DATA JURNAL
  const hapusJurnal = () => {
    if (!hapusTarget) return;

    setDataJurnal((prev) => prev.filter((item) => item.id !== hapusTarget.id));

    setHapusTarget(null);
  };

  // GENERATE JURNAL MINGGUAN
  const generateJurnal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (tanggalGenerateTutup < tanggalGenerateBuka) {
      alert('Tanggal tutup tidak boleh lebih awal dari tanggal buka.');
      return;
    }

    const tanggalMulai = new Date(`${tanggalGenerateBuka}T00:00:00`);
    const tanggalSelesai = new Date(`${tanggalGenerateTutup}T00:00:00`);

    const durasiHari =
      Math.floor(
        (tanggalSelesai.getTime() - tanggalMulai.getTime()) / 86400000,
      ) + 1;

    const jumlahMinggu = Math.ceil(durasiHari / 7);

    const nomorAwal =
      dataJurnal.reduce((terbesar, item) => {
        const cocok = item.nama.match(/Jurnal Minggu (\d+)/i);
        return cocok ? Math.max(terbesar, Number(cocok[1])) : terbesar;
      }, 0) + 1;

    const dataBaru: Jurnal[] = [];

    for (let i = 0; i < jumlahMinggu; i++) {
      const awalMinggu = new Date(tanggalMulai);
      awalMinggu.setDate(awalMinggu.getDate() + i * 7);

      const akhirMinggu = new Date(awalMinggu);
      akhirMinggu.setDate(akhirMinggu.getDate() + 6);

      if (akhirMinggu > tanggalSelesai) {
        akhirMinggu.setTime(tanggalSelesai.getTime());
      }

      dataBaru.push({
        id: Date.now() + i,
        nama: `Jurnal Minggu ${nomorAwal + i}`,
        tanggalBuka: formatTanggalInput(awalMinggu),
        tanggalTutup: formatTanggalInput(akhirMinggu),
        status: 'Aktif',
        diperbarui: tanggalSekarang(),
      });
    }

    setDataJurnal((prev) => [...prev, ...dataBaru]);
    setModalGenerate(false);
    setTanggalGenerateBuka('');
    setTanggalGenerateTutup('');
  };

  const inputClass =
    'h-10 w-full rounded-md border border-[#B8CCFF] bg-[#F4F7FC] px-3 text-[11px] text-[#263957] outline-none transition placeholder:text-[#91A0B5] focus:border-[#3569F6] focus:bg-white';

  const labelClass = 'mb-1.5 block text-[11px] font-semibold text-[#263957]';

  const tombolModal =
    'inline-flex h-9 items-center justify-center gap-2 rounded-md px-4 text-[10px] font-semibold transition';

  return (
    <div className="space-y-5">
      {/* JUDUL HALAMAN */}
      <div>
        <h1 className="text-[20px] font-bold text-[#263957]">Setting Jurnal</h1>
        <p className="mt-1 text-[11px] text-[#8291A8]">
          Kelola pengaturan periode dan jadwal jurnal mingguan.
        </p>
      </div>

      {/* CARD PENCARIAN */}
      <div className="rounded-xl border border-[#B8CCFF] bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-[13px] font-bold text-[#263957]">
            Pengaturan Jurnal Asistensi Mengajar
          </h2>
          <p className="mt-1 text-[10px] text-[#8291A8]">
            Cari dan kelola jadwal pembukaan serta penutupan jurnal mahasiswa.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-[420px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8291A8]"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama atau status jurnal..."
              className={`${inputClass} pl-10 pr-3`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={bukaModalTambah}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]"
            >
              <Plus size={14} />
              Tambah Data
            </button>

            <button
              type="button"
              onClick={() => setModalGenerate(true)}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-[#B8CCFF] bg-white px-4 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
            >
              <CalendarPlus size={14} />
              Generate Jurnal Mingguan
            </button>
          </div>
        </div>
      </div>

      {/* CARD TABEL */}
      <div className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead>
              <tr className="bg-[#F4F7FC]">
                <th className="w-[65px] whitespace-nowrap border-b border-[#E3EAF5] px-4 py-3 text-center text-[9px] font-bold uppercase text-[#71819B]">
                  No
                </th>
                <th className="whitespace-nowrap border-b border-[#E3EAF5] px-4 py-3 text-[9px] font-bold uppercase text-[#71819B]">
                  Nama Jurnal
                </th>
                <th className="whitespace-nowrap border-b border-[#E3EAF5] px-4 py-3 text-[9px] font-bold uppercase text-[#71819B]">
                  Jurnal Dibuka
                </th>
                <th className="whitespace-nowrap border-b border-[#E3EAF5] px-4 py-3 text-[9px] font-bold uppercase text-[#71819B]">
                  Jurnal Ditutup
                </th>
                <th className="whitespace-nowrap border-b border-[#E3EAF5] px-4 py-3 text-[9px] font-bold uppercase text-[#71819B]">
                  Status
                </th>
                <th className="whitespace-nowrap border-b border-[#E3EAF5] px-4 py-3 text-[9px] font-bold uppercase text-[#71819B]">
                  Diperbarui
                </th>
                <th className="w-[110px] whitespace-nowrap border-b border-[#E3EAF5] px-4 py-3 text-center text-[9px] font-bold uppercase text-[#71819B]">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {dataFilter.length > 0 ? (
                dataFilter.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#EDF1F7] transition hover:bg-[#F9FBFF]"
                  >
                    <td className="whitespace-nowrap px-4 py-4 text-center text-[10px] text-[#8291A8]">
                      {index + 1}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-[10px] font-semibold text-[#263957]">
                      {item.nama}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#52627A]">
                      {formatTanggal(item.tanggalBuka)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#52627A]">
                      {formatTanggal(item.tanggalTutup)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-[10px]">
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

                    <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#52627A]">
                      {item.diperbarui}
                    </td>

                    <td className="px-4 py-4">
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
                    colSpan={7}
                    className="px-5 py-12 text-center text-[11px] text-[#8291A8]"
                  >
                    <FileText size={24} className="mx-auto mb-2 opacity-50" />
                    Data jurnal tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* INFORMASI JUMLAH DATA */}
        <div className="border-t border-[#EDF1F7] px-4 py-3">
          <p className="text-[10px] text-[#8291A8]">
            Menampilkan {dataFilter.length} dari {dataJurnal.length} data jurnal
          </p>
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT */}
      {modalForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#17243B]/40 p-4">
          <div className="my-auto w-full max-w-[440px] overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E3EAF5] px-5 py-3.5">
              <div>
                <h2 className="text-[14px] font-bold text-[#263957]">
                  {mode === 'tambah'
                    ? 'Tambah Data Jurnal'
                    : 'Edit Data Jurnal'}
                </h2>
                <p className="mt-1 text-[10px] text-[#8291A8]">
                  Lengkapi informasi pengaturan jurnal.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalForm(false)}
                className="rounded-md p-1.5 text-[#8291A8] hover:bg-[#F1F4F8]"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={simpanJurnal}>
              <div className="space-y-3.5 px-5 py-4">
                <div>
                  <label className={labelClass}>Nama Jurnal</label>
                  <input
                    type="text"
                    required
                    value={form.nama}
                    onChange={(event) =>
                      setForm({ ...form, nama: event.target.value })
                    }
                    placeholder="Contoh: Jurnal Minggu 1"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Jurnal Dibuka</label>
                  <input
                    type="date"
                    required
                    value={form.tanggalBuka}
                    onChange={(event) =>
                      setForm({ ...form, tanggalBuka: event.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Jurnal Ditutup</label>
                  <input
                    type="date"
                    required
                    min={form.tanggalBuka || undefined}
                    value={form.tanggalTutup}
                    onChange={(event) =>
                      setForm({ ...form, tanggalTutup: event.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Status</label>
                  <select
                    value={form.status}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        status: event.target.value as StatusJurnal,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Tidak Aktif">Tidak Aktif</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#E3EAF5] bg-[#FAFBFD] px-5 py-3">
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

      {/* MODAL GENERATE JURNAL MINGGUAN */}
      {modalGenerate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#17243B]/40 p-4">
          <div className="my-auto w-full max-w-[440px] overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E3EAF5] px-5 py-3.5">
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <CalendarPlus size={16} className="text-[#3569F6]" />
                  <h2 className="text-[14px] font-bold text-[#263957]">
                    Generate Jurnal Mingguan
                  </h2>
                </div>
                <p className="text-[10px] text-[#8291A8]">
                  Atur rentang tanggal untuk membuat jurnal mingguan.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalGenerate(false)}
                className="rounded-md p-1.5 text-[#8291A8] hover:bg-[#F1F4F8]"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={generateJurnal}>
              <div className="space-y-3.5 px-5 py-4">
                <div className="rounded-md border border-[#B8CCFF] bg-[#F4F7FC] p-3">
                  <p className="text-[11px] font-semibold text-[#3569F6]">
                    Pilih Rentang Tanggal Jurnal (Buka - Tutup)
                  </p>
                  <p className="mt-1 text-[10px] leading-relaxed text-[#8291A8]">
                    Rentang tanggal akan dibagi menjadi beberapa jurnal dengan
                    periode maksimal tujuh hari.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>Tanggal Jurnal Dibuka</label>
                  <input
                    type="date"
                    required
                    value={tanggalGenerateBuka}
                    onChange={(event) =>
                      setTanggalGenerateBuka(event.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Tanggal Jurnal Ditutup</label>
                  <input
                    type="date"
                    required
                    min={tanggalGenerateBuka || undefined}
                    value={tanggalGenerateTutup}
                    onChange={(event) =>
                      setTanggalGenerateTutup(event.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#E3EAF5] bg-[#FAFBFD] px-5 py-3">
                <button
                  type="button"
                  onClick={() => setModalGenerate(false)}
                  className={`${tombolModal} border border-[#DCE4F0] text-[#64748B] hover:bg-white`}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className={`${tombolModal} bg-[#3569F6] text-white hover:bg-[#2856D9]`}
                >
                  <CalendarPlus size={13} />
                  Generate Jurnal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS */}
      {hapusTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#17243B]/40 p-4">
          <div className="w-full max-w-[360px] rounded-xl bg-white p-5 shadow-xl">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF1F1] text-[#E05252]">
              <Trash2 size={18} />
            </div>

            <h2 className="text-center text-[14px] font-bold text-[#263957]">
              Hapus Data Jurnal?
            </h2>

            <p className="mt-2 text-center text-[11px] leading-relaxed text-[#8291A8]">
              Apakah kamu yakin ingin menghapus{' '}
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
                onClick={hapusJurnal}
                className={`${tombolModal} bg-[#E05252] text-white hover:bg-[#C94040]`}
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
