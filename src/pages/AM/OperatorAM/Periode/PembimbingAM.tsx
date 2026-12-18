import {
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  Pencil,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { pendaftaranService } from '../../../../services';
import { setDummyFallbackStatus } from '../../../../services/api';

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

const parsePembimbing = (value: string): string[] =>
  value
    .split(';')
    .map((v) => v.trim())
    .filter(Boolean);

export default function PembimbingAM() {
  const [data, setData] = useState<PembimbingItem[]>(dataAwal);
  const [search, setSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [dataEdit, setDataEdit] = useState<PembimbingItem | null>(null);
  const [pembimbingTerpilih, setPembimbingTerpilih] = useState<string[]>([]);
  const [cariPembimbing, setCariPembimbing] = useState('');
  const [pesan, setPesan] = useState('');
  const [isFallback, setIsFallback] = useState(true);

  const loadPembimbing = useCallback(async (isActive: () => boolean) => {
    try {
      const res = await pendaftaranService.list({
        jenis_program: 'asistensi_mengajar',
        limit: 100,
      });

      if (!isActive()) return;

      if (!res.data || res.data.length === 0) {
        setData(dataAwal);
        setIsFallback(true);
        setDummyFallbackStatus(
          true,
          'Menampilkan data dummy dari FE karena data pendaftaran Asistensi Mengajar di BE kosong.',
        );
        return;
      }

      const mapped = await Promise.all(
        res.data.map(async (item) => {
          const detail = await pendaftaranService
            .getById(item.id)
            .catch(() => null);
          const kota = detail?.tempat_program?.kota || '-';

          return {
            id: item.id,
            nama: detail?.mahasiswa.nama || item.nama_mahasiswa || '-',
            nim: detail?.mahasiswa.nim || item.nim_mahasiswa || '-',
            tempatKuliah: kota,
            sekolah: detail?.tempat_program?.nama || '-',
            kecamatan: kota,
            kabupaten: kota,
            pembimbing: detail?.dosen_pembimbing?.nama || '',
            kepalaSekolah: '',
            guruPamong: detail?.pembimbing_lapangan?.nama || '',
          } satisfies PembimbingItem;
        }),
      );

      if (!isActive()) return;

      setData(mapped);
      setIsFallback(false);
      setDummyFallbackStatus(false);
    } catch {
      if (!isActive()) return;
      setData(dataAwal);
      setIsFallback(true);
      setDummyFallbackStatus(
        true,
        'Menampilkan data dummy dari FE karena gagal memuat pemetaan pembimbing dari BE.',
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return loadPembimbing(() => active);
    });
    return () => {
      active = false;
      setDummyFallbackStatus(false);
    };
  }, [loadPembimbing]);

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

  const opsiPembimbingTersedia = useMemo(() => {
    const keyword = cariPembimbing.toLowerCase().trim();
    return daftarPembimbing.filter(
      (nama) =>
        !pembimbingTerpilih.includes(nama) &&
        (!keyword || nama.toLowerCase().includes(keyword)),
    );
  }, [cariPembimbing, pembimbingTerpilih]);

  const bukaEdit = (item: PembimbingItem) => {
    setDataEdit({ ...item });
    setPembimbingTerpilih(parsePembimbing(item.pembimbing).slice(0, 3));
    setCariPembimbing('');
    setModalOpen(true);
    setPesan('');
  };

  const tambahPembimbing = (nama?: string) => {
    const target = (nama ?? cariPembimbing).trim();
    if (!target || pembimbingTerpilih.length >= 3) return;
    if (pembimbingTerpilih.includes(target)) return;

    setPembimbingTerpilih((prev) => [...prev, target]);
    setCariPembimbing('');
  };

  const hapusPembimbing = (nama: string) => {
    setPembimbingTerpilih((prev) => prev.filter((item) => item !== nama));
  };

  const simpanEdit = () => {
    if (!dataEdit) return;

    const updatedItem: PembimbingItem = {
      ...dataEdit,
      pembimbing: pembimbingTerpilih.join('; '),
    };

    setData((current) =>
      current.map((item) => (item.id === updatedItem.id ? updatedItem : item)),
    );

    setModalOpen(false);
    setDataEdit(null);
    setPembimbingTerpilih([]);
    setPesan(
      isFallback
        ? 'Data pembimbing diperbarui secara lokal (endpoint simpan pemetaan BE belum terhubung).'
        : 'Data pembimbing berhasil diperbarui di tampilan.',
    );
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
        <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#263957]">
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
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8EA3C0]"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama, NIM, sekolah, atau pembimbing..."
              className="h-10 w-full rounded-md border border-[#B8CCFF] bg-[#E7F0FC] pl-10 pr-3 text-[11px] text-[#34445E] outline-none transition placeholder:text-[#91A4BF] focus:border-[#3569F6] focus:bg-white"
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
              <div className="absolute right-0 top-12 z-30 w-full min-w-[235px] overflow-hidden rounded-lg border border-[#DCE5F1] bg-white py-1 shadow-lg sm:w-61.25">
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
          <table className="w-full min-w-262.5 border-collapse text-left">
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
                dataFilter.map((item, index) => {
                  const listPembimbing = parsePembimbing(item.pembimbing);

                  return (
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
                        {listPembimbing.length > 0 ? (
                          <div className="space-y-1">
                            {listPembimbing.map((p, pIdx) => (
                              <div key={`${item.id}-p-${pIdx}`}>
                                {listPembimbing.length > 1
                                  ? `${pIdx + 1}. ${p}`
                                  : p}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[#C08A3E]">
                            Belum ditentukan
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4 text-[10px] text-[#52627A]">
                        {item.kepalaSekolah || (
                          <span className="text-[#C08A3E]">
                            Belum ditentukan
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4 text-[10px] text-[#52627A]">
                        {item.guruPamong || (
                          <span className="text-[#C08A3E]">
                            Belum ditentukan
                          </span>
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
                  );
                })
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
          <div className="max-h-[90vh] w-full max-w-140 overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <Pencil size={17} />
                </div>
                <div>
                  <h2 className="text-[14px] font-bold text-[#263957]">
                    Edit Pemetaan Pembimbing
                  </h2>
                  <p className="mt-1 text-[10px] text-[#8291A8]">
                    Perbarui data penugasan peserta.
                  </p>
                </div>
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
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-[10px] font-semibold text-[#52627A]">
                    Pembimbing (Maksimal 3)
                  </label>
                  <span className="text-[10px] font-semibold text-[#3569F6]">
                    {pembimbingTerpilih.length}/3 dipilih
                  </span>
                </div>

                {/* SATU FORM UNTUK CARI & TAMBAH PEMBIMBING */}
                <div className="space-y-2 rounded-lg border border-[#DCE5F1] bg-[#F8FAFD] p-3">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search
                        size={14}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8EA3C0]"
                      />
                      <input
                        type="text"
                        value={cariPembimbing}
                        onChange={(event) =>
                          setCariPembimbing(event.target.value)
                        }
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault();
                            tambahPembimbing();
                          }
                        }}
                        placeholder={
                          pembimbingTerpilih.length >= 3
                            ? 'Maksimal 3 pembimbing sudah dipilih'
                            : 'Cari atau ketik nama pembimbing...'
                        }
                        disabled={pembimbingTerpilih.length >= 3}
                        className="h-9 w-full rounded-md border border-[#DCE5F1] bg-white pl-9 pr-3 text-[11px] text-[#263957] outline-none focus:border-[#3569F6] disabled:bg-slate-100"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => tambahPembimbing()}
                      disabled={
                        !cariPembimbing.trim() || pembimbingTerpilih.length >= 3
                      }
                      className="inline-flex h-9 items-center gap-1 rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2856D9] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus size={13} />
                      Tambah
                    </button>
                  </div>

                  {cariPembimbing.trim() &&
                    pembimbingTerpilih.length < 3 &&
                    opsiPembimbingTersedia.length > 0 && (
                      <div className="max-h-32 space-y-1 overflow-y-auto rounded-md border border-[#DCE5F1] bg-white p-1.5">
                        {opsiPembimbingTersedia.map((nama) => (
                          <button
                            key={nama}
                            type="button"
                            onClick={() => tambahPembimbing(nama)}
                            className="flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-[11px] text-[#263957] transition hover:bg-[#EEF4FF] hover:text-[#3569F6]"
                          >
                            <span>{nama}</span>
                            <Plus size={12} />
                          </button>
                        ))}
                      </div>
                    )}

                  {pembimbingTerpilih.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {pembimbingTerpilih.map((nama, idx) => (
                        <div
                          key={nama}
                          className="flex items-center justify-between gap-2 rounded-md border border-[#DCE5F1] bg-white px-3 py-2 text-[11px] text-[#263957]"
                        >
                          <span className="truncate font-medium">
                            {idx + 1}. {nama}
                          </span>
                          <button
                            type="button"
                            onClick={() => hapusPembimbing(nama)}
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-[#8291A8] transition hover:bg-red-50 hover:text-red-500"
                            aria-label={`Hapus ${nama}`}
                          >
                            <X size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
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
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]"
              >
                <Check size={14} />
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
