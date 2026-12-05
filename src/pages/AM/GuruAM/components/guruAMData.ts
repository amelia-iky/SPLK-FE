export interface MahasiswaGuruAM {
  nim: string;
  nama: string;
  prodi: string;
  sekolah: string;
  kelompok: string;
  pembimbing: string; // Dosen Pembimbing
  guruPamong: string; // Guru Pamong
  kontak: string;
  nilaiPamong?: number;
  nilaiDosen?: number;
  nilaiAkhir?: number;
  statusTagihan?: 'Lengkap' | 'Belum Lengkap';
  statusPenilaian?: 'Sudah Dinilai' | 'Belum Dinilai';
}

export const INITIAL_STUDENTS_GURU_AM: MahasiswaGuruAM[] = [
  {
    nim: '8100040810',
    nama: 'dummy40810',
    prodi: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    sekolah: 'SD NEGERI 2 KALIBUKBUK',
    kelompok: 'Kelompok 34',
    pembimbing: 'Dr. I Gede Wirawan, S.Kom., M.T.',
    guruPamong: 'Dra. Ni Ketut Sekarini, M.Pd.',
    kontak: '081000040810',
    nilaiPamong: 85,
    nilaiDosen: 86,
    nilaiAkhir: 85.5,
    statusTagihan: 'Lengkap',
    statusPenilaian: 'Sudah Dinilai',
  },
  {
    nim: '8100016440',
    nama: 'dummy16440',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SD NEGERI 2 KALIBUKBUK',
    kelompok: 'Kelompok 34',
    pembimbing: 'Dr. I Gede Wirawan, S.Kom., M.T.',
    guruPamong: 'Dra. Ni Ketut Sekarini, M.Pd.',
    kontak: '081000016440',
    nilaiPamong: 0,
    nilaiDosen: 82,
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
    pembimbing: 'Dr. I Gede Wirawan, S.Kom., M.T.',
    guruPamong: 'Dra. Ni Ketut Sekarini, M.Pd.',
    kontak: '081000017965',
    nilaiPamong: 0,
    nilaiDosen: 88,
    nilaiAkhir: 0,
    statusTagihan: 'Belum Lengkap',
    statusPenilaian: 'Belum Dinilai',
  },
  {
    nim: '8100019357',
    nama: 'dummy19357',
    prodi: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    sekolah: 'SD NEGERI 2 KALIBUKBUK',
    kelompok: 'Kelompok 34',
    pembimbing: 'Dr. I Gede Wirawan, S.Kom., M.T.',
    guruPamong: 'Dra. Ni Ketut Sekarini, M.Pd.',
    kontak: '081000019357',
    nilaiPamong: 88,
    nilaiDosen: 84,
    nilaiAkhir: 86.0,
    statusTagihan: 'Lengkap',
    statusPenilaian: 'Sudah Dinilai',
  },
  {
    nim: '8100020286',
    nama: 'dummy20286',
    prodi: 'Pendidikan Sosiologi (S1)',
    sekolah: 'SD NEGERI 2 KALIBUKBUK',
    kelompok: 'Kelompok 34',
    pembimbing: 'Dr. I Gede Wirawan, S.Kom., M.T.',
    guruPamong: 'Dra. Ni Ketut Sekarini, M.Pd.',
    kontak: '081000020286',
    nilaiPamong: 0,
    nilaiDosen: 80,
    nilaiAkhir: 0,
    statusTagihan: 'Belum Lengkap',
    statusPenilaian: 'Belum Dinilai',
  },
];
