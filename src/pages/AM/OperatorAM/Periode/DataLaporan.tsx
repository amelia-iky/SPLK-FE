import { useMemo, useState } from 'react';
import { Search, Download, FileText } from 'lucide-react';

type Laporan = {
  id: number;
  nim: string;
  nama: string;
  prodi: string;
  sekolah: string;
  namaFile: string;
  fileUrl: string | null;
};

const dataLaporan: Laporan[] = [
  {
    id: 1,
    nim: '8100042989',
    nama: 'dummy42989',
    prodi: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    sekolah: 'SD NEGERI 2 KALIBUKBUK',
    namaFile: 'Laporan_Asistensi_dummy42989.pdf',
    fileUrl: null,
  },
  {
    id: 2,
    nim: '8100016440',
    nama: 'dummy16440',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK NEGERI 1 SINGARAJA',
    namaFile: 'Laporan_Asistensi_dummy16440.pdf',
    fileUrl: null,
  },
  {
    id: 3,
    nim: '8100017965',
    nama: 'dummy17965',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK NEGERI 1 SINGARAJA',
    namaFile: 'Laporan_Asistensi_dummy17965.pdf',
    fileUrl: null,
  },
  {
    id: 4,
    nim: '8100015151',
    nama: 'dummy151',
    prodi: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    sekolah: 'SD NEGERI 2 KALIBUKBUK',
    namaFile: 'Laporan_Asistensi_dummy151.pdf',
    fileUrl: null,
  },
  {
    id: 5,
    nim: '8100010409',
    nama: 'dummy409',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK NEGERI 1 SINGARAJA',
    namaFile: 'Laporan_Asistensi_dummy409.pdf',
    fileUrl: null,
  },
];

export default function DataLaporan() {
  const [search, setSearch] = useState('');

  const dataFilter = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return dataLaporan;

    return dataLaporan.filter((item) =>
      [item.nim, item.nama, item.prodi, item.sekolah]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [search]);

  // UNDUH DATA LAPORAN DALAM FORMAT CSV
  const unduhDataLaporan = () => {
    const header = ['No', 'NIM', 'Nama', 'Prodi', 'Sekolah', 'Nama Berkas'];

    const rows = dataFilter.map((item, index) => [
      index + 1,
      item.nim,
      item.nama,
      item.prodi,
      item.sekolah,
      item.namaFile,
    ]);

    const csvContent = [header, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','),
      )
      .join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'Data_Laporan_Asistensi_Mengajar.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // UNDUH BERKAS PER MAHASISWA
  const unduhBerkas = (item: Laporan) => {
    if (!item.fileUrl) {
      alert(`Berkas ${item.namaFile} belum tersedia.`);
      return;
    }

    const link = document.createElement('a');
    link.href = item.fileUrl;
    link.download = item.namaFile;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-5">
      {/* JUDUL HALAMAN */}
      <div>
        <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943] text-[#263957]">Data Laporan</h1>
        <p className="mt-1 text-[11px] text-[#8291A8]">
          Kelola dan unduh laporan Asistensi Mengajar mahasiswa.
        </p>
      </div>

      {/* CARD PENCARIAN */}
      <div className="rounded-xl border border-[#B8CCFF] bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-[13px] font-bold text-[#263957]">
            Data Laporan Asistensi Mengajar
          </h2>
          <p className="mt-1 text-[10px] text-[#8291A8]">
            Cari data laporan berdasarkan NIM, nama, prodi, atau sekolah.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* SEARCH */}
          <div className="relative w-full sm:max-w-[420px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8EA3C0]"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari NIM, nama, prodi, atau sekolah..."
              className="h-10 w-full rounded-md border border-[#B8CCFF] bg-[#E7F0FC] pl-10 pr-3 text-[11px] text-[#34445E] outline-none transition placeholder:text-[#91A4BF] focus:border-[#3569F6] focus:bg-white"
            />
          </div>

          {/* TOMBOL UNDUH DATA */}
          <button
            type="button"
            onClick={unduhDataLaporan}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]"
          >
            <Download size={14} />
            Unduh Data Laporan Asistensi Mengajar
          </button>
        </div>
      </div>

      {/* CARD TABEL */}
      <div className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] border-collapse text-left">
            <thead>
              <tr className="bg-[#F4F7FC]">
                {['No', 'NIM', 'Nama', 'Prodi', 'Sekolah', 'Unduh Berkas'].map(
                  (heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap border-b border-[#E3EAF5] px-4 py-3 text-[9px] font-bold uppercase text-[#71819B]"
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>

            <tbody>
              {dataFilter.length > 0 ? (
                dataFilter.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#EDF1F7] transition hover:bg-[#F9FBFF]"
                  >
                    <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#8291A8]">
                      {index + 1}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#52627A]">
                      {item.nim}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-[10px] font-semibold text-[#263957]">
                      {item.nama}
                    </td>

                    <td className="min-w-[220px] px-4 py-4 text-[10px] text-[#52627A]">
                      {item.prodi}
                    </td>

                    <td className="min-w-[190px] px-4 py-4 text-[10px] text-[#52627A]">
                      {item.sekolah}
                    </td>

                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => unduhBerkas(item)}
                        className="inline-flex h-8 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#B8CCFF] bg-white px-3 text-[9px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                      >
                        <FileText size={13} />
                        <span>Unduh Berkas</span>
                        <Download size={12} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-[11px] text-[#8291A8]"
                  >
                    Data laporan tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* INFORMASI JUMLAH DATA */}
        <div className="border-t border-[#EDF1F7] px-4 py-3">
          <p className="text-[10px] text-[#8291A8]">
            Menampilkan {dataFilter.length} dari {dataLaporan.length} data
            laporan
          </p>
        </div>
      </div>
    </div>
  );
}
