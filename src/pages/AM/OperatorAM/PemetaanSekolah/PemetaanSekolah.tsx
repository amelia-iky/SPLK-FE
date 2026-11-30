import { useMemo, useState } from 'react';
import {
  Search,
  Eye,
  Trash2,
  X,
  MapPin,
  GraduationCap,
  Users,
  School,
  AlertTriangle,
} from 'lucide-react';

type Prodi = {
  nama: string;
  kuota: number;
};

type PemetaanSekolah = {
  id: number;
  kode: string;
  sekolah: string;
  npsn: string;
  alamat: string;
  kecamatan: string;
  diperbarui: string;
  prodi: Prodi[];
};

const dataAwal: PemetaanSekolah[] = [
  {
    id: 1,
    kode: 'AM-2026-001',
    sekolah: 'SMA Negeri 1 Singaraja',
    npsn: '50100345',
    alamat: 'Jl. Pramuka No. 4, Singaraja',
    kecamatan: 'Buleleng',
    diperbarui: '10 Nov 2026',
    prodi: [
      { nama: 'Pendidikan Matematika', kuota: 4 },
      { nama: 'Pendidikan Bahasa Inggris', kuota: 3 },
      { nama: 'Pendidikan Biologi', kuota: 2 },
    ],
  },
  {
    id: 2,
    kode: 'AM-2026-002',
    sekolah: 'SMA Negeri 2 Singaraja',
    npsn: '50100346',
    alamat: 'Jl. Srikandi, Singaraja',
    kecamatan: 'Buleleng',
    diperbarui: '09 Nov 2026',
    prodi: [
      { nama: 'Pendidikan Matematika', kuota: 3 },
      { nama: 'Pendidikan Ekonomi', kuota: 2 },
      { nama: 'Pendidikan Bahasa Indonesia', kuota: 3 },
    ],
  },
  {
    id: 3,
    kode: 'AM-2026-003',
    sekolah: 'SMA Negeri 1 Seririt',
    npsn: '50100347',
    alamat: 'Jl. Udayana, Seririt',
    kecamatan: 'Seririt',
    diperbarui: '08 Nov 2026',
    prodi: [
      { nama: 'Pendidikan Biologi', kuota: 2 },
      { nama: 'Pendidikan Jasmani', kuota: 3 },
    ],
  },
  {
    id: 4,
    kode: 'AM-2026-004',
    sekolah: 'SMK Negeri 1 Singaraja',
    npsn: '50100348',
    alamat: 'Jl. Pramuka, Singaraja',
    kecamatan: 'Buleleng',
    diperbarui: '07 Nov 2026',
    prodi: [
      { nama: 'Pendidikan Teknik Informatika', kuota: 4 },
      { nama: 'Pendidikan Ekonomi', kuota: 2 },
    ],
  },
];

const formatAngka = (angka: number) =>
  new Intl.NumberFormat('id-ID').format(angka);

export default function PemetaanSekolahAM() {
  const [data, setData] = useState<PemetaanSekolah[]>(dataAwal);
  const [search, setSearch] = useState('');

  const [selectedSekolah, setSelectedSekolah] =
    useState<PemetaanSekolah | null>(null);

  const [hapusSekolah, setHapusSekolah] = useState<PemetaanSekolah | null>(
    null,
  );

  const totalKuota = (prodi: Prodi[]) =>
    prodi.reduce((total, item) => total + item.kuota, 0);

  const dataFilter = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter(
      (item) =>
        item.kode.toLowerCase().includes(keyword) ||
        item.sekolah.toLowerCase().includes(keyword),
    );
  }, [data, search]);

  const handleHapus = () => {
    if (!hapusSekolah) return;

    setData((prev) => prev.filter((item) => item.id !== hapusSekolah.id));
    setHapusSekolah(null);
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1200px]">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Pemetaan Sekolah
          </h1>

          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola pemetaan program studi dan kuota mahasiswa pada sekolah
            Asistensi Mengajar.
          </p>
        </div>

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Pemetaan Sekolah
            </h2>

            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan lihat data pemetaan sekolah Asistensi Mengajar.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            <div className="flex h-9 w-full max-w-[520px] min-w-0 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kode asistensi mengajar atau sekolah..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>
          </div>
        </div>

        {/* CARD TABEL */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-[850px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[55px] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO
                  </th>

                  <th className="w-[190px] px-3 py-3 text-left text-[9px] font-bold tracking-wide text-[#52627A]">
                    KODE ASISTENSI MENGAJAR
                  </th>

                  <th className="px-3 py-3 text-left text-[9px] font-bold tracking-wide text-[#52627A]">
                    SEKOLAH
                  </th>

                  <th className="w-[110px] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    TOTAL KUOTA
                  </th>

                  <th className="w-[140px] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    DIPERBARUI
                  </th>

                  <th className="w-[110px] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    AKSI
                  </th>
                </tr>
              </thead>

              <tbody>
                {dataFilter.length > 0 ? (
                  dataFilter.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF1F7] transition last:border-b-0 hover:bg-[#FCFDFF]"
                    >
                      <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                        {index + 1}
                      </td>

                      <td className="px-3 py-4">
                        <span className="text-[10px] font-medium text-[#465670]">
                          {item.kode}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <p className="text-[10px] font-semibold leading-5 text-[#354760]">
                          {item.sekolah}
                        </p>

                        <p className="mt-1 text-[9px] leading-4 text-[#91A0B5]">
                          NPSN: {item.npsn}
                        </p>
                      </td>

                      <td className="px-3 py-4 text-center">
                        <span className="inline-flex min-w-8 items-center justify-center rounded-sm bg-[#E5F7EC] px-2 py-1 text-[9px] font-semibold text-[#269653]">
                          {formatAngka(totalKuota(item.prodi))}
                        </span>
                      </td>

                      <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                        {item.diperbarui}
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedSekolah(item)}
                            title="Lihat detail"
                            aria-label="Lihat detail"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setHapusSekolah(item)}
                            title="Hapus pemetaan"
                            aria-label="Hapus pemetaan"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F5BABA] bg-white text-[#E05252] transition hover:bg-[#FFF1F1]"
                          >
                            <Trash2 size={14} />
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
                      <div className="flex flex-col items-center">
                        <Search size={25} className="text-[#C2CDDC]" />

                        <p className="mt-2 text-[11px] font-semibold text-[#71819B]">
                          Data tidak ditemukan
                        </p>

                        <p className="mt-1 text-[9px] text-[#A0ACBD]">
                          Coba gunakan kata kunci lainnya.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* FOOTER TABEL */}
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              <span className="font-semibold text-[#52627A]">
                {dataFilter.length}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {data.length}
              </span>{' '}
              data
            </p>
          </div>
        </div>
      </div>

      {/* MODAL DETAIL SEKOLAH */}
      {selectedSekolah && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onClick={() => setSelectedSekolah(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-[650px] overflow-y-auto rounded-xl border border-[#DCE5F1] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* HEADER MODAL */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E8EEF7] bg-white px-5 py-4">
              <div>
                <h3 className="text-[13px] font-bold text-[#172943]">
                  Detail Pemetaan Sekolah
                </h3>

                <p className="mt-1 text-[11px] text-[#71819B]">
                  Informasi sekolah dan pemetaan program studi.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSekolah(null)}
                aria-label="Tutup modal"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#8291A8] transition hover:bg-[#F4F7FC] hover:text-[#263957]"
              >
                <X size={17} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {/* INFORMASI SEKOLAH */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <School size={16} />
                  </div>

                  <div>
                    <h4 className="text-[11px] font-bold text-[#172943]">
                      Informasi Sekolah
                    </h4>

                    <p className="text-[9px] text-[#91A0B5]">
                      Identitas sekolah yang dipetakan.
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-[#E3EAF5] p-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-[9px] text-[#91A0B5]">
                        Kode Asistensi Mengajar
                      </p>

                      <p className="mt-1 text-[10px] font-semibold text-[#3569F6]">
                        {selectedSekolah.kode}
                      </p>
                    </div>

                    <div>
                      <p className="text-[9px] text-[#91A0B5]">NPSN</p>

                      <p className="mt-1 text-[10px] font-semibold text-[#344563]">
                        {selectedSekolah.npsn}
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <p className="text-[9px] text-[#91A0B5]">Nama Sekolah</p>

                      <p className="mt-1 text-[11px] font-bold text-[#263957]">
                        {selectedSekolah.sekolah}
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <p className="text-[9px] text-[#91A0B5]">
                        Alamat Sekolah
                      </p>

                      <div className="mt-1 flex items-start gap-1.5 text-[10px] text-[#344563]">
                        <MapPin
                          size={13}
                          className="mt-0.5 shrink-0 text-[#8291A8]"
                        />
                        {selectedSekolah.alamat}
                      </div>
                    </div>

                    <div>
                      <p className="text-[9px] text-[#91A0B5]">Kecamatan</p>

                      <p className="mt-1 text-[10px] font-medium text-[#344563]">
                        {selectedSekolah.kecamatan}
                      </p>
                    </div>

                    <div>
                      <p className="text-[9px] text-[#91A0B5]">
                        Terakhir Diperbarui
                      </p>

                      <p className="mt-1 text-[10px] font-medium text-[#344563]">
                        {selectedSekolah.diperbarui}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* PEMETAAN PROGRAM STUDI */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0ECFF] text-[#7955CC]">
                      <GraduationCap size={16} />
                    </div>

                    <div>
                      <h4 className="text-[11px] font-bold text-[#172943]">
                        Pemetaan Program Studi
                      </h4>

                      <p className="text-[9px] text-[#91A0B5]">
                        Daftar prodi dan kuota mahasiswa.
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-[#F0ECFF] px-2.5 py-1 text-[9px] font-semibold text-[#7955CC]">
                    {selectedSekolah.prodi.length} Prodi
                  </span>
                </div>

                <div className="overflow-hidden rounded-lg border border-[#E3EAF5]">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-[#EEF4FF]">
                        <th className="px-3 py-3 text-left text-[9px] font-bold text-[#52627A]">
                          NO
                        </th>

                        <th className="px-3 py-3 text-left text-[9px] font-bold text-[#52627A]">
                          PROGRAM STUDI
                        </th>

                        <th className="px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                          KUOTA MAHASISWA
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {selectedSekolah.prodi.map((item, index) => (
                        <tr
                          key={`${item.nama}-${index}`}
                          className="border-t border-[#EDF1F7] transition hover:bg-[#FCFDFF]"
                        >
                          <td className="px-3 py-3 text-[10px] text-[#465670]">
                            {index + 1}
                          </td>

                          <td className="px-3 py-3 text-[10px] font-medium text-[#465670]">
                            {item.nama}
                          </td>

                          <td className="px-3 py-3 text-center">
                            <span className="inline-flex min-w-8 justify-center rounded-sm bg-[#EEF4FF] px-2 py-1 text-[9px] font-semibold text-[#3569F6]">
                              {item.kuota}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>

                    <tfoot>
                      <tr className="border-t border-[#DCE7F8] bg-[#F8FAFD]">
                        <td
                          colSpan={2}
                          className="px-3 py-3 text-[10px] font-bold text-[#344563]"
                        >
                          Total Kuota Mahasiswa
                        </td>

                        <td className="px-3 py-3 text-center text-[11px] font-bold text-[#269653]">
                          {formatAngka(totalKuota(selectedSekolah.prodi))}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* RINGKASAN */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[#DCE5F1] bg-[#F8FAFD] p-3">
                  <div className="flex items-center gap-2 text-[#8291A8]">
                    <GraduationCap size={14} />
                    <span className="text-[9px]">Total Program Studi</span>
                  </div>

                  <p className="mt-2 text-[18px] font-bold text-[#263957]">
                    {selectedSekolah.prodi.length}
                  </p>

                  <p className="mt-1 text-[9px] text-[#91A0B5]">
                    Program studi terpetakan
                  </p>
                </div>

                <div className="rounded-lg border border-[#DCE5F1] bg-[#F8FAFD] p-3">
                  <div className="flex items-center gap-2 text-[#8291A8]">
                    <Users size={14} />
                    <span className="text-[9px]">Total Kuota Mahasiswa</span>
                  </div>

                  <p className="mt-2 text-[18px] font-bold text-[#3569F6]">
                    {formatAngka(totalKuota(selectedSekolah.prodi))}
                  </p>

                  <p className="mt-1 text-[9px] text-[#91A0B5]">
                    Maksimal mahasiswa
                  </p>
                </div>
              </div>
            </div>

            {/* FOOTER MODAL */}
            <div className="flex justify-end border-t border-[#E8EEF7] px-5 py-3">
              <button
                type="button"
                onClick={() => setSelectedSekolah(null)}
                className="h-8 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-blue-700"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS */}
      {hapusSekolah && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onClick={() => setHapusSekolah(null)}
        >
          <div
            className="w-full max-w-[420px] overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col items-center px-5 pb-5 pt-6 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFF1F1] text-[#E05252]">
                <AlertTriangle size={21} />
              </div>

              <h3 className="mt-3 text-[13px] font-bold text-[#172943]">
                Hapus Pemetaan Sekolah?
              </h3>

              <p className="mt-2 text-[10px] leading-5 text-[#71819B]">
                Apakah kamu yakin ingin menghapus pemetaan sekolah{' '}
                <span className="font-semibold text-[#344563]">
                  {hapusSekolah.sekolah}
                </span>
                ? Data yang dihapus tidak dapat dikembalikan.
              </p>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E8EEF7] px-5 py-3">
              <button
                type="button"
                onClick={() => setHapusSekolah(null)}
                className="h-8 rounded-md border border-[#DCE5F1] bg-white px-4 text-[10px] font-semibold text-[#71819B] transition hover:bg-[#F4F7FC]"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleHapus}
                className="h-8 rounded-md bg-[#E05252] px-4 text-[10px] font-semibold text-white transition hover:bg-[#CC4141]"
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
