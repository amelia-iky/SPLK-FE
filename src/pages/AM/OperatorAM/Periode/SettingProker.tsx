import { useMemo, useState, type FormEvent } from 'react';
import { Search, Plus, Pencil, Trash2, X, FileText, Save } from 'lucide-react';

type StatusProker = 'Aktif' | 'Tidak Aktif';

type Proker = {
  id: number;
  nama: string;
  tanggalBuka: string;
  tanggalTutup: string;
  status: StatusProker;
  diperbarui: string;
};

type FormProker = {
  nama: string;
  tanggalBuka: string;
  tanggalTutup: string;
  status: StatusProker;
};

const dataAwal: Proker[] = [
  {
    id: 1,
    nama: 'Program Kerja Minggu 1',
    tanggalBuka: '2026-11-02',
    tanggalTutup: '2026-11-08',
    status: 'Aktif',
    diperbarui: '03 Nov 2026',
  },
  {
    id: 2,
    nama: 'Program Kerja Minggu 2',
    tanggalBuka: '2026-11-09',
    tanggalTutup: '2026-11-15',
    status: 'Aktif',
    diperbarui: '03 Nov 2026',
  },
  {
    id: 3,
    nama: 'Program Kerja Minggu 3',
    tanggalBuka: '2026-11-16',
    tanggalTutup: '2026-11-22',
    status: 'Tidak Aktif',
    diperbarui: '03 Nov 2026',
  },
];

const formKosong: FormProker = {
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

export default function SettingProker() {
  const [dataProker, setDataProker] = useState<Proker[]>(dataAwal);
  const [search, setSearch] = useState('');

  const [modalForm, setModalForm] = useState(false);
  const [mode, setMode] = useState<'tambah' | 'edit'>('tambah');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<FormProker>(formKosong);

  const [hapusTarget, setHapusTarget] = useState<Proker | null>(null);

  // FILTER DATA
  const dataFilter = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return dataProker;

    return dataProker.filter((item) =>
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
  }, [search, dataProker]);

  // BUKA MODAL TAMBAH
  const bukaModalTambah = () => {
    setMode('tambah');
    setSelectedId(null);
    setForm(formKosong);
    setModalForm(true);
  };

  // BUKA MODAL EDIT
  const bukaModalEdit = (item: Proker) => {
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

  // SIMPAN DATA PROKER
  const simpanProker = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (form.tanggalTutup < form.tanggalBuka) {
      alert(
        'Tanggal Proker ditutup tidak boleh lebih awal dari tanggal dibuka.',
      );
      return;
    }

    if (mode === 'tambah') {
      const dataBaru: Proker = {
        id: Date.now(),
        ...form,
        diperbarui: tanggalSekarang(),
      };

      setDataProker((prev) => [...prev, dataBaru]);
    } else {
      setDataProker((prev) =>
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

  // HAPUS DATA PROKER
  const hapusProker = () => {
    if (!hapusTarget) return;

    setDataProker((prev) => prev.filter((item) => item.id !== hapusTarget.id));

    setHapusTarget(null);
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
        <h1 className="text-[20px] font-bold text-[#263957]">Setting Proker</h1>
        <p className="mt-1 text-[11px] text-[#8291A8]">
          Kelola pengaturan periode pembukaan dan penutupan program kerja
          mahasiswa.
        </p>
      </div>

      {/* CARD PENCARIAN */}
      <div className="rounded-xl border border-[#B8CCFF] bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-[13px] font-bold text-[#263957]">
            Pengaturan Program Kerja
          </h2>
          <p className="mt-1 text-[10px] text-[#8291A8]">
            Cari dan kelola jadwal program kerja Asistensi Mengajar.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* SEARCH */}
          <div className="relative w-full sm:max-w-[420px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8291A8]"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama atau status proker..."
              className={`${inputClass} pl-10 pr-3`}
            />
          </div>

          {/* TOMBOL TAMBAH DATA */}
          <button
            type="button"
            onClick={bukaModalTambah}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]"
          >
            <Plus size={14} />
            Tambah Data
          </button>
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
                  Nama Proker
                </th>
                <th className="whitespace-nowrap border-b border-[#E3EAF5] px-4 py-3 text-[9px] font-bold uppercase text-[#71819B]">
                  Proker Dibuka
                </th>
                <th className="whitespace-nowrap border-b border-[#E3EAF5] px-4 py-3 text-[9px] font-bold uppercase text-[#71819B]">
                  Proker Ditutup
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
                            : 'bg-[#f3e7e7] text-[#e71010]'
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
                    Data proker tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* INFORMASI JUMLAH DATA */}
        <div className="border-t border-[#EDF1F7] px-4 py-3">
          <p className="text-[10px] text-[#8291A8]">
            Menampilkan {dataFilter.length} dari {dataProker.length} data proker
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
                    ? 'Tambah Data Proker'
                    : 'Edit Data Proker'}
                </h2>
                <p className="mt-1 text-[10px] text-[#8291A8]">
                  Lengkapi informasi pengaturan program kerja.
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

            <form onSubmit={simpanProker}>
              <div className="space-y-3.5 px-5 py-4">
                <div>
                  <label className={labelClass}>Nama Proker</label>
                  <input
                    type="text"
                    required
                    value={form.nama}
                    onChange={(event) =>
                      setForm({ ...form, nama: event.target.value })
                    }
                    placeholder="Masukkan nama program kerja"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Proker Dibuka</label>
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
                  <label className={labelClass}>Proker Ditutup</label>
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
                        status: event.target.value as StatusProker,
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

      {/* MODAL KONFIRMASI HAPUS */}
      {hapusTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#17243B]/40 p-4">
          <div className="w-full max-w-[360px] rounded-xl bg-white p-5 shadow-xl">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF1F1] text-[#E05252]">
              <Trash2 size={18} />
            </div>

            <h2 className="text-center text-[14px] font-bold text-[#263957]">
              Hapus Data Proker?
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
                onClick={hapusProker}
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
