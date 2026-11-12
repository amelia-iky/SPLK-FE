import { useMemo, useState } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Trash2,
  CheckCircle2,
  XCircle,
  MapPin,
  ClipboardList,
  Download,
} from 'lucide-react';

type Peserta = {
  id: number;
  nim: string;
  nama: string;
  prodi: string;
  sekolah: string;
  pemetaan: string;
  domisili: string;
  tempatKuliah: string;
  status: 'Diterima' | 'Tidak Diterima';
};

const initialData: Peserta[] = [
  {
    id: 1,
    nim: '8100016440',
    nama: 'dummy16440',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK Negeri 1 Singaraja',
    pemetaan: 'PUBLISH',
    domisili: 'Bali, Buleleng, Buleleng',
    tempatKuliah: 'Singaraja',
    status: 'Diterima',
  },
  {
    id: 2,
    nim: '8100017965',
    nama: 'dummy17965',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK Negeri 1 Singaraja',
    pemetaan: 'PUBLISH',
    domisili: 'Bali, Buleleng, Buleleng',
    tempatKuliah: 'Singaraja',
    status: 'Diterima',
  },
  {
    id: 3,
    nim: '8100019357',
    nama: 'dummy19357',
    prodi: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    sekolah: 'SD Negeri 2 Sari Mekar',
    pemetaan: 'PUBLISH',
    domisili: 'Bali, Buleleng, Buleleng',
    tempatKuliah: 'Singaraja',
    status: 'Diterima',
  },
  {
    id: 4,
    nim: '8100020286',
    nama: 'dummy20286',
    prodi: 'Pendidikan Sosiologi (S1)',
    sekolah: 'SMAN 4 Singaraja',
    pemetaan: 'PUBLISH',
    domisili: 'Bali, Buleleng, Buleleng',
    tempatKuliah: 'Singaraja',
    status: 'Diterima',
  },
  {
    id: 5,
    nim: '8100020483',
    nama: 'dummy20483',
    prodi: 'Pendidikan Teknik Mesin (PTM) (S1)',
    sekolah: 'SMK Negeri 1 Gerokgak',
    pemetaan: 'PUBLISH',
    domisili: 'Bali, Buleleng, Gerokgak',
    tempatKuliah: 'Singaraja',
    status: 'Diterima',
  },
  {
    id: 6,
    nim: '8100021086',
    nama: 'dummy21086',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK Negeri 1 Singaraja',
    pemetaan: 'PUBLISH',
    domisili: 'Bali, Buleleng, Buleleng',
    tempatKuliah: 'Singaraja',
    status: 'Diterima',
  },
  {
    id: 7,
    nim: '8100021147',
    nama: 'dummy21147',
    prodi: 'Pendidikan Teknik Informatika (PTI) (S1)',
    sekolah: 'SMP Negeri 3 Sawan',
    pemetaan: 'PUBLISH',
    domisili: 'Bali, Buleleng, Sawan',
    tempatKuliah: 'Singaraja',
    status: 'Diterima',
  },
  {
    id: 8,
    nim: '8100021250',
    nama: 'dummy21250',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK Negeri 1 Singaraja',
    pemetaan: 'PUBLISH',
    domisili: 'Bali, Buleleng, Buleleng',
    tempatKuliah: 'Singaraja',
    status: 'Diterima',
  },
  {
    id: 9,
    nim: '8100021272',
    nama: 'dummy21272',
    prodi: 'Pendidikan Kepelatihan Olahraga (S1)',
    sekolah: 'SMAN 1 Singaraja',
    pemetaan: 'PUBLISH',
    domisili: 'Bali, Buleleng, Buleleng',
    tempatKuliah: 'Singaraja',
    status: 'Diterima',
  },
  {
    id: 10,
    nim: '8100021326',
    nama: 'dummy21326',
    prodi: 'Pendidikan Teknik Informatika (PTI) (S1)',
    sekolah: 'SMP Negeri 3 Sawan',
    pemetaan: 'PUBLISH',
    domisili: 'Bali, Buleleng, Sawan',
    tempatKuliah: 'Singaraja',
    status: 'Diterima',
  },
];

const tombolBiru =
  'inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]';

export default function DaftarPesertaAM() {
  const [peserta, setPeserta] = useState(initialData);
  const [pencarian, setPencarian] = useState('');
  const [terpilih, setTerpilih] = useState<number[]>([]);
  const [halaman, setHalaman] = useState(1);
  const [pesan, setPesan] = useState('');

  const dataPerHalaman = 10;

  const dataFilter = useMemo(() => {
    const keyword = pencarian.toLowerCase().trim();

    return peserta.filter((item) =>
      [item.nim, item.nama, item.prodi, item.sekolah, item.status].some(
        (value) => value.toLowerCase().includes(keyword),
      ),
    );
  }, [peserta, pencarian]);

  const totalHalaman = Math.max(
    1,
    Math.ceil(dataFilter.length / dataPerHalaman),
  );

  const dataTampil = dataFilter.slice(
    (halaman - 1) * dataPerHalaman,
    halaman * dataPerHalaman,
  );

  const semuaTerpilih =
    dataTampil.length > 0 &&
    dataTampil.every((item) => terpilih.includes(item.id));

  const toggleSemua = () => {
    if (semuaTerpilih) {
      setTerpilih((current) =>
        current.filter((id) => !dataTampil.some((item) => item.id === id)),
      );
    } else {
      setTerpilih((current) => [
        ...new Set([...current, ...dataTampil.map((item) => item.id)]),
      ]);
    }
  };

  const ubahStatus = (status: Peserta['status']) => {
    if (!terpilih.length) return;

    setPeserta((current) =>
      current.map((item) =>
        terpilih.includes(item.id) ? { ...item, status } : item,
      ),
    );

    setPesan(`${terpilih.length} peserta berhasil diperbarui.`);
    setTerpilih([]);
  };

  const hapusPeserta = () => {
    if (!terpilih.length) return;

    const jumlah = terpilih.length;

    setPeserta((current) =>
      current.filter((item) => !terpilih.includes(item.id)),
    );

    setTerpilih([]);
    setHalaman(1);
    setPesan(`${jumlah} peserta berhasil dihapus.`);
  };

  const exportLaporan = () => {
    const header = [
      'No',
      'NIM',
      'Nama',
      'Prodi',
      'Sekolah',
      'Pemetaan',
      'Domisili',
      'Tempat Kuliah',
      'Status',
    ];

    const rows = dataFilter.map((item, index) => [
      index + 1,
      item.nim,
      item.nama,
      item.prodi,
      item.sekolah,
      item.pemetaan,
      item.domisili,
      item.tempatKuliah,
      item.status,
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
    link.download = 'laporan-daftar-peserta.csv';
    link.click();

    URL.revokeObjectURL(url);
  };

  const aksiInfo = (nama: string) => {
    setPesan(`${nama}: fitur ini belum dihubungkan dengan backend.`);
  };

  return (
    <div className="space-y-5">
      {/* JUDUL HALAMAN */}
      <div>
        <h2 className="text-[22px] font-bold text-[#263957]">Daftar Peserta</h2>
        <p className="mt-2 text-[13px] text-[#71819B]">
          Kelola data pendaftar Asistensi Mengajar.
        </p>
      </div>

      {/* CARD PENCARIAN */}
      <div className="rounded-xl border border-[#B8CCFF] bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-[14px] font-bold text-[#263957]">
            Data Daftar Peserta
          </h3>
          <p className="mt-1 text-[12px] text-[#71819B]">
            Cari dan kelola peserta yang mendaftar pada periode ini.
          </p>
        </div>

        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          {/* SEARCH */}
          <div className="relative w-full xl:max-w-[400px]">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8291A8]"
            />
            <input
              type="text"
              value={pencarian}
              onChange={(e) => {
                setPencarian(e.target.value);
                setHalaman(1);
              }}
              placeholder="Cari NIM, nama, prodi, atau sekolah..."
              className="h-10 w-full rounded-md border border-[#B8CCFF] bg-[#E8F0FE] pl-10 pr-3 text-[12px] text-[#354760] outline-none placeholder:text-[#8291A8] focus:border-[#3569F6] focus:bg-white"
            />
          </div>

          {/* TOMBOL AKSI */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => aksiInfo('Pemetaan Sekolah')}
              className={tombolBiru}
            >
              <MapPin size={13} />
              Pemetaan Sekolah
            </button>

            <button
              type="button"
              onClick={() => aksiInfo('Publish Pemetaan Sekolah')}
              className={tombolBiru}
            >
              <Check size={13} />
              Publish Pemetaan Sekolah
            </button>

            <button
              type="button"
              onClick={exportLaporan}
              className={tombolBiru}
            >
              <Download size={13} />
              Export Laporan
            </button>

            <button
              type="button"
              onClick={() => aksiInfo('Rekap Pendaftar')}
              className={tombolBiru}
            >
              <ClipboardList size={13} />
              Rekap Pendaftar
            </button>
          </div>
        </div>
      </div>

      {/* CARD TABEL */}
      <div className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white shadow-sm">
        {/* TOOLBAR SELEKSI */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EEF7] px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={terpilih.length === 0}
              onClick={() => ubahStatus('Diterima')}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF] disabled:opacity-40"
            >
              <Check size={13} />
              Terima
            </button>

            <button
              type="button"
              disabled={terpilih.length === 0}
              onClick={() => ubahStatus('Tidak Diterima')}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#F2D8B5] bg-white px-3 text-[10px] font-semibold text-[#B7791F] transition hover:bg-[#FFF8ED] disabled:opacity-40"
            >
              <X size={13} />
              Tolak
            </button>

            <button
              type="button"
              disabled={terpilih.length === 0}
              onClick={hapusPeserta}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#F2CACA] bg-white px-3 text-[10px] font-semibold text-[#D14343] transition hover:bg-[#FFF1F1] disabled:opacity-40"
            >
              <Trash2 size={13} />
              Hapus
            </button>
          </div>

          <span className="text-[11px] text-[#8291A8]">
            {terpilih.length} peserta dipilih
          </span>
        </div>

        {/* NOTIFIKASI */}
        {pesan && (
          <div className="flex items-center gap-2 border-b border-[#E8EEF7] bg-[#F0FBF4] px-5 py-3 text-[11px] text-[#23834B]">
            <CheckCircle2 size={14} />
            {pesan}
            <button
              type="button"
              onClick={() => setPesan('')}
              className="ml-auto"
            >
              Tutup
            </button>
          </div>
        )}

        {/* ISI TABEL */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#DCE5F1] bg-[#F4F7FC]">
                <th className="w-12 px-4 py-3 text-center text-[11px] font-semibold text-[#536782]">
                  No
                </th>

                <th className="w-10 px-2 py-3 text-center">
                  <input
                    type="checkbox"
                    checked={semuaTerpilih}
                    onChange={toggleSemua}
                    className="h-3.5 w-3.5 accent-[#3569F6]"
                    aria-label="Pilih semua peserta"
                  />
                </th>

                {[
                  'NIM',
                  'Nama',
                  'Prodi',
                  'Sekolah',
                  'Pemetaan',
                  'Domisili',
                  'Tempat Kuliah',
                  'Status',
                ].map((judul) => (
                  <th
                    key={judul}
                    className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold text-[#536782]"
                  >
                    {judul}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {dataTampil.length > 0 ? (
                dataTampil.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#EDF1F7] transition hover:bg-[#F8FAFF]"
                  >
                    <td className="px-4 py-5 text-center text-[11px] text-[#8291A8]">
                      {(halaman - 1) * dataPerHalaman + index + 1}
                    </td>

                    <td className="px-2 py-5 text-center">
                      <input
                        type="checkbox"
                        checked={terpilih.includes(item.id)}
                        onChange={() =>
                          setTerpilih((current) =>
                            current.includes(item.id)
                              ? current.filter((id) => id !== item.id)
                              : [...current, item.id],
                          )
                        }
                        className="h-3.5 w-3.5 accent-[#3569F6]"
                        aria-label={`Pilih ${item.nama}`}
                      />
                    </td>

                    <td className="px-4 py-5 text-[11px] text-[#354760]">
                      {item.nim}
                    </td>

                    <td className="px-4 py-5 text-[11px] font-semibold text-[#263957]">
                      {item.nama}
                    </td>

                    <td className="max-w-[190px] px-4 py-5 text-[11px] leading-relaxed text-[#536782]">
                      {item.prodi}
                    </td>

                    <td className="max-w-[180px] px-4 py-5 text-[11px] leading-relaxed text-[#536782]">
                      {item.sekolah}
                    </td>

                    <td className="px-4 py-5">
                      <span className="rounded bg-[#EAF8EF] px-2 py-1 text-[10px] font-semibold text-[#23834B]">
                        {item.pemetaan}
                      </span>
                    </td>

                    <td className="px-4 py-5 text-[11px] leading-relaxed text-[#536782]">
                      {item.domisili.split(', ').map((bagian, i) => (
                        <div key={`${item.id}-${i}`}>• {bagian}</div>
                      ))}
                    </td>

                    <td className="px-4 py-5 text-[11px] text-[#536782]">
                      {item.tempatKuliah}
                    </td>

                    <td className="px-4 py-5">
                      <span
                        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          item.status === 'Diterima'
                            ? 'bg-[#EAF8EF] text-[#23834B]'
                            : 'bg-[#FFF0F0] text-[#D14343]'
                        }`}
                      >
                        {item.status === 'Diterima' ? (
                          <CheckCircle2 size={11} />
                        ) : (
                          <XCircle size={11} />
                        )}
                        {item.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={11}
                    className="px-4 py-12 text-center text-[12px] text-[#8291A8]"
                  >
                    Tidak ada peserta yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-[#8291A8]">
            Menampilkan{' '}
            <span className="font-semibold text-[#354760]">
              {dataTampil.length > 0 ? (halaman - 1) * dataPerHalaman + 1 : 0}
              {' - '}
              {(halaman - 1) * dataPerHalaman + dataTampil.length}
            </span>{' '}
            dari{' '}
            <span className="font-semibold text-[#354760]">
              {dataFilter.length}
            </span>{' '}
            data
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={halaman === 1}
              onClick={() => setHalaman((current) => current - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DCE5F1] text-[#536782] hover:bg-[#F4F7FC] disabled:opacity-40"
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft size={14} />
            </button>

            <span className="text-[11px] text-[#536782]">
              Halaman {halaman} dari {totalHalaman}
            </span>

            <button
              type="button"
              disabled={halaman >= totalHalaman}
              onClick={() => setHalaman((current) => current + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DCE5F1] text-[#536782] hover:bg-[#F4F7FC] disabled:opacity-40"
              aria-label="Halaman berikutnya"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
