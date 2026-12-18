import { Download, FileText, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { pendaftaranService } from '../../../../services';
import { apiDownload, setDummyFallbackStatus } from '../../../../services/api';

type JenisLaporanItem = {
  kode: string;
  label: string;
  namaFile: string;
  fileUrl: string | null;
  downloadPath?: string;
};

type Laporan = {
  id: number;
  nim: string;
  nama: string;
  prodi: string;
  sekolah: string;
  berkas: JenisLaporanItem[];
};

const templateBerkas = (nim: string, nama: string): JenisLaporanItem[] => [
  {
    kode: 'aktivitas_strategis',
    label: 'Laporan Aktivitas & Program Strategis',
    namaFile: `Laporan_Aktivitas_Strategis_${nim}_${nama}.pdf`,
    fileUrl: null,
  },
  {
    kode: 'perangkat_ujian',
    label: 'Perangkat Ujian',
    namaFile: `Perangkat_Ujian_${nim}_${nama}.pdf`,
    fileUrl: null,
  },
  {
    kode: 'proker_am',
    label: 'Program Kerja AM',
    namaFile: `Program_Kerja_AM_${nim}_${nama}.pdf`,
    fileUrl: null,
  },
  {
    kode: 'hasil_praktik',
    label: 'Laporan Hasil Praktik & Nonmengajar',
    namaFile: `Laporan_Hasil_Praktik_${nim}_${nama}.pdf`,
    fileUrl: null,
  },
];

const dataLaporanDummy: Laporan[] = [
  {
    id: 1,
    nim: '8100042989',
    nama: 'dummy42989',
    prodi: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    sekolah: 'SD NEGERI 2 KALIBUKBUK',
    berkas: templateBerkas('8100042989', 'dummy42989'),
  },
  {
    id: 2,
    nim: '8100016440',
    nama: 'dummy16440',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK NEGERI 1 SINGARAJA',
    berkas: templateBerkas('8100016440', 'dummy16440'),
  },
  {
    id: 3,
    nim: '8100017965',
    nama: 'dummy17965',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK NEGERI 1 SINGARAJA',
    berkas: templateBerkas('8100017965', 'dummy17965'),
  },
  {
    id: 4,
    nim: '8100015151',
    nama: 'dummy151',
    prodi: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    sekolah: 'SD NEGERI 2 KALIBUKBUK',
    berkas: templateBerkas('8100015151', 'dummy151'),
  },
  {
    id: 5,
    nim: '8100010409',
    nama: 'dummy409',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK NEGERI 1 SINGARAJA',
    berkas: templateBerkas('8100010409', 'dummy409'),
  },
];

export default function DataLaporan() {
  const [dataLaporan, setDataLaporan] = useState<Laporan[]>(dataLaporanDummy);
  const [search, setSearch] = useState('');
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);

  const loadLaporan = useCallback(async (isActive: () => boolean) => {
    try {
      const res = await pendaftaranService.list({
        jenis_program: 'asistensi_mengajar',
        limit: 100,
      });

      if (!isActive()) return;

      if (!res.data || res.data.length === 0) {
        setDataLaporan(dataLaporanDummy);
        setDummyFallbackStatus(
          true,
          'Menampilkan data dummy dari FE karena data pendaftaran/laporan di BE masih kosong.',
        );
        return;
      }

      const mapped = await Promise.all(
        res.data.map(async (item) => {
          const detail = await pendaftaranService
            .getById(item.id)
            .catch(() => null);
          const nim = detail?.mahasiswa.nim || item.nim_mahasiswa || '-';
          const nama = detail?.mahasiswa.nama || item.nama_mahasiswa || '-';

          return {
            id: item.id,
            nim,
            nama,
            prodi: detail?.mahasiswa.prodi || '-',
            sekolah: detail?.tempat_program?.nama || '-',
            berkas: templateBerkas(nim, nama),
          } satisfies Laporan;
        }),
      );

      if (!isActive()) return;

      setDataLaporan(mapped);
      setDummyFallbackStatus(
        true,
        'Data peserta dimuat dari BE; lampiran file laporan per jenis masih menggunakan fallback dummy karena endpoint berkas laporan belum terhubung.',
      );
    } catch {
      if (!isActive()) return;
      setDataLaporan(dataLaporanDummy);
      setDummyFallbackStatus(
        true,
        'Menampilkan data dummy dari FE karena gagal memuat data laporan dari BE.',
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return loadLaporan(() => active);
    });
    return () => {
      active = false;
      setDummyFallbackStatus(false);
    };
  }, [loadLaporan]);

  const dataFilter = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return dataLaporan;

    return dataLaporan.filter((item) =>
      [
        item.nim,
        item.nama,
        item.prodi,
        item.sekolah,
        ...item.berkas.map((b) => b.label),
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [dataLaporan, search]);

  const unduhDataLaporan = () => {
    const header = [
      'No',
      'NIM',
      'Nama',
      'Prodi',
      'Sekolah',
      'Jenis Laporan',
      'Nama Berkas',
    ];

    const rows: string[][] = [];
    dataFilter.forEach((item, index) => {
      item.berkas.forEach((b) => {
        rows.push([
          String(index + 1),
          item.nim,
          item.nama,
          item.prodi,
          item.sekolah,
          b.label,
          b.namaFile,
        ]);
      });
    });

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

  const unduhBerkas = async (item: Laporan, berkas: JenisLaporanItem) => {
    const key = `${item.id}-${berkas.kode}`;

    if (berkas.downloadPath) {
      setDownloadingKey(key);
      try {
        await apiDownload(berkas.downloadPath, berkas.namaFile);
        return;
      } catch {
        alert(`Gagal mengunduh ${berkas.namaFile} dari server.`);
        return;
      } finally {
        setDownloadingKey(null);
      }
    }

    if (!berkas.fileUrl) {
      alert(`Berkas "${berkas.label}" untuk ${item.nama} belum tersedia.`);
      return;
    }

    const link = document.createElement('a');
    link.href = berkas.fileUrl;
    link.download = berkas.namaFile;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-5">
      {/* JUDUL HALAMAN */}
      <div>
        <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
          Data Laporan
        </h1>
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
            Cari data laporan berdasarkan NIM, nama, prodi, sekolah, atau jenis
            laporan.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* SEARCH */}
          <div className="relative w-full sm:max-w-105">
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
          <table className="w-full min-w-262.5 border-collapse text-left">
            <thead>
              <tr className="bg-[#F4F7FC]">
                {[
                  'No',
                  'NIM',
                  'Nama',
                  'Prodi',
                  'Sekolah',
                  'Jenis Laporan & Berkas',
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
                    <td className="whitespace-nowrap px-4 py-4 align-middle text-[10px] text-[#8291A8]">
                      {index + 1}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 align-middle text-[10px] text-[#52627A]">
                      {item.nim}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 align-middle text-[10px] font-semibold text-[#263957]">
                      {item.nama}
                    </td>

                    <td className="min-w-50 px-4 py-4 align-middle text-[10px] text-[#52627A]">
                      {item.prodi}
                    </td>

                    <td className="min-w-44 px-4 py-4 align-middle text-[10px] text-[#52627A]">
                      {item.sekolah}
                    </td>

                    <td className="min-w-95 px-4 py-4 align-middle">
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {item.berkas.map((berkas) => {
                          const key = `${item.id}-${berkas.kode}`;
                          const isBusy = downloadingKey === key;

                          return (
                            <button
                              key={berkas.kode}
                              type="button"
                              disabled={isBusy}
                              onClick={() => void unduhBerkas(item, berkas)}
                              title={berkas.namaFile}
                              className="inline-flex h-8 min-w-0 items-center justify-between gap-2 rounded-md border border-[#B8CCFF] bg-[#F8FAFF] px-2.5 text-left text-[9px] font-semibold text-[#263957] transition hover:border-[#3569F6] hover:bg-[#EEF4FF] hover:text-[#3569F6] disabled:opacity-60"
                            >
                              <span className="flex min-w-0 items-center gap-1.5">
                                <FileText
                                  size={12}
                                  className="shrink-0 text-[#3569F6]"
                                />
                                <span className="truncate">{berkas.label}</span>
                              </span>
                              <Download
                                size={11}
                                className="shrink-0 text-[#3569F6]"
                              />
                            </button>
                          );
                        })}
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
