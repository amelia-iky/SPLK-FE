import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  RefreshCw,
  Plus,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { periodeService } from '../../../../services';

type StatusPeriode = 'Aktif' | 'Tidak Aktif';

type PeriodeItem = {
  id: number;
  tahun: string;
  tahap: string;
  deskripsi: string;
  status: StatusPeriode;
  rentangPendaftaran: string;
  prasyarat: string[];
  jenisAsistensi: string;
  semester: string;
  putaran: string;
};

const initialData: PeriodeItem[] = [
  {
    id: 1,
    tahun: '2026',
    tahap: 'Asistensi Mengajar di Satuan Pendidikan Semester Ganjil 2026/2027',
    deskripsi:
      'AKTIVITAS PENGEMBANGAN DAN IMPLEMENTASI PROGRAM STRATEGIS 2026 GANJIL - PART 2',
    status: 'Aktif',
    rentangPendaftaran: '2026-09-22 - 2026-09-22',
    prasyarat: [],
    jenisAsistensi: 'KKN - Pendidikan',
    semester: 'Ganjil',
    putaran: '1',
  },
  {
    id: 2,
    tahun: '2026',
    tahap: 'Asistensi Mengajar di Satuan Pendidikan Semester Ganjil 2026/2027',
    deskripsi: 'AKTIVITAS ORIENTASI DAN OBSERVASI 2026 GANJIL',
    status: 'Aktif',
    rentangPendaftaran: '2026-08-05 - 2026-09-10',
    prasyarat: [
      'Lulus Microteaching minimal nilai B',
      'Minimal 90 SKS',
      'Minimal memasuki Semester 7',
    ],
    jenisAsistensi: 'KKN - Pendidikan',
    semester: 'Ganjil',
    putaran: '1',
  },
  {
    id: 3,
    tahun: '2026',
    tahap: 'Asistensi Mengajar Fasttrack (Luar Negeri) Semester Ganjil 2026',
    deskripsi:
      'AKTIVITAS PENGEMBANGAN DAN IMPLEMENTASI PROGRAM STRATEGIS 2026 GANJIL',
    status: 'Aktif',
    rentangPendaftaran: '2026-07-13 - 2026-07-15',
    prasyarat: [
      'Lulus Microteaching minimal nilai B',
      'Minimal memasuki semester 6',
    ],
    jenisAsistensi: 'Fasttrack',
    semester: 'Ganjil',
    putaran: '1',
  },
  {
    id: 4,
    tahun: '2026',
    tahap: 'Asistensi Mengajar Fasttrack (Luar Negeri) Semester Ganjil 2026',
    deskripsi: 'AKTIVITAS MENGAJAR DAN NONMENGAJAR 2026 GANJIL',
    status: 'Aktif',
    rentangPendaftaran: '2026-07-13 - 2026-07-15',
    prasyarat: [
      'Lulus Microteaching minimal nilai B',
      'Minimal memasuki semester 6',
    ],
    jenisAsistensi: 'Fasttrack',
    semester: 'Ganjil',
    putaran: '1',
  },
  {
    id: 5,
    tahun: '2026',
    tahap: 'Asistensi Mengajar di Satuan Pendidikan Semester Ganjil 2026/2027',
    deskripsi: 'AKTIVITAS ORIENTASI DAN OBSERVASI 2026 GANJIL - PART 2',
    status: 'Aktif',
    rentangPendaftaran: '2026-07-08 - 2026-07-15',
    prasyarat: ['Lulus Microteaching minimal nilai B', 'Minimal 90 SKS'],
    jenisAsistensi: 'KKN - Pendidikan',
    semester: 'Ganjil',
    putaran: '1',
  },
  {
    id: 6,
    tahun: '2025',
    tahap:
      'Asistensi Mengajar di Satuan Pendidikan Semester Genap 2025/2026 (PLP I)',
    deskripsi: 'AKTIVITAS ORIENTASI DAN OBSERVASI 2025 GENAP',
    status: 'Aktif',
    rentangPendaftaran: '2026-03-03 - 2026-07-08',
    prasyarat: ['Minimal 90 SKS', 'Minimal memasuki semester 6'],
    jenisAsistensi: 'KKN - Pendidikan',
    semester: 'Genap',
    putaran: '1',
  },
  {
    id: 7,
    tahun: '2025',
    tahap:
      'Asistensi Mengajar di Satuan Pendidikan Semester Genap 2025/2026 (PLP II)',
    deskripsi: 'AKTIVITAS MENGAJAR DAN NONMENGAJAR',
    status: 'Tidak Aktif',
    rentangPendaftaran: '2026-03-03 - 2026-07-08',
    prasyarat: [
      'Belum Lulus PLP II',
      'Minimal 90 SKS',
      'Minimal memasuki semester 7',
    ],
    jenisAsistensi: 'KKN - Pendidikan',
    semester: 'Genap',
    putaran: '1',
  },
  {
    id: 8,
    tahun: '2025',
    tahap:
      'Asistensi Mengajar di Satuan Pendidikan (PIPS / KKN Kependidikan) Genap 2025/2026',
    deskripsi: 'AKTIVITAS PENGEMBANGAN DAN IMPLEMENTASI PROGRAM STRATEGIS',
    status: 'Tidak Aktif',
    rentangPendaftaran: '2026-03-03 - 2026-04-10',
    prasyarat: ['Minimal 90 SKS', 'Minimal memasuki semester 6'],
    jenisAsistensi: 'KKN - Pendidikan',
    semester: 'Genap',
    putaran: '1',
  },
];

export default function PeriodeAM() {
  const navigate = useNavigate();

  const [data, setData] = useState<PeriodeItem[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [refreshing, setRefreshing] = useState(false);

  const fetchPeriodeAM = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await periodeService.list({
        jenis_program: 'asistensi_mengajar',
        limit: 100,
      });
      setData(
        res.data.map((p) => {
          const semLower = (p.tahun_semester || '').toLowerCase();
          return {
            id: p.id,
            tahun: p.tahun_semester.slice(0, 4) || '-',
            tahap: p.nama,
            deskripsi: `Periode ${p.nama} (${p.tahun_semester})`,
            status: p.status === 'aktif' ? 'Aktif' : 'Tidak Aktif',
            rentangPendaftaran:
              p.tanggal_buka_daftar && p.tanggal_tutup_daftar
                ? `${p.tanggal_buka_daftar} - ${p.tanggal_tutup_daftar}`
                : `${p.tanggal_mulai} - ${p.tanggal_selesai}`,
            prasyarat: [],
            jenisAsistensi: 'Asistensi Mengajar',
            semester: semLower.includes('genap') ? 'Genap' : 'Ganjil',
            putaran: '1',
          };
        }),
      );
    } catch {
      setData([]);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchPeriodeAM();
  }, [fetchPeriodeAM]);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return data;

    return data.filter((item) =>
      [
        item.tahun,
        item.tahap,
        item.deskripsi,
        item.status,
        item.rentangPendaftaran,
        ...item.prasyarat,
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [data, search]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const visibleData = filteredData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function handleDetail(id: number) {
    navigate(`/admin/am/periode-asistensi-mengajar/${id}`);
  }

  function handleDelete(_id: number) {
    window.alert('Penghapusan periode tidak tersedia di server; gunakan aktivasi/penyelesaian periode.');
  }

  function handleRefresh() {
    setSearch('');
    setPage(1);
    void fetchPeriodeAM();
  }

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Periode Asistensi Mengajar
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola periode pelaksanaan kegiatan Asistensi Mengajar.
          </p>
        </div>

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Periode Asistensi Mengajar
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan kelola data periode pelaksanaan Asistensi Mengajar.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            <div className="flex h-9 w-full max-w-[520px] min-w-0 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari tahun, tahap aktivitas, status, atau prasyarat..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="ml-auto flex shrink-0 items-center justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  navigate('/admin/am/periode-asistensi-mengajar/tambah')
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-3.5 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
              >
                <Plus size={15} />
                Tambah Periode
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                title="Refresh data"
                aria-label="Refresh data"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={15}
                  className={refreshing ? 'animate-spin' : ''}
                />
              </button>
            </div>
          </div>
        </div>

        {/* CARD TABEL */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-[1050px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[55px] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO
                  </th>
                  <th className="w-[85px] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    TAHUN
                  </th>
                  <th className="px-3 py-3 text-left text-[9px] font-bold tracking-wide text-[#52627A]">
                    TAHAP AKTIVITAS
                  </th>
                  <th className="w-[105px] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    STATUS
                  </th>
                  <th className="w-[190px] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    RENTANG PENDAFTARAN
                  </th>
                  <th className="w-[210px] px-3 py-3 text-left text-[9px] font-bold tracking-wide text-[#52627A]">
                    PRASYARAT
                  </th>
                  <th className="w-[110px] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    AKSI
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleData.length > 0 ? (
                  visibleData.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF1F7] transition last:border-b-0 hover:bg-[#FCFDFF]"
                    >
                      <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                        {(currentPage - 1) * pageSize + index + 1}
                      </td>

                      <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                        {item.tahun}
                      </td>

                      <td className="px-3 py-4">
                        <p className="text-[10px] font-semibold leading-5 text-[#354760]">
                          {item.tahap}
                        </p>
                        <p className="mt-1 text-[9px] leading-4 text-[#91A0B5]">
                          {item.deskripsi}
                        </p>
                      </td>

                      <td className="px-3 py-4 text-center">
                        <span
                          className={`inline-flex rounded-sm px-2 py-1 text-[9px] font-semibold ${
                            item.status === 'Aktif'
                              ? 'bg-[#E5F7EC] text-[#269653]'
                              : 'bg-[#FDEAEA] text-[#D94A4A]'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                        {item.rentangPendaftaran}
                      </td>

                      <td className="px-3 py-4">
                        {item.prasyarat.length ? (
                          <ul className="list-disc space-y-1 pl-4 text-[10px] leading-4 text-[#465670]">
                            {item.prasyarat.map((syarat) => (
                              <li key={syarat}>{syarat}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-[10px] text-[#91A0B5]">-</span>
                        )}
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDetail(item.id)}
                            title="Lihat detail"
                            aria-label="Lihat detail"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            title="Hapus periode"
                            aria-label="Hapus periode"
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
                      colSpan={7}
                      className="px-4 py-12 text-center text-[11px] text-[#91A0B5]"
                    >
                      Data periode tidak ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              {filteredData.length ? (currentPage - 1) * pageSize + 1 : 0}
              {' - '}
              {Math.min(currentPage * pageSize, filteredData.length)} dari{' '}
              {filteredData.length} data
            </p>

            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={currentPage === 1}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setPage(number)}
                    className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold ${
                      currentPage === number
                        ? 'bg-[#3569F6] text-white'
                        : 'border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC]'
                    }`}
                  >
                    {number}
                  </button>
                ),
              )}

              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={currentPage === totalPages}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
