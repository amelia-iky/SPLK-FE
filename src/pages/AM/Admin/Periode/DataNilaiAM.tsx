import { useMemo, useState } from 'react';
import { Search, Download } from 'lucide-react';

type NilaiItem = {
  id: number;
  nim: string;
  nama: string;
  prodi: string;
  sekolah: string;
  dosenPembimbing: string[];
  guruPamong: string;
  nilaiGuruPamong: number | null;
  nilaiAkhir: number | null;
};

const dataAwal: NilaiItem[] = [
  {
    id: 1,
    nim: '8100042989',
    nama: 'dummy42989',
    prodi: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    sekolah: 'SD NEGERI 2 KALIBUKBUK',
    dosenPembimbing: ['dummy151', 'dummy409', 'dummy674'],
    guruPamong: 'dummy4',
    nilaiGuruPamong: 0,
    nilaiAkhir: 0,
  },
  {
    id: 2,
    nim: '8100016440',
    nama: 'dummy16440',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK NEGERI 1 SINGARAJA',
    dosenPembimbing: ['dummy151', 'dummy409'],
    guruPamong: 'dummy5',
    nilaiGuruPamong: 85,
    nilaiAkhir: 85,
  },
  {
    id: 3,
    nim: '8100017965',
    nama: 'dummy17965',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK NEGERI 1 SINGARAJA',
    dosenPembimbing: ['dummy674'],
    guruPamong: 'dummy6',
    nilaiGuruPamong: 90,
    nilaiAkhir: 90,
  },
];

export default function DataNilaiAM() {
  const [data] = useState<NilaiItem[]>(dataAwal);
  const [search, setSearch] = useState('');

  const dataFilter = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return data;

    return data.filter((item) =>
      [
        item.nim,
        item.nama,
        item.prodi,
        item.sekolah,
        ...item.dosenPembimbing,
        item.guruPamong,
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

  const unduhDataAM = () => {
    const header = [
      'No',
      'NIM',
      'Nama',
      'Prodi',
      'Sekolah',
      'Dosen Pembimbing',
      'Guru Pamong',
      'Nilai Guru Pamong',
      'Nilai Akhir',
    ];

    const rows = dataFilter.map((item, index) => [
      String(index + 1),
      item.nim,
      item.nama,
      item.prodi,
      item.sekolah,
      item.dosenPembimbing.join('; '),
      item.guruPamong,
      item.nilaiGuruPamong === null ? '-' : String(item.nilaiGuruPamong),
      item.nilaiAkhir === null ? '-' : String(item.nilaiAkhir),
    ]);

    unduhCSV('data-nilai-asistensi-mengajar.csv', header, rows);
  };

  const unduhDataPerInstrumen = () => {
    const header = [
      'No',
      'NIM',
      'Nama',
      'Sekolah',
      'Guru Pamong',
      'Nilai Guru Pamong',
    ];

    const rows = dataFilter.map((item, index) => [
      String(index + 1),
      item.nim,
      item.nama,
      item.sekolah,
      item.guruPamong,
      item.nilaiGuruPamong === null ? '-' : String(item.nilaiGuruPamong),
    ]);

    unduhCSV('data-nilai-per-instrumen.csv', header, rows);
  };

  return (
    <div className="space-y-5">
      {/* JUDUL HALAMAN */}
      <div>
        <h1 className="text-[20px] font-bold text-[#263957]">Data Nilai</h1>
        <p className="mt-1 text-[11px] text-[#8291A8]">
          Kelola dan unduh data penilaian peserta Asistensi Mengajar.
        </p>
      </div>

      {/* CARD PENCARIAN */}
      <div className="rounded-xl border border-[#B8CCFF] bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-[13px] font-bold text-[#263957]">
            Data Penilaian Asistensi Mengajar
          </h2>
          <p className="mt-1 text-[10px] text-[#8291A8]">
            Cari data peserta dan unduh hasil penilaian.
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-[400px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8291A8]"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari NIM, nama, prodi, atau sekolah..."
              className="h-10 w-full rounded-md border border-[#B8CCFF] bg-[#F4F7FC] pl-10 pr-3 text-[11px] text-[#263957] outline-none transition placeholder:text-[#91A0B5] focus:border-[#3569F6] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={unduhDataAM}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]"
            >
              <Download size={14} />
              Unduh Data AM
            </button>

            <button
              type="button"
              onClick={unduhDataPerInstrumen}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]"
            >
              <Download size={14} />
              Unduh Data Per Instrumen
            </button>
          </div>
        </div>
      </div>

      {/* CARD TABEL */}
      <div className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white shadow-sm">
        <div className="border-b border-[#E8EEF7] px-5 py-4">
          <h2 className="text-[12px] font-bold text-[#263957]">
            Daftar Nilai Peserta
          </h2>
          <p className="mt-1 text-[10px] text-[#8291A8]">
            Menampilkan {dataFilter.length} data peserta.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] border-collapse text-left">
            <thead>
              <tr className="bg-[#F4F7FC]">
                {[
                  'No',
                  'NIM',
                  'Nama',
                  'Prodi',
                  'Sekolah',
                  'Dosen Pembimbing',
                  'Guru Pamong',
                  'Nilai Akhir',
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

                    <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#52627A]">
                      {item.nim}
                    </td>

                    <td className="px-4 py-4 text-[10px] font-semibold text-[#263957]">
                      {item.nama}
                    </td>

                    <td className="min-w-[190px] px-4 py-4 text-[10px] text-[#52627A]">
                      {item.prodi}
                    </td>

                    <td className="min-w-[170px] px-4 py-4 text-[10px] text-[#52627A]">
                      {item.sekolah}
                    </td>

                    {/* DOSEN PEMBIMBING */}
                    <td className="min-w-[170px] px-4 py-4">
                      {item.dosenPembimbing.length > 0 ? (
                        <ul className="list-disc space-y-1 pl-4">
                          {item.dosenPembimbing.map((dosen, dosenIndex) => (
                            <li
                              key={`${dosen}-${dosenIndex}`}
                              className="text-[10px] text-[#52627A]"
                            >
                              {dosen}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-[10px] text-[#8291A8]">-</span>
                      )}
                    </td>

                    {/* GURU PAMONG */}
                    <td className="min-w-[130px] px-4 py-4">
                      {item.guruPamong ? (
                        <div>
                          <p className="text-[10px] font-medium text-[#52627A]">
                            {item.guruPamong}
                          </p>
                          <p className="mt-1 text-[10px] text-[#52627A]">
                            (Nilai:{' '}
                            {item.nilaiGuruPamong === null
                              ? '-'
                              : item.nilaiGuruPamong}
                            )
                          </p>
                        </div>
                      ) : (
                        <span className="text-[10px] text-[#8291A8]">-</span>
                      )}
                    </td>

                    {/* NILAI AKHIR */}
                    <td className="whitespace-nowrap px-4 py-4 text-[10px] font-semibold text-[#263957]">
                      {item.nilaiAkhir === null ? '-' : item.nilaiAkhir}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-[11px] text-[#8291A8]"
                  >
                    Data nilai tidak ditemukan.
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
