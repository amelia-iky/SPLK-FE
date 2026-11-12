import { useMemo, useState } from 'react';
import {
  Search,
  Download,
  ChevronDown,
  Pencil,
  X,
  Save,
  Users,
  CheckCircle2,
} from 'lucide-react';

type PembimbingItem = {
  id: number;
  nama: string;
  nim: string;
  tempatKuliah: string;
  sekolah: string;
  kecamatan: string;
  kabupaten: string;
  pembimbing: string;
  kepalaSekolah: string;
  guruPamong: string;
};

const dataAwal: PembimbingItem[] = [
  {
    id: 1,
    nama: 'Dummy16440',
    nim: '8100016440',
    tempatKuliah: 'Singaraja',
    sekolah: 'SMK Negeri 1 Singaraja',
    kecamatan: 'Singaraja',
    kabupaten: 'Buleleng',
    pembimbing: 'Dr. I Made Suardana, M.Pd.',
    kepalaSekolah: 'I Wayan Sujana, S.Pd.',
    guruPamong: 'Ni Luh Putu Sari, S.Pd.',
  },
  {
    id: 2,
    nama: 'Dummy17965',
    nim: '8100017965',
    tempatKuliah: 'Singaraja',
    sekolah: 'SMK Negeri 1 Singaraja',
    kecamatan: 'Singaraja',
    kabupaten: 'Buleleng',
    pembimbing: 'Dr. I Made Suardana, M.Pd.',
    kepalaSekolah: 'I Wayan Sujana, S.Pd.',
    guruPamong: 'Ni Luh Putu Sari, S.Pd.',
  },
  {
    id: 3,
    nama: 'Dummy19357',
    nim: '8100019357',
    tempatKuliah: 'Singaraja',
    sekolah: 'SD Negeri 2 Sari Mekar',
    kecamatan: 'Buleleng',
    kabupaten: 'Buleleng',
    pembimbing: '',
    kepalaSekolah: 'I Ketut Sudiarta, S.Pd.',
    guruPamong: '',
  },
  {
    id: 4,
    nama: 'Dummy20286',
    nim: '8100020286',
    tempatKuliah: 'Singaraja',
    sekolah: 'SMAN 4 Singaraja',
    kecamatan: 'Singaraja',
    kabupaten: 'Buleleng',
    pembimbing: 'Dr. Ni Made Purnami, M.Pd.',
    kepalaSekolah: 'I Made Suardika, S.Pd.',
    guruPamong: 'Ni Komang Ariani, S.Pd.',
  },
  {
    id: 5,
    nama: 'Dummy20483',
    nim: '8100020483',
    tempatKuliah: 'Singaraja',
    sekolah: 'SMK Negeri 1 Gerokgak',
    kecamatan: 'Gerokgak',
    kabupaten: 'Buleleng',
    pembimbing: '',
    kepalaSekolah: '',
    guruPamong: '',
  },
];

const daftarPembimbing = [
  'Dr. I Made Suardana, M.Pd.',
  'Dr. Ni Made Purnami, M.Pd.',
  'Dr. Ketut Sudiarta, M.Pd.',
  'Dr. Komang Adnyana, M.Pd.',
];

export default function PembimbingAM() {
  const [data, setData] = useState<PembimbingItem[]>(dataAwal);
  const [search, setSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [dataEdit, setDataEdit] = useState<PembimbingItem | null>(null);
  const [pesan, setPesan] = useState('');

  const dataFilter = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return data;

    return data.filter((item) =>
      [
        item.nama,
        item.nim,
        item.tempatKuliah,
        item.sekolah,
        item.kecamatan,
        item.kabupaten,
        item.pembimbing,
        item.kepalaSekolah,
        item.guruPamong,
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [data, search]);

  const bukaEdit = (item: PembimbingItem) => {
    setDataEdit({ ...item });
    setModalOpen(true);
    setPesan('');
  };

  const simpanEdit = () => {
    if (!dataEdit) return;

    setData((current) =>
      current.map((item) => (item.id === dataEdit.id ? dataEdit : item)),
    );

    setModalOpen(false);
    setDataEdit(null);
    setPesan('Data pembimbing berhasil diperbarui.');
  };

  const unduhPemetaan = (sudahMemilikiPembimbing: boolean) => {
    const hasil = data.filter((item) =>
      sudahMemilikiPembimbing
        ? item.pembimbing.trim() !== ''
        : item.pembimbing.trim() === '',
    );

    const header = [
      'Nama',
      'NIM',
      'Tempat Kuliah',
      'Sekolah',
      'Kecamatan',
      'Kabupaten',
      'Pembimbing',
      'Kepala Sekolah',
      'Guru Pamong',
    ];

    const rows = hasil.map((item) => [
      item.nama,
      item.nim,
      item.tempatKuliah,
      item.sekolah,
      item.kecamatan,
      item.kabupaten,
      item.pembimbing,
      item.kepalaSekolah,
      item.guruPamong,
    ]);

    const csv = [header, ...rows]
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
    link.download = sudahMemilikiPembimbing
      ? 'pemetaan-peserta-sudah-memiliki-pembimbing.csv'
      : 'pemetaan-peserta-belum-memiliki-pembimbing.csv';

    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setDropdownOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* JUDUL HALAMAN */}
      <div>
        <h1 className="text-[20px] font-bold text-[#263957]">
          Daftar Pembimbing
        </h1>
        <p className="mt-1 text-[11px] text-[#8291A8]">
          Kelola pemetaan pembimbing, kepala sekolah, dan guru pamong peserta
          Asistensi Mengajar.
        </p>
      </div>

      {/* CARD PENCARIAN */}
      <div className="rounded-xl border border-[#B8CCFF] bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-[13px] font-bold text-[#263957]">
            Data Pembimbing
          </h2>
          <p className="mt-1 text-[10px] text-[#8291A8]">
            Cari dan kelola pemetaan pembimbing peserta pada periode ini.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-[430px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8291A8]"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama, NIM, sekolah, atau pembimbing..."
              className="h-10 w-full rounded-md border border-[#B8CCFF] bg-[#F4F7FC] pl-10 pr-3 text-[11px] text-[#263957] outline-none transition placeholder:text-[#91A0B5] focus:border-[#3569F6] focus:bg-white"
            />
          </div>

          {/* DROPDOWN UNDUH */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setDropdownOpen((current) => !current)}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2856D9] sm:w-auto"
            >
              <Download size={14} />
              Unduh Pemetaan Pembimbing
              <ChevronDown size={14} />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 top-12 z-30 w-full min-w-[235px] overflow-hidden rounded-lg border border-[#DCE5F1] bg-white py-1 shadow-lg sm:w-[245px]">
                <button
                  type="button"
                  onClick={() => unduhPemetaan(true)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-[10px] text-[#263957] transition hover:bg-[#F0F5FF]"
                >
                  <CheckCircle2 size={15} className="text-[#269653]" />
                  Sudah Memiliki Pembimbing
                </button>

                <button
                  type="button"
                  onClick={() => unduhPemetaan(false)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-[10px] text-[#263957] transition hover:bg-[#F0F5FF]"
                >
                  <Users size={15} className="text-[#8291A8]" />
                  Belum Memiliki Pembimbing
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* NOTIFIKASI */}
      {pesan && (
        <div className="flex items-center gap-2 rounded-lg border border-[#B7E4C7] bg-[#F0FBF4] px-4 py-3 text-[10px] text-[#23834B]">
          <CheckCircle2 size={15} />
          {pesan}
        </div>
      )}

      {/* CARD TABEL */}
      <div className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead>
              <tr className="bg-[#F4F7FC]">
                {[
                  'No',
                  'Nama (NIM)',
                  'Tempat Kuliah',
                  'Sekolah (Kec, Kab)',
                  'Pembimbing',
                  'Kepala Sekolah',
                  'Guru Pamong',
                  'Aksi',
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap border-b border-[#E3EAF5] px-4 py-3 text-[9px] font-bold uppercase text-[#71819B]"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {dataFilter.length > 0 ? (
                dataFilter.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#EDF1F7] transition hover:bg-[#F9FBFF]"
                  >
                    <td className="px-4 py-4 text-[10px] text-[#8291A8]">
                      {index + 1}
                    </td>

                    <td className="px-4 py-4">
                      <p className="whitespace-nowrap text-[10px] font-semibold text-[#263957]">
                        {item.nama}
                      </p>
                      <p className="mt-1 text-[9px] text-[#8291A8]">
                        {item.nim}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-[10px] text-[#52627A]">
                      {item.tempatKuliah}
                    </td>

                    <td className="px-4 py-4">
                      <p className="text-[10px] font-medium text-[#263957]">
                        {item.sekolah}
                      </p>
                      <p className="mt-1 text-[9px] text-[#8291A8]">
                        {item.kecamatan}, {item.kabupaten}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-[10px] text-[#52627A]">
                      {item.pembimbing || (
                        <span className="text-[#C08A3E]">Belum ditentukan</span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-[10px] text-[#52627A]">
                      {item.kepalaSekolah || (
                        <span className="text-[#C08A3E]">Belum ditentukan</span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-[10px] text-[#52627A]">
                      {item.guruPamong || (
                        <span className="text-[#C08A3E]">Belum ditentukan</span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => bukaEdit(item)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                      >
                        <Pencil size={12} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-[11px] text-[#8291A8]"
                  >
                    Data peserta tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL EDIT */}
      {modalOpen && dataEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172B4D]/40 p-4">
          <div className="max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div>
                <h2 className="text-[14px] font-bold text-[#263957]">
                  Edit Pemetaan Pembimbing
                </h2>
                <p className="mt-1 text-[10px] text-[#8291A8]">
                  Perbarui data penugasan peserta.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#8291A8] transition hover:bg-[#F1F4F9] hover:text-[#263957]"
                aria-label="Tutup modal"
              >
                <X size={17} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-lg bg-[#F4F7FC] p-3">
                <p className="text-[10px] font-semibold text-[#263957]">
                  {dataEdit.nama}
                </p>
                <p className="mt-1 text-[9px] text-[#8291A8]">
                  {dataEdit.nim} · {dataEdit.sekolah}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
                  Tempat Kuliah
                </label>
                <input
                  type="text"
                  value={dataEdit.tempatKuliah}
                  onChange={(event) =>
                    setDataEdit({
                      ...dataEdit,
                      tempatKuliah: event.target.value,
                    })
                  }
                  placeholder="Masukkan tempat kuliah"
                  className="h-10 w-full rounded-md border border-[#DCE5F1] px-3 text-[11px] text-[#263957] outline-none focus:border-[#3569F6]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
                  Sekolah
                </label>
                <input
                  type="text"
                  value={dataEdit.sekolah}
                  onChange={(event) =>
                    setDataEdit({
                      ...dataEdit,
                      sekolah: event.target.value,
                    })
                  }
                  placeholder="Masukkan nama sekolah"
                  className="h-10 w-full rounded-md border border-[#DCE5F1] px-3 text-[11px] text-[#263957] outline-none focus:border-[#3569F6]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
                  Pembimbing
                </label>
                <select
                  value={dataEdit.pembimbing}
                  onChange={(event) =>
                    setDataEdit({
                      ...dataEdit,
                      pembimbing: event.target.value,
                    })
                  }
                  className="h-10 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[11px] text-[#263957] outline-none focus:border-[#3569F6]"
                >
                  <option value="">Pilih pembimbing</option>
                  {daftarPembimbing.map((nama) => (
                    <option key={nama} value={nama}>
                      {nama}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
                  Kepala Sekolah
                </label>
                <input
                  type="text"
                  value={dataEdit.kepalaSekolah}
                  onChange={(event) =>
                    setDataEdit({
                      ...dataEdit,
                      kepalaSekolah: event.target.value,
                    })
                  }
                  placeholder="Masukkan nama kepala sekolah"
                  className="h-10 w-full rounded-md border border-[#DCE5F1] px-3 text-[11px] text-[#263957] outline-none focus:border-[#3569F6]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
                  Guru Pamong
                </label>
                <input
                  type="text"
                  value={dataEdit.guruPamong}
                  onChange={(event) =>
                    setDataEdit({
                      ...dataEdit,
                      guruPamong: event.target.value,
                    })
                  }
                  placeholder="Masukkan nama guru pamong"
                  className="h-10 w-full rounded-md border border-[#DCE5F1] px-3 text-[11px] text-[#263957] outline-none focus:border-[#3569F6]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E8EEF7] px-5 py-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#71819B] transition hover:bg-[#F4F7FC]"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={simpanEdit}
                className="inline-flex h-9 items-center gap-2 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]"
              >
                <Save size={13} />
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
