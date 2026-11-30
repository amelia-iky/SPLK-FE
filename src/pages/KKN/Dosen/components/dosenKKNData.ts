export interface DosenKKNProfile {
  fullName: string;
  nip: string;
  nidn: string;
  faculty: string;
  studyProgram: string;
  email: string;
  phone: string;
  photo: string;
}

export interface InfoPenempatanDesa {
  namaDesa: string;
  kecamatan: string;
  kabupaten: string;
  namaKepalaDesa: string;
  telpKepalaDesa: string;
  alamatKantorDesa: string;
  namaKoordinator: string;
  nimKoordinator: string;
  prodiKoordinator: string;
  fakultasKoordinator: string;
  telpKoordinator: string;
  fotoKoordinator: string;
  kelompokNama: string;
  periode: string;
  jumlahMahasiswa: number;
}

export interface MahasiswaKKNItem {
  id: number;
  nim: string;
  nama: string;
  foto: string;
  prodi: string;
  fakultas: string;
  telepon: string;
  statusKeanggotaan: 'Koordinator Desa' | 'Sekretaris' | 'Bendahara' | 'Anggota';
  statusLaporanIndividu: 'Sudah Diunggah' | 'Belum Diunggah';
  fileLaporanUrl?: string;
  jurnalDisetujui: number;
  totalJurnal: number;
  // Skor aspek penilaian bimbingan (20 - 100)
  aspek1Format?: number; // bobot 15%
  aspek2Isi?: number; // bobot 55%
  aspek3Kerapian?: number; // bobot 15%
  aspek4Bahasa?: number; // bobot 15%
  nilaiAkhir?: number;
  statusPenilaian: 'Sudah Dinilai' | 'Belum Dinilai';
}

export interface BuktiKunjunganItem {
  id: number;
  tanggalKunjungan: string;
  keterangan: string;
  gambar: string;
  lokasi: string;
}

export interface BlogKKNItem {
  id: number;
  title: string;
  location: string;
  date: string;
  time: string;
  author: string;
  content: string;
  image: string;
}

export interface SPDKKNItem {
  id: number;
  nomorSPD: string;
  kegiatan: string;
  tanggalKunjungan: string;
  tujuan: string;
  transportasi: string;
  status: 'Disetujui' | 'Menunggu Persetujuan' | 'Selesai';
}

export interface KelompokUjianItem {
  id: number;
  namaDesa: string;
  idKelompok: string;
  namaKecamatan: string;
  namaKabupaten: string;
  koordinator: string;
  jumlahMahasiswa: number;
  statusUjian: 'Belum Dinilai' | 'Sudah Dinilai';
  nilaiUjian?: number;
  catatanPenguji?: string;
}

// ============================================================================
// DATA AWAL / DUMMY
// ============================================================================

export const DEFAULT_DOSEN_KKN_PROFILE: DosenKKNProfile = {
  fullName: 'Dr. I Gede Wirawan, S.Kom., M.T.',
  nip: '198205142008121002',
  nidn: '0814058201',
  faculty: 'Fakultas Teknik dan Kejuruan',
  studyProgram: 'S1 Sistem Informasi',
  email: 'wirawan@undiksha.ac.id',
  phone: '081238491029',
  photo: '',
};

export const INITIAL_PENEMPATAN_KKN: InfoPenempatanDesa = {
  namaDesa: 'Desa BAKAS',
  kecamatan: 'BANJARANGKAN',
  kabupaten: 'Klungkung',
  namaKepalaDesa: 'Kepala Desa Dummy 5105020005',
  telpKepalaDesa: '081905020005',
  alamatKantorDesa: 'Jl. Desa Dummy, No. 5105020005, Bakas, Banjarangkan',
  namaKoordinator: 'Mahasiswa Dummy 31249',
  nimKoordinator: '2214101249',
  prodiKoordinator: 'Hukum dan Kewarganegaraan',
  fakultasKoordinator: 'Hukum dan Ilmu Sosial',
  telpKoordinator: '081400031249',
  fotoKoordinator: '',
  kelompokNama: 'Kelompok 12 KKN Tematik Desa Bakas',
  periode: 'Semester Ganjil 2026/2027',
  jumlahMahasiswa: 10,
};

export const INITIAL_MAHASISWA_KKN: MahasiswaKKNItem[] = [
  {
    id: 1,
    nim: '2214101249',
    nama: 'Mahasiswa Dummy 31249',
    foto: '',
    prodi: 'Hukum dan Kewarganegaraan (S1)',
    fakultas: 'Fakultas Hukum dan Ilmu Sosial',
    telepon: '081400031249',
    statusKeanggotaan: 'Koordinator Desa',
    statusLaporanIndividu: 'Sudah Diunggah',
    fileLaporanUrl: '/dokumen/laporan_dummy31249.pdf',
    jurnalDisetujui: 14,
    totalJurnal: 14,
    aspek1Format: 85,
    aspek2Isi: 88,
    aspek3Kerapian: 90,
    aspek4Bahasa: 85,
    nilaiAkhir: 87.4,
    statusPenilaian: 'Sudah Dinilai',
  },
  {
    id: 2,
    nim: '2215101001',
    nama: 'Amelia Rizky Yuniar',
    foto: '',
    prodi: 'Sistem Informasi (S1)',
    fakultas: 'Fakultas Teknik dan Kejuruan',
    telepon: '081234567891',
    statusKeanggotaan: 'Sekretaris',
    statusLaporanIndividu: 'Sudah Diunggah',
    fileLaporanUrl: '/dokumen/laporan_amelia.pdf',
    jurnalDisetujui: 14,
    totalJurnal: 14,
    aspek1Format: 90,
    aspek2Isi: 92,
    aspek3Kerapian: 95,
    aspek4Bahasa: 90,
    nilaiAkhir: 91.8,
    statusPenilaian: 'Sudah Dinilai',
  },
  {
    id: 3,
    nim: '2215101012',
    nama: 'I Made Aditya Pratama',
    foto: '',
    prodi: 'Sistem Informasi (S1)',
    fakultas: 'Fakultas Teknik dan Kejuruan',
    telepon: '081234567892',
    statusKeanggotaan: 'Bendahara',
    statusLaporanIndividu: 'Sudah Diunggah',
    fileLaporanUrl: '/dokumen/laporan_aditya.pdf',
    jurnalDisetujui: 13,
    totalJurnal: 14,
    aspek1Format: 80,
    aspek2Isi: 85,
    aspek3Kerapian: 85,
    aspek4Bahasa: 80,
    nilaiAkhir: 83.5,
    statusPenilaian: 'Sudah Dinilai',
  },
  {
    id: 4,
    nim: '2215101034',
    nama: 'Ni Putu Ayu Lestari',
    foto: '',
    prodi: 'Pendidikan Teknik Informatika (S1)',
    fakultas: 'Fakultas Teknik dan Kejuruan',
    telepon: '081234567893',
    statusKeanggotaan: 'Anggota',
    statusLaporanIndividu: 'Sudah Diunggah',
    fileLaporanUrl: '/dokumen/laporan_ayu.pdf',
    jurnalDisetujui: 12,
    totalJurnal: 14,
    aspek1Format: 85,
    aspek2Isi: 80,
    aspek3Kerapian: 85,
    aspek4Bahasa: 80,
    nilaiAkhir: 81.5,
    statusPenilaian: 'Sudah Dinilai',
  },
  {
    id: 5,
    nim: '2211831621',
    nama: 'Komang Bagus Wiradharma',
    foto: '',
    prodi: 'Pendidikan Guru Sekolah Dasar (S1)',
    fakultas: 'Fakultas Ilmu Pendidikan',
    telepon: '081234567894',
    statusKeanggotaan: 'Anggota',
    statusLaporanIndividu: 'Sudah Diunggah',
    fileLaporanUrl: '/dokumen/laporan_bagus.pdf',
    jurnalDisetujui: 14,
    totalJurnal: 14,
    aspek1Format: 85,
    aspek2Isi: 86,
    aspek3Kerapian: 80,
    aspek4Bahasa: 85,
    nilaiAkhir: 84.8,
    statusPenilaian: 'Sudah Dinilai',
  },
  {
    id: 6,
    nim: '2214101006',
    nama: 'Ketut Suardika',
    foto: '',
    prodi: 'Ilmu Hukum (S1)',
    fakultas: 'Fakultas Hukum dan Ilmu Sosial',
    telepon: '081234567895',
    statusKeanggotaan: 'Anggota',
    statusLaporanIndividu: 'Sudah Diunggah',
    fileLaporanUrl: '/dokumen/laporan_suardika.pdf',
    jurnalDisetujui: 11,
    totalJurnal: 14,
    statusPenilaian: 'Belum Dinilai',
  },
  {
    id: 7,
    nim: '2214101007',
    nama: 'Ni Luh Made Kartika',
    foto: '',
    prodi: 'Pendidikan Sosiologi (S1)',
    fakultas: 'Fakultas Hukum dan Ilmu Sosial',
    telepon: '081234567896',
    statusKeanggotaan: 'Anggota',
    statusLaporanIndividu: 'Sudah Diunggah',
    fileLaporanUrl: '/dokumen/laporan_kartika.pdf',
    jurnalDisetujui: 12,
    totalJurnal: 14,
    statusPenilaian: 'Belum Dinilai',
  },
  {
    id: 8,
    nim: '2212011008',
    nama: 'I Wayan Arya Putra',
    foto: '',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    fakultas: 'Fakultas Bahasa dan Seni',
    telepon: '081234567897',
    statusKeanggotaan: 'Anggota',
    statusLaporanIndividu: 'Belum Diunggah',
    jurnalDisetujui: 9,
    totalJurnal: 14,
    statusPenilaian: 'Belum Dinilai',
  },
  {
    id: 9,
    nim: '2216011009',
    nama: 'Gede Budi Santosa',
    foto: '',
    prodi: 'Manajemen (S1)',
    fakultas: 'Fakultas Ekonomi',
    telepon: '081234567898',
    statusKeanggotaan: 'Anggota',
    statusLaporanIndividu: 'Belum Diunggah',
    jurnalDisetujui: 8,
    totalJurnal: 14,
    statusPenilaian: 'Belum Dinilai',
  },
  {
    id: 10,
    nim: '2217011010',
    nama: 'Ni Kadek Sintya Dewi',
    foto: '',
    prodi: 'Akuntansi (S1)',
    fakultas: 'Fakultas Ekonomi',
    telepon: '081234567899',
    statusKeanggotaan: 'Anggota',
    statusLaporanIndividu: 'Sudah Diunggah',
    fileLaporanUrl: '/dokumen/laporan_sintya.pdf',
    jurnalDisetujui: 10,
    totalJurnal: 14,
    statusPenilaian: 'Belum Dinilai',
  },
];

export const INITIAL_BUKTI_KUNJUNGAN: BuktiKunjunganItem[] = [
  {
    id: 1,
    tanggalKunjungan: '2026-10-05',
    keterangan: 'Observasi dan silaturahmi awal dengan Kepala Desa dan jajaran perangkat Desa Bakas.',
    gambar: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=800&q=80',
    lokasi: 'Kantor Kepala Desa Bakas, Klungkung',
  },
  {
    id: 2,
    tanggalKunjungan: '2026-10-18',
    keterangan: 'Monitoring pelaksanaan program kerja digitalisasi UMKM dan bimbingan lapangan mahasiswa.',
    gambar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    lokasi: 'Balai Banjar Desa Bakas, Klungkung',
  },
  {
    id: 3,
    tanggalKunjungan: '2026-11-02',
    keterangan: 'Supervisi kegiatan pendampingan belajar literasi anak-anak dan gotong royong kebersihan lingkungan.',
    gambar: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
    lokasi: 'SD Negeri Bakas, Banjarangkan',
  },
  {
    id: 4,
    tanggalKunjungan: '2026-11-15',
    keterangan: 'Evaluasi tengah periode program kerja KKN bersama koordinator desa dan perwakilan warga.',
    gambar: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80',
    lokasi: 'Posko KKN Mahasiswa Desa Bakas',
  },
];

export const INITIAL_BLOG_KKN: BlogKKNItem[] = [
  {
    id: 1,
    title: 'Digitalisasi UMKM Desa Bakas melalui Teknologi Digital',
    location: 'Desa Bakas',
    date: '10 Okt 2026',
    time: '09.30 WITA',
    author: 'Amelia Rizky Yuniar',
    content:
      'Kegiatan digitalisasi UMKM dilaksanakan untuk membantu pelaku usaha lokal memperkenalkan produk kerajinan dan kuliner khas desa melalui media digital dan marketplace. Mahasiswa KKN memberikan pendampingan mengenai fotografi produk, copywriting, dan pembuatan akun katalog digital.',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    title: 'Kegiatan Sosialisasi Mitigasi dan Sanitasi kepada Masyarakat Desa',
    location: 'Desa Bakas',
    date: '08 Okt 2026',
    time: '10.00 WITA',
    author: 'I Made Aditya Pratama',
    content:
      'Mahasiswa melaksanakan kegiatan sosialisasi bersama warga desa dan kader kesehatan lingkungan untuk meningkatkan kesadaran pentingnya pengelolaan sampah berbasis sumber dan tata kelola sanitasi air bersih pemukiman.',
    image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 3,
    title: 'Gotong Royong Membersihkan Lingkungan dan Saluran Irigasi Desa',
    location: 'Desa Bakas',
    date: '05 Okt 2026',
    time: '07.30 WITA',
    author: 'Mahasiswa Dummy 31249',
    content:
      'Aksi gotong royong terpadu dilakukan bersama warga subak dan pemuda desa untuk membersihkan aliran saluran irigasi pertanian serta jalan protokol desa guna mencegah penyumbatan saat musim hujan.',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 4,
    title: 'Pendampingan Belajar Membaca dan Pojok Literasi Anak-Anak',
    location: 'Desa Bakas',
    date: '02 Okt 2026',
    time: '15.00 WITA',
    author: 'Komang Bagus Wiradharma',
    content:
      'Program pojok baca interaktif diselenggarakan mahasiswa KKN di balai desa setiap sore hari. Program ini bertujuan membantu penguatan numerasi dan literasi dasar bagi siswa sekolah dasar.',
    image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 5,
    title: 'Koordinasi Program Kerja Bersama Perangkat dan Tokoh Desa Bakas',
    location: 'Desa Bakas',
    date: '29 Sep 2026',
    time: '13.00 WITA',
    author: 'Mahasiswa Dummy 31249',
    content:
      'Rapat koordinasi dan pemaparan matriks program kerja KKN dilaksanakan di ruang pertemuan kantor desa, dihadiri oleh Perbekel, Sekretaris Desa, dan seluruh Kepala Dusun se-Desa Bakas.',
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80',
  },
];

export const INITIAL_SPD_KKN: SPDKKNItem[] = [
  {
    id: 1,
    nomorSPD: 'SPD/KKN/2026/X/0012',
    kegiatan: 'Observasi dan Koordinasi Awal Desa',
    tanggalKunjungan: '2026-10-05',
    tujuan: 'Desa Bakas, Banjarangkan, Klungkung',
    transportasi: 'Kendaraan Pribadi',
    status: 'Selesai',
  },
  {
    id: 2,
    nomorSPD: 'SPD/KKN/2026/X/0045',
    kegiatan: 'Monitoring dan Evaluasi Tengah Periode KKN',
    tanggalKunjungan: '2026-11-02',
    tujuan: 'Desa Bakas, Banjarangkan, Klungkung',
    transportasi: 'Kendaraan Dinas',
    status: 'Selesai',
  },
  {
    id: 3,
    nomorSPD: 'SPD/KKN/2026/XI/0088',
    kegiatan: 'Pengujian Seminar Hasil Akhir KKN',
    tanggalKunjungan: '2026-11-28',
    tujuan: 'Desa Sumberkima, Gerokgak, Buleleng',
    transportasi: 'Kendaraan Dinas',
    status: 'Disetujui',
  },
  {
    id: 4,
    nomorSPD: 'SPD/KKN/2026/XII/0104',
    kegiatan: 'Penarikan Mahasiswa KKN dari Desa',
    tanggalKunjungan: '2026-12-10',
    tujuan: 'Desa Bakas, Banjarangkan, Klungkung',
    transportasi: 'Kendaraan Pribadi',
    status: 'Menunggu Persetujuan',
  },
];

export const INITIAL_KELOMPOK_UJIAN: KelompokUjianItem[] = [
  {
    id: 1,
    namaDesa: 'SUMBERKIMA',
    idKelompok: '4360',
    namaKecamatan: 'GEROKGAK',
    namaKabupaten: 'Kabupaten Buleleng',
    koordinator: 'Gede Arya Pratama (2215101099)',
    jumlahMahasiswa: 10,
    statusUjian: 'Belum Dinilai',
  },
  {
    id: 2,
    namaDesa: 'PEJARAKAN',
    idKelompok: '4361',
    namaKecamatan: 'GEROKGAK',
    namaKabupaten: 'Kabupaten Buleleng',
    koordinator: 'Kadek Dwi Lestari (2214101088)',
    jumlahMahasiswa: 10,
    statusUjian: 'Belum Dinilai',
  },
];
