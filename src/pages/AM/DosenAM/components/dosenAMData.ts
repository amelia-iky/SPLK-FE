export interface MahasiswaAM {
  nim: string;
  nama: string;
  prodi: string;
  sekolah: string;
  kelompok: string;
  pembimbing: string;
  guruPamong?: string;
  kontak: string;
  nilaiPamong?: number;
  nilaiDosen?: number;
  nilaiAkhir?: number;
  statusTagihan?: 'Lengkap' | 'Belum Lengkap';
  statusPenilaian?: 'Sudah Dinilai' | 'Belum Dinilai';
}

export const INITIAL_STUDENTS_AM: MahasiswaAM[] = [
  {
    nim: '8100040810',
    nama: 'dummy40810',
    prodi: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    sekolah: 'SD NEGERI 2 KALIBUKBUK',
    kelompok: 'Kelompok 34',
    pembimbing: 'dummy151 (Dr. I Gede Wirawan, S.Kom., M.T.)',
    guruPamong: 'Dra. Ni Ketut Sekarini, M.Pd.',
    kontak: '081000040810',
    nilaiPamong: 85,
    nilaiDosen: 0,
    nilaiAkhir: 0,
    statusTagihan: 'Belum Lengkap',
    statusPenilaian: 'Belum Dinilai',
  },
  {
    nim: '8100016440',
    nama: 'dummy16440',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SD NEGERI 2 KALIBUKBUK',
    kelompok: 'Kelompok 34',
    pembimbing: 'dummy151 (Dr. I Gede Wirawan, S.Kom., M.T.)',
    guruPamong: 'Dra. Ni Ketut Sekarini, M.Pd.',
    kontak: '081000016440',
    nilaiPamong: 82,
    nilaiDosen: 0,
    nilaiAkhir: 0,
    statusTagihan: 'Belum Lengkap',
    statusPenilaian: 'Belum Dinilai',
  },
  {
    nim: '8100017965',
    nama: 'dummy17965',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SD NEGERI 2 KALIBUKBUK',
    kelompok: 'Kelompok 34',
    pembimbing: 'dummy151 (Dr. I Gede Wirawan, S.Kom., M.T.)',
    guruPamong: 'Dra. Ni Ketut Sekarini, M.Pd.',
    kontak: '081000017965',
    nilaiPamong: 88,
    nilaiDosen: 0,
    nilaiAkhir: 0,
    statusTagihan: 'Belum Lengkap',
    statusPenilaian: 'Belum Dinilai',
  },
  {
    nim: '8100019357',
    nama: 'dummy19357',
    prodi: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    sekolah: 'SD NEGERI 1 BAKTISERAGA',
    kelompok: 'Kelompok 34',
    pembimbing: 'dummy151 (Dr. I Gede Wirawan, S.Kom., M.T.)',
    guruPamong: 'Ketut Astawa, S.Pd., M.Pd.',
    kontak: '081000019357',
    nilaiPamong: 80,
    nilaiDosen: 0,
    nilaiAkhir: 0,
    statusTagihan: 'Belum Lengkap',
    statusPenilaian: 'Belum Dinilai',
  },
  {
    nim: '8100020286',
    nama: 'dummy20286',
    prodi: 'Pendidikan Sosiologi (S1)',
    sekolah: 'SD NEGERI 1 BAKTISERAGA',
    kelompok: 'Kelompok 34',
    pembimbing: 'dummy151 (Dr. I Gede Wirawan, S.Kom., M.T.)',
    guruPamong: 'Ketut Astawa, S.Pd., M.Pd.',
    kontak: '081000020286',
    nilaiPamong: 84,
    nilaiDosen: 0,
    nilaiAkhir: 0,
    statusTagihan: 'Belum Lengkap',
    statusPenilaian: 'Belum Dinilai',
  },
];
