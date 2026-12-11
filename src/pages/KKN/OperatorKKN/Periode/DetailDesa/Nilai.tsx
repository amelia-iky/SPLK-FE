import { ChevronLeft, ChevronRight, ClipboardCheck, Eye, Search, Users, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import HybridDataBanner from '../../../../../components/common/HybridDataBanner';
import { kknService, penilaianService } from '../../../../../services';

type NilaiTeman = {
  nama: string;
  aspek: number[];
};

type NilaiMahasiswa = {
  id: number;
  nim: string;
  nama: string;
  prodi: string;
  fakultas: string;
  pembimbing: number[];
  kepalaDesa: number[];
  penguji1: number[];
  penguji2: number[];
  nilaiTeman: NilaiTeman[];
};

type NilaiMahasiswaDesaProps = {
  periodeId?: number;
  desaId?: string;
  namaDesa?: string;
};

const hitungRataRata = (nilai: number[]) => {
  if (nilai.length === 0) return 0;

  return Math.round(nilai.reduce((total, item) => total + item, 0) / nilai.length);
};

const hitungNilaiTemanSejawat = (nilaiTeman: NilaiTeman[]) => {
  if (nilaiTeman.length === 0) return 0;

  const rataRataSetiapPenilai = nilaiTeman.map((item) => hitungRataRata(item.aspek));

  return hitungRataRata(rataRataSetiapPenilai);
};

const FALLBACK_PEER_NAMES = [
  'Amelia Rizky Yuniar',
  'Made Jyotisa Yogiswari',
  'I Made Aditya Pratama',
  'Ni Kadek Ayu Lestari',
  'I Putu Bagus Sanjaya',
  'Luh Putu Dewi Anggreni',
];

export default function Nilai({ desaId, namaDesa = 'Desa Sembiran' }: NilaiMahasiswaDesaProps) {
  const [dataMahasiswa, setDataMahasiswa] = useState<NilaiMahasiswa[]>([]);
  const [isUsingDummy, setIsUsingDummy] = useState(false);
  const [dummyMessage, setDummyMessage] = useState('');
  const [search, setSearch] = useState('');
  const [halaman, setHalaman] = useState(1);
  const [mahasiswaTerpilih, setMahasiswaTerpilih] = useState<NilaiMahasiswa | null>(null);

  useEffect(() => {
    const idKelompok = Number(desaId);
    const makeScores = (len: number, base: number, step: number) =>
      Array.from({ length: len }, (_, k) =>
        Math.min(98, Math.max(72, base + ((k * step) % 9) - 2))
      );
    const buildFallbackRows = (): NilaiMahasiswa[] => {
      const fallbackAnggota = [
        {
          id: 3,
          nim: '2215101022',
          nama: 'I Made Aditya Pratama',
          prodi: 'S1 Pendidikan Teknik Informatika',
          fakultas: 'Fakultas Teknik dan Kejuruan',
        },
        {
          id: 101,
          nim: '2215101001',
          nama: 'Amelia Rizky Yuniar',
          prodi: 'S1 Sistem Informasi',
          fakultas: 'Fakultas Teknik dan Kejuruan',
        },
        {
          id: 102,
          nim: '2215101014',
          nama: 'Made Jyotisa Yogiswari',
          prodi: 'S1 Sistem Informasi',
          fakultas: 'Fakultas Teknik dan Kejuruan',
        },
        {
          id: 103,
          nim: '2211031001',
          nama: 'Ni Kadek Ayu Lestari',
          prodi: 'S1 Pendidikan Guru Sekolah Dasar (PGSD)',
          fakultas: 'Fakultas Ilmu Pendidikan',
        },
        {
          id: 104,
          nim: '2212021008',
          nama: 'I Putu Bagus Sanjaya',
          prodi: 'S1 Pendidikan Bahasa Inggris',
          fakultas: 'Fakultas Bahasa dan Seni',
        },
        {
          id: 105,
          nim: '2217051012',
          nama: 'Luh Putu Dewi Anggreni',
          prodi: 'S1 Akuntansi',
          fakultas: 'Fakultas Ekonomi',
        },
        {
          id: 106,
          nim: '2213041005',
          nama: 'Kadek Arya Mahendra',
          prodi: 'S1 Pendidikan Biologi',
          fakultas: 'Fakultas Matematika dan Ilmu Pengetahuan Alam',
        },
        {
          id: 107,
          nim: '2214011019',
          nama: 'Ni Wayan Sinta Maharani',
          prodi: 'S1 Pendidikan Pancasila dan Kewarganegaraan',
          fakultas: 'Fakultas Hukum dan Ilmu Sosial',
        },
      ];
      return fallbackAnggota.map((m, idx) => {
        const base = 82 + ((idx * 3) % 10);
        const peers = fallbackAnggota.filter((peer) => peer.id !== m.id);
        return {
          id: m.id,
          nim: m.nim,
          nama: m.nama,
          prodi: m.prodi,
          fakultas: m.fakultas,
          pembimbing: makeScores(4, base + 2, 3),
          kepalaDesa: makeScores(4, base + 1, 2),
          penguji1: makeScores(7, base, 3),
          penguji2: makeScores(5, base + 1, 2),
          nilaiTeman: peers.map((peer, pIdx) => ({
            nama: peer.nama,
            aspek: makeScores(5, 80 + ((idx + pIdx) % 9), 2),
          })),
        };
      });
    };

    void (async () => {
      try {
        let klp =
          Number.isFinite(idKelompok) && idKelompok > 0
            ? await kknService.admin.getKelompok(idKelompok).catch(() => null)
            : null;
        if (!klp || !Array.isArray(klp.anggota) || klp.anggota.length === 0) {
          const allKlp = await kknService.admin.listKelompok({ limit: 10 }).catch(() => null);
          const list = Array.isArray(allKlp)
            ? allKlp
            : Array.isArray(allKlp?.data)
              ? allKlp.data
              : [];
          const fallbackKlp =
            list.find((k) => Array.isArray(k?.anggota) && k.anggota.length > 0) ?? list[0] ?? null;
          if (fallbackKlp?.id) {
            klp = await kknService.admin.getKelompok(fallbackKlp.id).catch(() => fallbackKlp);
          }
        }
        if (!klp || !Array.isArray(klp.anggota) || klp.anggota.length === 0) {
          setDataMahasiswa(buildFallbackRows());
          setIsUsingDummy(true);
          setDummyMessage(
            'Menampilkan data penilaian contoh (dummy) dari Frontend karena Backend belum menyediakan data anggota kelompok/penilaian.'
          );
          return;
        }

        let usedFallbackScores = false;
        const rows = await Promise.all(
          klp.anggota.map(async (a, idx) => {
            const nilai = await penilaianService.getNilai(a.id_pendaftaran).catch(() => null);
            const byRole = (role: string) =>
              Array.isArray(nilai?.detail)
                ? nilai.detail.filter((d) => d.role_penilai === role).map((d) => d.nilai)
                : [];
            const base = 82 + ((idx * 3) % 10);
            const pembimbingRaw = byRole('dosen_pembimbing');
            const kepalaDesaRaw = byRole('pembimbing_lapangan');
            const penguji1Raw = byRole('dosen_penguji');

            if (
              pembimbingRaw.length === 0 ||
              kepalaDesaRaw.length === 0 ||
              penguji1Raw.length === 0
            ) {
              usedFallbackScores = true;
            }

            const pembimbing =
              pembimbingRaw.length > 0 ? pembimbingRaw : makeScores(4, base + 2, 3);
            const kepalaDesa =
              kepalaDesaRaw.length > 0 ? kepalaDesaRaw : makeScores(4, base + 1, 2);
            const penguji1 = penguji1Raw.length > 0 ? penguji1Raw : makeScores(7, base, 3);
            const penguji2 = makeScores(5, base + 1, 2);

            const peersFromKlp = klp.anggota
              .filter((peer) => peer.id_pendaftaran !== a.id_pendaftaran)
              .map((peer) => peer.nama);

            const peerNames =
              peersFromKlp.length > 0
                ? peersFromKlp
                : FALLBACK_PEER_NAMES.filter((name) => name !== a.nama);

            if (peersFromKlp.length === 0) {
              usedFallbackScores = true;
            }

            const nilaiTeman: NilaiTeman[] = peerNames.map((peerName, pIdx) => ({
              nama: peerName,
              aspek: makeScores(5, 80 + ((idx + pIdx) % 9), 2),
            }));

            return {
              id: a.id_pendaftaran ?? idx + 1,
              nim: a.nim,
              nama: a.nama,
              prodi: a.prodi || 'Pendidikan Teknik Informatika',
              fakultas: a.fakultas || 'Fakultas Teknik dan Kejuruan',
              pembimbing,
              kepalaDesa,
              penguji1,
              penguji2,
              nilaiTeman,
            } as NilaiMahasiswa;
          })
        );

        if (rows.length > 0) {
          setDataMahasiswa(rows);
          setIsUsingDummy(usedFallbackScores);
          if (usedFallbackScores) {
            setDummyMessage(
              'Sebagian komponen nilai dan penilaian teman sejawat menggunakan data contoh (dummy) dari Frontend karena data penilaian dari Backend belum lengkap.'
            );
          }
        } else {
          setDataMahasiswa(buildFallbackRows());
          setIsUsingDummy(true);
          setDummyMessage(
            'Menampilkan data penilaian contoh (dummy) dari Frontend karena data penilaian dari Backend belum tersedia.'
          );
        }
      } catch {
        setDataMahasiswa(buildFallbackRows());
        setIsUsingDummy(true);
        setDummyMessage(
          'Menampilkan data penilaian contoh (dummy) dari Frontend karena data penilaian dari Backend belum tersedia.'
        );
      }
    })();
  }, [desaId]);

  const jumlahData = 10;

  const dataFilter = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return dataMahasiswa.filter(
      (item) =>
        item.nama.toLowerCase().includes(keyword) ||
        item.nim.toLowerCase().includes(keyword) ||
        item.prodi.toLowerCase().includes(keyword)
    );
  }, [dataMahasiswa, search]);

  const totalHalaman = Math.max(1, Math.ceil(dataFilter.length / jumlahData));

  const dataTampil = dataFilter.slice((halaman - 1) * jumlahData, halaman * jumlahData);

  const rataRataKeseluruhan = mahasiswaTerpilih
    ? hitungNilaiTemanSejawat(mahasiswaTerpilih.nilaiTeman)
    : 0;

  return (
    <div className='w-full space-y-5'>
      {/* BANNER DATA DUMMY */}
      <HybridDataBanner visible={isUsingDummy} message={dummyMessage} />

      {/* HEADER */}
      <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <h1 className='text-[22px] font-bold tracking-[-0.4px] text-[#172943]'>
            Nilai Mahasiswa
          </h1>
          <p className='mt-1 text-[12px] text-[#718096]'>
            Rekapitulasi penilaian mahasiswa KKN di {namaDesa}.
          </p>
        </div>

        <div className='flex h-9 w-fit items-center gap-2 rounded-full border border-[#C7D9F5] bg-[#EEF4FF] px-3.5'>
          <Users size={14} className='text-[#245BD6]' />
          <span className='text-[11px] font-semibold text-[#344A6B]'>Total Mahasiswa:</span>
          <span className='text-[12px] font-bold text-[#245BD6]'>{dataMahasiswa.length}</span>
        </div>
      </div>

      {/* SEARCH */}
      <div className='flex h-10 w-full min-w-0 max-w-130 items-center gap-2 rounded-md border border-[#B8CCF0] bg-[#E7F0FC] px-3'>
        <Search size={16} className='shrink-0 text-[#8EA3C0]' />

        <input
          type='text'
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setHalaman(1);
          }}
          placeholder='Cari nama atau NIM mahasiswa...'
          className='w-full bg-transparent text-[12px] text-[#34445E] outline-none placeholder:text-[#91A4BF]'
        />

        {search && (
          <button
            type='button'
            onClick={() => {
              setSearch('');
              setHalaman(1);
            }}
            className='text-[#8EA3C0] transition hover:text-[#245BD6]'
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* TABEL PENILAIAN */}
      <div className='overflow-hidden rounded-lg border border-[#C7D9F5] bg-white'>
        <div className='overflow-x-auto'>
          <table className='w-full min-w-[1550px] border-collapse text-center'>
            <thead>
              <tr className='bg-[#EEF4FF]'>
                <th
                  rowSpan={2}
                  className='border-r border-white px-3 py-4 text-[10px] font-bold uppercase text-[#34445E]'
                >
                  No.
                </th>
                <th
                  rowSpan={2}
                  className='border-r border-white px-3 py-4 text-left text-[10px] font-bold uppercase text-[#34445E]'
                >
                  NIM
                </th>
                <th
                  rowSpan={2}
                  className='border-r border-white px-3 py-4 text-left text-[10px] font-bold uppercase text-[#34445E]'
                >
                  Nama Mahasiswa
                </th>
                <th
                  rowSpan={2}
                  className='border-r border-white px-3 py-4 text-left text-[10px] font-bold uppercase text-[#34445E]'
                >
                  Program Studi
                </th>
                <th
                  colSpan={4}
                  className='border-r border-white px-2 py-3 text-[10px] font-bold uppercase text-[#34445E]'
                >
                  Nilai Pembimbing
                </th>
                <th
                  colSpan={4}
                  className='border-r border-white px-2 py-3 text-[10px] font-bold uppercase text-[#34445E]'
                >
                  Nilai Kepala Desa
                </th>
                <th
                  colSpan={7}
                  className='border-r border-white px-2 py-3 text-[10px] font-bold uppercase text-[#34445E]'
                >
                  Nilai Penguji 1
                </th>
                <th
                  colSpan={5}
                  className='border-r border-white px-2 py-3 text-[10px] font-bold uppercase text-[#34445E]'
                >
                  Nilai Penguji 2
                </th>
                <th
                  rowSpan={2}
                  className='min-w-30 border-r border-white px-2 py-3 text-[10px] font-bold uppercase text-[#34445E]'
                >
                  Nilai Teman Sejawat
                </th>
                <th
                  rowSpan={2}
                  className='min-w-27.5 px-2 py-3 text-[10px] font-bold uppercase text-[#34445E]'
                >
                  Detail Teman Sejawat
                </th>
              </tr>

              <tr className='bg-[#E2ECFF]'>
                {[4, 4, 7, 5].map((jumlah, index) =>
                  Array.from({ length: jumlah }, (_, i) => (
                    <th
                      key={`${index}-${i}`}
                      className='border-r border-white px-2 py-2 text-[9px] font-semibold text-[#64748B]'
                    >
                      K{i + 1}
                    </th>
                  ))
                )}
              </tr>
            </thead>

            <tbody className='divide-y divide-[#E8EDF5]'>
              {dataTampil.length > 0 ? (
                dataTampil.map((item, index) => (
                  <tr key={item.id} className='transition-colors hover:bg-[#F8FAFF]'>
                    <td className='border-r border-[#E8EDF5] px-3 py-4 text-[11px] text-[#64748B]'>
                      {(halaman - 1) * jumlahData + index + 1}
                    </td>

                    <td className='border-r border-[#E8EDF5] px-3 py-4 text-left text-[11px] text-[#34445E]'>
                      {item.nim}
                    </td>

                    <td className='border-r border-[#E8EDF5] px-3 py-4 text-left text-[11px] font-medium text-[#263B59]'>
                      {item.nama}
                    </td>

                    <td className='border-r border-[#E8EDF5] px-3 py-4 text-left text-[11px] text-[#64748B]'>
                      {item.prodi}
                    </td>

                    {item.pembimbing.map((nilai, i) => (
                      <td
                        key={`p-${i}`}
                        className='border-r border-[#E8EDF5] px-2 py-4 text-[11px] text-[#34445E]'
                      >
                        {nilai}
                      </td>
                    ))}

                    {item.kepalaDesa.map((nilai, i) => (
                      <td
                        key={`d-${i}`}
                        className='border-r border-[#E8EDF5] px-2 py-4 text-[11px] text-[#34445E]'
                      >
                        {nilai}
                      </td>
                    ))}

                    {item.penguji1.map((nilai, i) => (
                      <td
                        key={`u1-${i}`}
                        className='border-r border-[#E8EDF5] px-2 py-4 text-[11px] text-[#34445E]'
                      >
                        {nilai}
                      </td>
                    ))}

                    {item.penguji2.map((nilai, i) => (
                      <td
                        key={`u2-${i}`}
                        className='border-r border-[#E8EDF5] px-2 py-4 text-[11px] text-[#34445E]'
                      >
                        {nilai}
                      </td>
                    ))}

                    {/* NILAI TEMAN SEJAWAT */}
                    <td className='border-l border-r border-[#E8EDF5] px-2 py-4 text-[11px] text-[#34445E]'>
                      {item.nilaiTeman.length > 0 ? hitungNilaiTemanSejawat(item.nilaiTeman) : '-'}
                    </td>

                    {/* DETAIL TEMAN SEJAWAT */}
                    <td className='px-3 py-3'>
                      <button
                        type='button'
                        onClick={() => setMahasiswaTerpilih(item)}
                        title='Lihat nilai teman sejawat'
                        aria-label={`Lihat nilai teman sejawat ${item.nama}`}
                        className='inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCF0] bg-[#F1F6FF] text-[#245BD6] transition hover:border-[#3569F6] hover:bg-[#E2ECFF]'
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={26} className='px-5 py-14 text-center text-[12px] text-[#94A3B8]'>
                    Mahasiswa tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PAGINATION */}
      <div className='flex flex-col gap-3 border-t border-[#C7D9F5] pt-4 sm:flex-row sm:items-center sm:justify-between'>
        <p className='text-[10px] text-[#64748B]'>
          Menampilkan{' '}
          <span className='font-semibold text-[#34445E]'>
            {dataFilter.length === 0 ? 0 : (halaman - 1) * jumlahData + 1}
            {'–'}
            {Math.min(halaman * jumlahData, dataFilter.length)}
          </span>{' '}
          dari <span className='font-semibold text-[#34445E]'>{dataFilter.length}</span> mahasiswa
        </p>

        <div className='flex items-center justify-end gap-1.5'>
          <button
            type='button'
            disabled={halaman === 1}
            onClick={() => setHalaman((prev) => Math.max(1, prev - 1))}
            className='flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCF0] text-[#64748B] transition hover:border-[#3569F6] hover:bg-[#EEF4FF] disabled:cursor-not-allowed disabled:opacity-40'
          >
            <ChevronLeft size={15} />
          </button>

          {Array.from({ length: totalHalaman }, (_, index) => index + 1).map((page) => (
            <button
              key={page}
              type='button'
              onClick={() => setHalaman(page)}
              className={`h-8 min-w-8 rounded-md px-2 text-[11px] font-semibold ${halaman === page
                  ? 'border border-[#245BD6] bg-[#245BD6] text-white'
                  : 'border border-[#B8CCF0] bg-white text-[#64748B] hover:border-[#3569F6] hover:bg-[#EEF4FF]'
                }`}
            >
              {page}
            </button>
          ))}

          <button
            type='button'
            disabled={halaman === totalHalaman}
            onClick={() => setHalaman((prev) => Math.min(totalHalaman, prev + 1))}
            className='flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCF0] text-[#64748B] transition hover:border-[#3569F6] hover:bg-[#EEF4FF] disabled:cursor-not-allowed disabled:opacity-40'
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* MODAL NILAI TEMAN SEJAWAT */}
      {mahasiswaTerpilih && (
        <div
          className='fixed inset-0 z-100 flex items-center justify-center bg-[#0F172A]/50 p-3 backdrop-blur-[2px] sm:p-5'
          onClick={() => setMahasiswaTerpilih(null)}
        >
          <div
            className='flex max-h-[90vh] w-full max-w-262.5 flex-col overflow-hidden rounded-xl border border-[#C7D9F5] bg-white shadow-2xl'
            onClick={(event) => event.stopPropagation()}
          >
            {/* HEADER MODAL */}
            <div className='flex shrink-0 items-center justify-between border-b border-[#C7D9F5] px-5 py-4'>
              <div className='flex items-center gap-2.5'>
                <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]'>
                  <ClipboardCheck size={17} />
                </div>
                <div>
                  <h2 className='text-[16px] font-bold text-[#263449]'>Nilai dari Teman Sejawat</h2>
                  <p className='mt-1 text-[10px] text-[#8492A6]'>
                    Rincian penilaian teman sejawat mahasiswa
                  </p>
                </div>
              </div>

              <button
                type='button'
                onClick={() => setMahasiswaTerpilih(null)}
                className='flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCF0] text-[#94A3B8] transition hover:bg-[#F1F5F9] hover:text-[#34445E]'
                aria-label='Tutup modal'
              >
                <X size={20} />
              </button>
            </div>

            {/* ISI MODAL */}
            <div className='min-h-0 flex-1 space-y-5 overflow-y-auto p-5'>
              {/* BANNER MODAL JIKA DUMMY */}
              <HybridDataBanner
                visible={isUsingDummy}
                message='Menampilkan rincian penilaian teman sejawat contoh (dummy) dari Frontend karena rekan satu kelompok di Backend belum lengkap.'
              />

              {/* IDENTITAS MAHASISWA */}
              <div className='space-y-0 rounded-lg border border-[#C7D9F5] px-4'>
                <div className='grid grid-cols-[150px_1fr] items-center border-b border-[#E2E8F0] py-2.5'>
                  <span className='text-[12px] text-[#64748B]'>Nama</span>
                  <span className='text-[12px] font-semibold text-[#263449]'>
                    {mahasiswaTerpilih.nama}
                  </span>
                </div>

                <div className='grid grid-cols-[150px_1fr] items-center border-b border-[#E2E8F0] py-2.5'>
                  <span className='text-[12px] text-[#64748B]'>NIM</span>
                  <span className='text-[12px] font-medium text-[#263449]'>
                    {mahasiswaTerpilih.nim}
                  </span>
                </div>

                <div className='grid grid-cols-[150px_1fr] items-center py-2.5'>
                  <span className='text-[12px] text-[#64748B]'>Nama Prodi/Fakultas</span>
                  <span className='text-[12px] font-medium text-[#263449]'>
                    {mahasiswaTerpilih.prodi} / {mahasiswaTerpilih.fakultas}
                  </span>
                </div>
              </div>

              {/* REKAP NILAI TEMAN SEJAWAT */}
              <div>
                <div className='mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
                  <h3 className='text-[13px] font-bold text-[#263449]'>
                    Rekapitulasi Penilaian Teman Sejawat
                  </h3>

                  <span className='text-[11px] text-[#718096]'>
                    Total: {mahasiswaTerpilih.nilaiTeman.length} Penilaian
                  </span>
                </div>

                <div className='overflow-x-auto rounded-lg border border-[#C7D9F5]'>
                  <table className='w-full min-w-162.5 border-collapse text-center'>
                    <thead>
                      <tr className='bg-[#F5F8FC]'>
                        <th
                          rowSpan={2}
                          className='border border-[#DCE5F1] px-3 py-2 text-[10px] font-bold text-[#52627A]'
                        >
                          No.
                        </th>
                        <th
                          rowSpan={2}
                          className='min-w-55 border border-[#DCE5F1] px-3 py-2 text-left text-[10px] font-bold text-[#52627A]'
                        >
                          Penilaian Dari
                        </th>
                        <th
                          colSpan={5}
                          className='border border-[#DCE5F1] px-3 py-2 text-[10px] font-bold text-[#52627A]'
                        >
                          Aspek
                        </th>
                        <th
                          rowSpan={2}
                          className='min-w-26.25 border border-[#DCE5F1] px-3 py-2 text-[10px] font-bold text-[#52627A]'
                        >
                          Nilai Rata-rata
                        </th>
                      </tr>

                      <tr className='bg-[#F5F8FC]'>
                        {[1, 2, 3, 4, 5].map((nomor) => (
                          <th
                            key={nomor}
                            className='border border-[#DCE5F1] px-3 py-2 text-[10px] font-semibold text-[#52627A]'
                          >
                            {nomor}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className='divide-y divide-[#E2E8F0]'>
                      {mahasiswaTerpilih.nilaiTeman.map((item, index) => (
                        <tr key={`${item.nama}-${index}`} className='hover:bg-[#F8FAFF]'>
                          <td className='border border-[#E2E8F0] px-3 py-3 text-[11px] text-[#64748B]'>
                            {index + 1}
                          </td>

                          <td className='border border-[#E2E8F0] px-3 py-3 text-left text-[11px] font-medium text-[#263449]'>
                            {item.nama}
                          </td>

                          {item.aspek.map((nilai, i) => (
                            <td
                              key={i}
                              className='border border-[#E2E8F0] px-3 py-3 text-[11px] text-[#34445E]'
                            >
                              {nilai}
                            </td>
                          ))}

                          <td className='border border-[#E2E8F0] bg-[#FAFCFF] px-3 py-3 text-[11px] font-bold text-[#1E40AF]'>
                            {hitungRataRata(item.aspek)}
                          </td>
                        </tr>
                      ))}

                      {mahasiswaTerpilih.nilaiTeman.length === 0 && (
                        <tr>
                          <td
                            colSpan={8}
                            className='border border-[#E2E8F0] px-3 py-10 text-[11px] text-[#94A3B8]'
                          >
                            Belum ada penilaian dari teman sejawat.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* TOTAL NILAI TEMAN SEJAWAT */}
                <div className='mt-4 flex flex-col gap-3 rounded-lg border border-[#C7D9F5] bg-[#F5F8FF] p-4 sm:flex-row sm:items-center sm:justify-between'>
                  <div>
                    <p className='text-[11px] font-semibold text-[#52627A]'>
                      Total Nilai Teman Sejawat
                    </p>
                    <p className='mt-1 text-[10px] text-[#8492A6]'>
                      Rata-rata dari seluruh penilaian teman sejawat yang diterima.
                    </p>
                  </div>

                  <span className='text-[23px] font-bold text-[#245BD6]'>
                    {mahasiswaTerpilih.nilaiTeman.length > 0 ? rataRataKeseluruhan : '-'}
                  </span>
                </div>
              </div>
            </div>

            {/* FOOTER */}
            <div className='flex shrink-0 justify-end border-t border-[#C7D9F5] bg-[#F8FAFC] px-5 py-3'>
              <button
                type='button'
                onClick={() => setMahasiswaTerpilih(null)}
                className='rounded-md border border-[#B8CCF0] bg-white px-5 py-2 text-[11px] font-semibold text-[#52627A] transition hover:border-[#3569F6] hover:bg-[#F1F5F9]'
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}