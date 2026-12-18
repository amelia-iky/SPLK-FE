import { Download, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { tempatService } from '../../../../services';
import { setDummyFallbackStatus } from '../../../../services/api';

type SekolahItem = {
  id: number;
  namaSekolah: string;
  kecamatan: string;
  kabupaten: string;
  kepalaSekolah: string;
  wakilKepalaSekolah: string;
};

const dataAwal: SekolahItem[] = [
  {
    id: 1,
    namaSekolah: 'SMK Negeri 1 Singaraja',
    kecamatan: 'Singaraja',
    kabupaten: 'Buleleng',
    kepalaSekolah: 'I Wayan Sujana, S.Pd.',
    wakilKepalaSekolah: 'I Made Sudarma, S.Pd.',
  },
  {
    id: 2,
    namaSekolah: 'SD Negeri 2 Sari Mekar',
    kecamatan: 'Buleleng',
    kabupaten: 'Buleleng',
    kepalaSekolah: 'I Ketut Sudiarta, S.Pd.',
    wakilKepalaSekolah: 'Ni Luh Putu Sari, S.Pd.',
  },
  {
    id: 3,
    namaSekolah: 'SMAN 4 Singaraja',
    kecamatan: 'Singaraja',
    kabupaten: 'Buleleng',
    kepalaSekolah: 'I Made Suardika, S.Pd.',
    wakilKepalaSekolah: 'Ni Komang Ariani, S.Pd.',
  },
  {
    id: 4,
    namaSekolah: 'SMK Negeri 1 Gerokgak',
    kecamatan: 'Gerokgak',
    kabupaten: 'Buleleng',
    kepalaSekolah: 'I Nyoman Sudiana, S.Pd.',
    wakilKepalaSekolah: 'I Gede Mahendra, S.Pd.',
  },
  {
    id: 5,
    namaSekolah: 'SMP Negeri 3 Sawan',
    kecamatan: 'Sawan',
    kabupaten: 'Buleleng',
    kepalaSekolah: 'I Made Arta, S.Pd.',
    wakilKepalaSekolah: 'Ni Ketut Dewi, S.Pd.',
  },
];

export default function DataSekolahAM() {
  const [data, setData] = useState<SekolahItem[]>(dataAwal);
  const [search, setSearch] = useState('');

  const loadData = useCallback(async () => {
    try {
      const res = await tempatService.list({
        jenis_program: 'asistensi_mengajar',
        limit: 100,
      });
      if (res.data.length > 0) {
        setData(
          res.data.map((t) => ({
            id: t.id,
            namaSekolah: t.nama,
            kecamatan: '-',
            kabupaten: t.kota || '-',
            kepalaSekolah: '',
            wakilKepalaSekolah: '',
          })),
        );
        setDummyFallbackStatus(false);
        return;
      }
      setData(dataAwal);
      setDummyFallbackStatus(
        true,
        'Menampilkan data dummy dari FE karena data sekolah Asistensi Mengajar di BE kosong.',
      );
    } catch {
      setData(dataAwal);
      setDummyFallbackStatus(
        true,
        'Menampilkan data dummy dari FE karena gagal memuat data sekolah dari BE.',
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return loadData();
    });
    return () => {
      active = false;
      setDummyFallbackStatus(false);
    };
  }, [loadData]);

  const dataFilter = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return data;

    return data.filter((item) =>
      [
        item.namaSekolah,
        item.kecamatan,
        item.kabupaten,
        item.kepalaSekolah,
        item.wakilKepalaSekolah,
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [data, search]);

  const unduhCSV = (namaFile: string, header: string[], rows: string[][]) => {
    const isiCSV = [header, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','),
      )
      .join('\n');

    const blob = new Blob(['\uFEFF' + isiCSV], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = namaFile;
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const unduhDataSekolah = () => {
    const header = ['No', 'Nama Sekolah', 'Kecamatan', 'Kabupaten'];

    const rows = dataFilter.map((item, index) => [
      String(index + 1),
      item.namaSekolah,
      item.kecamatan,
      item.kabupaten,
    ]);

    unduhCSV('data-sekolah.csv', header, rows);
  };

  const unduhDataGuru = () => {
    const header = [
      'No',
      'Nama Sekolah',
      'Kecamatan',
      'Kabupaten',
      'Kepala Sekolah',
      'Wakil Kepala Sekolah',
    ];

    const rows = dataFilter.map((item, index) => [
      String(index + 1),
      item.namaSekolah,
      item.kecamatan,
      item.kabupaten,
      item.kepalaSekolah || 'Belum tersedia',
      item.wakilKepalaSekolah || 'Belum tersedia',
    ]);

    unduhCSV('data-guru-sekolah.csv', header, rows);
  };

  return (
    <div className="space-y-5">
      {/* JUDUL HALAMAN */}
      <div>
        <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#263957]">
          Data Sekolah
        </h1>
        <p className="mt-1 text-[11px] text-[#8291A8]">
          Kelola data sekolah yang menjadi lokasi pelaksanaan Asistensi
          Mengajar.
        </p>
      </div>

      {/* CARD PENCARIAN DAN UNDUHAN */}
      <div className="rounded-xl border border-[#B8CCFF] bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-[13px] font-bold text-[#263957]">
            Data Daftar Sekolah
          </h2>
          <p className="mt-1 text-[10px] text-[#8291A8]">
            Cari dan unduh informasi sekolah beserta data guru.
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* SEARCH */}
          <div className="relative w-full lg:max-w-[400px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8EA3C0]"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama sekolah, kecamatan, atau kabupaten..."
              className="h-10 w-full rounded-md border border-[#B8CCFF] bg-[#E7F0FC] pl-10 pr-3 text-[11px] text-[#34445E] outline-none transition placeholder:text-[#91A4BF] focus:border-[#3569F6] focus:bg-white"
            />
          </div>

          {/* TOMBOL UNDUH */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={unduhDataSekolah}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]"
            >
              <Download size={14} />
              Unduh Data Sekolah
            </button>

            <button
              type="button"
              onClick={unduhDataGuru}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]"
            >
              <Download size={14} />
              Unduh Data Guru
            </button>
          </div>
        </div>
      </div>

      {/* CARD TABEL */}
      <div className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-212.5 border-collapse text-left">
            <thead>
              <tr className="bg-[#F4F7FC]">
                {[
                  'No',
                  'Nama Sekolah',
                  'Kecamatan',
                  'Kabupaten',
                  'Kepala Sekolah',
                  'Wakil Kepala Sekolah',
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap border-b border-[#E3EAF5] px-5 py-3 text-[9px] font-bold uppercase text-[#71819B]"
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
                    <td className="px-5 py-4 text-[10px] text-[#8291A8]">
                      {index + 1}
                    </td>

                    <td className="px-5 py-4 text-[10px] font-semibold text-[#263957]">
                      {item.namaSekolah}
                    </td>

                    <td className="px-5 py-4 text-[10px] text-[#52627A]">
                      {item.kecamatan}
                    </td>

                    <td className="px-5 py-4 text-[10px] text-[#52627A]">
                      {item.kabupaten}
                    </td>

                    <td className="px-5 py-4 text-[10px] text-[#52627A]">
                      {item.kepalaSekolah || (
                        <span className="text-[#C08A3E]">Belum tersedia</span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-[10px] text-[#52627A]">
                      {item.wakilKepalaSekolah || (
                        <span className="text-[#C08A3E]">Belum tersedia</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-[11px] text-[#8291A8]"
                  >
                    Data sekolah tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
