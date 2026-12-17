import type {
  DokumenItem,
  DosenDetail,
  Fakultas,
  InstrumenPenilaian,
  JurnalItem,
  Jurusan,
  LogAktivitasItem,
  LogbookItem,
  MahasiswaDetail,
  PegawaiDetail,
  PembimbingLapangan,
  PembimbingLapanganDetail,
  PendaftaranDetail,
  PengumumanItem,
  Periode,
  ProgramStudi,
  SPDItem,
  TempatProgram,
  UserListItem,
  VerifikasiPengujiResponse,
} from '../types/api';

const STORE_KEY = 'splk_standalone_dummy_db_v9';

export interface DummyKelompokKKN {
  id: number;
  id_periode: number;
  nama_kelompok: string;
  desa: string;
  kecamatan: string;
  kabupaten: string;
  id_dosen?: number | null;
  nama_dosen?: string | null;
  id_pembimbing_lapangan?: number | null;
  nama_pembimbing_lapangan?: string | null;
  anggota: Array<{
    id_peserta_program: number;
    id_pendaftaran?: number;
    nim: string;
    nama: string;
    prodi: string;
    fakultas?: string;
    no_hp?: string;
    is_ketua: boolean;
  }>;
}

export interface DummyNilaiEntry {
  pendaftaran_id: number;
  id_instrumen: number;
  nilai: number;
  catatan: string | null;
  nama_penilai: string;
  tanggal_nilai: string;
}

export interface DummyDB {
  fakultas: Fakultas[];
  jurusan: Jurusan[];
  programStudi: ProgramStudi[];
  periode: Periode[];
  tempatProgram: TempatProgram[];
  pembimbingLapangan: PembimbingLapangan[];
  users: UserListItem[];
  mahasiswa: MahasiswaDetail[];
  dosen: DosenDetail[];
  pegawai: PegawaiDetail[];
  pembimbingLapanganDetail: PembimbingLapanganDetail[];
  pendaftaran: PendaftaranDetail[];
  dokumen: DokumenItem[];
  jurnal: JurnalItem[];
  logbook: LogbookItem[];
  instrumen: InstrumenPenilaian[];
  nilai: DummyNilaiEntry[];
  verifikasiPenguji: VerifikasiPengujiResponse[];
  pengumuman: PengumumanItem[];
  spd: SPDItem[];
  kknKelompok: DummyKelompokKKN[];
  logAktivitas: LogAktivitasItem[];
}

function createInitialDB(): DummyDB {
  return {
    fakultas: [
      { id: 1, nama: 'Fakultas Teknik dan Kejuruan', kode: 'FTK' },
      { id: 2, nama: 'Fakultas Ilmu Pendidikan', kode: 'FIP' },
      { id: 3, nama: 'Fakultas Bahasa dan Seni', kode: 'FBS' },
      { id: 4, nama: 'Fakultas Ekonomi', kode: 'FE' },
      { id: 5, nama: 'Fakultas Matematika dan Ilmu Pengetahuan Alam', kode: 'FMIPA' },
      { id: 6, nama: 'Fakultas Hukum dan Ilmu Sosial', kode: 'FHIS' },
    ],
    jurusan: [
      { id: 1, id_fakultas: 1, nama: 'Teknik Informatika', kode_jurusan: 'TI', nama_fakultas: 'Fakultas Teknik dan Kejuruan' },
      { id: 2, id_fakultas: 1, nama: 'Teknologi Industri', kode_jurusan: 'TIND', nama_fakultas: 'Fakultas Teknik dan Kejuruan' },
      { id: 3, id_fakultas: 2, nama: 'Pendidikan Dasar', kode_jurusan: 'PD', nama_fakultas: 'Fakultas Ilmu Pendidikan' },
      { id: 4, id_fakultas: 3, nama: 'Bahasa Asing', kode_jurusan: 'BA', nama_fakultas: 'Fakultas Bahasa dan Seni' },
      { id: 5, id_fakultas: 4, nama: 'Manajemen', kode_jurusan: 'MNJ', nama_fakultas: 'Fakultas Ekonomi' },
      { id: 6, id_fakultas: 6, nama: 'Ilmu Hukum', kode_jurusan: 'IH', nama_fakultas: 'Fakultas Hukum dan Ilmu Sosial' },
    ],
    programStudi: [
      { id: 1, id_jurusan: 1, nama: 'S1 Sistem Informasi', kode: 'SI', nama_jurusan: 'Teknik Informatika' },
      { id: 2, id_jurusan: 1, nama: 'S1 Pendidikan Teknik Informatika', kode: 'PTI', nama_jurusan: 'Teknik Informatika' },
      { id: 3, id_jurusan: 1, nama: 'S1 Ilmu Komputer', kode: 'ILKOM', nama_jurusan: 'Teknik Informatika' },
      { id: 4, id_jurusan: 3, nama: 'S1 Pendidikan Guru Sekolah Dasar (PGSD)', kode: 'PGSD', nama_jurusan: 'Pendidikan Dasar' },
      { id: 5, id_jurusan: 4, nama: 'S1 Pendidikan Bahasa Inggris', kode: 'PBI', nama_jurusan: 'Bahasa Asing' },
      { id: 6, id_jurusan: 5, nama: 'S1 Manajemen', kode: 'MNJ', nama_jurusan: 'Manajemen' },
    ],
    periode: [
      {
        id: 1,
        nama: 'Magang Reguler Genap 2025/2026',
        jenis_program: 'magang',
        tahun_semester: '2025/2026 Genap',
        tanggal_mulai: '2026-02-01',
        tanggal_selesai: '2026-06-30',
        tanggal_buka_daftar: '2026-01-05',
        tanggal_tutup_daftar: '2026-01-25',
        status: 'aktif',
        dibuat_oleh: 1,
        created_at: '2026-01-02T08:00:00Z',
      },
      {
        id: 2,
        nama: 'KKN Tematik Undiksha 2026',
        jenis_program: 'kkn',
        tahun_semester: '2025/2026 Genap',
        tanggal_mulai: '2026-02-10',
        tanggal_selesai: '2026-04-10',
        tanggal_buka_daftar: '2026-01-10',
        tanggal_tutup_daftar: '2026-01-30',
        status: 'aktif',
        dibuat_oleh: 2,
        created_at: '2026-01-03T08:00:00Z',
      },
      {
        id: 3,
        nama: 'Asistensi Mengajar Genap 2025/2026',
        jenis_program: 'asistensi_mengajar',
        tahun_semester: '2025/2026 Genap',
        tanggal_mulai: '2026-02-01',
        tanggal_selesai: '2026-06-15',
        tanggal_buka_daftar: '2026-01-05',
        tanggal_tutup_daftar: '2026-01-25',
        status: 'aktif',
        dibuat_oleh: 3,
        created_at: '2026-01-04T08:00:00Z',
      },
      {
        id: 4,
        nama: 'Magang Reguler Ganjil 2025/2026',
        jenis_program: 'magang',
        tahun_semester: '2025/2026 Ganjil',
        tanggal_mulai: '2025-08-15',
        tanggal_selesai: '2025-12-20',
        tanggal_buka_daftar: '2025-07-15',
        tanggal_tutup_daftar: '2025-08-05',
        status: 'selesai',
        dibuat_oleh: 1,
        created_at: '2025-07-10T08:00:00Z',
      },
    ],
    tempatProgram: [
      {
        id: 1,
        jenis_program: 'magang',
        nama: 'PT Telkom Indonesia Witel Singaraja',
        alamat: 'Jl. Ahmad Yani No. 12, Singaraja',
        kota: 'Buleleng',
        kontak: '0362-21456',
        is_aktif: true,
      },
      {
        id: 2,
        jenis_program: 'magang',
        nama: 'Dinas Kominfosanti Kabupaten Buleleng',
        alamat: 'Jl. Pahlawan No. 1, Singaraja',
        kota: 'Buleleng',
        kontak: '0362-22190',
        is_aktif: true,
      },
      {
        id: 3,
        jenis_program: 'magang',
        nama: 'PT Bali Digital Inovasi',
        alamat: 'Jl. Tukad Yeh Aya No. 88, Denpasar',
        kota: 'Denpasar',
        kontak: '0361-445566',
        is_aktif: true,
      },
      {
        id: 4,
        jenis_program: 'kkn',
        nama: 'Desa Bakas',
        alamat: 'Kecamatan Banjarangkan, Klungkung',
        kota: 'Klungkung',
        kontak: '081234567801',
        is_aktif: true,
      },
      {
        id: 5,
        jenis_program: 'kkn',
        nama: 'Desa Kalibukbuk',
        alamat: 'Kecamatan Buleleng, Buleleng',
        kota: 'Buleleng',
        kontak: '081234567802',
        is_aktif: true,
      },
      {
        id: 6,
        jenis_program: 'asistensi_mengajar',
        nama: 'SD Negeri 2 Kalibukbuk',
        alamat: 'Jl. Raya Lovina, Kalibukbuk, Buleleng',
        kota: 'Buleleng',
        kontak: '0362-41223',
        is_aktif: true,
      },
      {
        id: 7,
        jenis_program: 'asistensi_mengajar',
        nama: 'SMA Negeri 1 Singaraja',
        alamat: 'Jl. Pramuka No. 4, Singaraja',
        kota: 'Buleleng',
        kontak: '0362-21144',
        is_aktif: true,
      },
    ],
    pembimbingLapangan: [
      { id: 1, id_tempat_program: 1, nama: 'I Made Surya Darma, S.T.', jabatan: 'IT Infrastructure Lead', kontak: '081236112233', jenis: 'mentor' },
      { id: 2, id_tempat_program: 2, nama: 'Putu Hendra Wijaya, S.Kom.', jabatan: 'Kabid Layanan E-Gov', kontak: '081337445566', jenis: 'mentor' },
      { id: 3, id_tempat_program: 3, nama: 'Kadek Bagus Santoso, M.Kom.', jabatan: 'Senior Software Engineer', kontak: '081999112233', jenis: 'mentor' },
      { id: 4, id_tempat_program: 4, nama: 'I Wayan Suardana', jabatan: 'Perbekel Desa Bakas', kontak: '081238001122', jenis: 'kepala_desa' },
      { id: 5, id_tempat_program: 5, nama: 'Ketut Suta Wijaya', jabatan: 'Perbekel Desa Kalibukbuk', kontak: '081238001133', jenis: 'kepala_desa' },
      { id: 6, id_tempat_program: 6, nama: 'Dra. Ni Ketut Sekarini, M.Pd.', jabatan: 'Guru Pamong SD', kontak: '081238901234', jenis: 'guru_pamong' },
      { id: 7, id_tempat_program: 7, nama: 'I Gede Mahardika, S.Pd., M.Pd.', jabatan: 'Guru Pamong SMA', kontak: '081339812739', jenis: 'guru_pamong' },
    ],
    users: [
      { id: 1, username: 'admin.magang', email: 'admin.magang@undiksha.ac.id', is_active: true, roles: ['admin'], created_at: '2026-01-01T08:00:00Z' },
      { id: 2, username: 'admin.kkn', email: 'admin.kkn@undiksha.ac.id', is_active: true, roles: ['admin'], created_at: '2026-01-01T08:00:00Z' },
      { id: 3, username: 'admin.am', email: 'admin.am@undiksha.ac.id', is_active: true, roles: ['admin'], created_at: '2026-01-01T08:00:00Z' },
      { id: 4, username: 'pic.magang', email: 'pic.magang@undiksha.ac.id', is_active: true, roles: ['pegawai'], created_at: '2026-01-01T08:00:00Z' },
      { id: 5, username: 'mahasiswa', email: 'mahasiswa@undiksha.ac.id', is_active: true, roles: ['mahasiswa'], created_at: '2026-01-01T08:00:00Z' },
      { id: 6, username: 'jyotisa', email: 'jyotisa@undiksha.ac.id', is_active: true, roles: ['mahasiswa'], created_at: '2026-01-02T08:00:00Z' },
      { id: 7, username: 'aditya', email: 'aditya@undiksha.ac.id', is_active: true, roles: ['mahasiswa'], created_at: '2026-01-02T08:00:00Z' },
      { id: 8, username: 'wirawan.dosen', email: 'wirawan@undiksha.ac.id', is_active: true, roles: ['dosen'], created_at: '2026-01-01T08:00:00Z' },
      { id: 9, username: 'sri.dosen', email: 'sri.lestari@undiksha.ac.id', is_active: true, roles: ['dosen'], created_at: '2026-01-01T08:00:00Z' },
      { id: 10, username: 'surya.mentor', email: 'surya.darma@telkom.co.id', is_active: true, roles: ['pembimbing_lapangan'], created_at: '2026-01-02T08:00:00Z' },
    ],
    mahasiswa: [
      { id: 1, id_user: 5, username: 'mahasiswa', email: 'mahasiswa@undiksha.ac.id', is_active: true, nim: '2215101001', nama: 'Amelia Rizky Yuniar', id_prodi: 1, nama_prodi: 'S1 Sistem Informasi', angkatan: 2022, semester_sekarang: 6, no_hp: '081234567890' },
      { id: 2, id_user: 6, username: 'jyotisa', email: 'jyotisa@undiksha.ac.id', is_active: true, nim: '2215101014', nama: 'Made Jyotisa Yogiswari', id_prodi: 1, nama_prodi: 'S1 Sistem Informasi', angkatan: 2022, semester_sekarang: 6, no_hp: '081234567891' },
      { id: 3, id_user: 7, username: 'aditya', email: 'aditya@undiksha.ac.id', is_active: true, nim: '2215101022', nama: 'I Made Aditya Pratama', id_prodi: 2, nama_prodi: 'S1 Pendidikan Teknik Informatika', angkatan: 2022, semester_sekarang: 6, no_hp: '081234567892' },
      { id: 4, id_user: 11, username: 'ayulestari', email: 'ayu.lestari@undiksha.ac.id', is_active: true, nim: '2211031001', nama: 'Ni Kadek Ayu Lestari', id_prodi: 4, nama_prodi: 'S1 Pendidikan Guru Sekolah Dasar (PGSD)', angkatan: 2022, semester_sekarang: 6, no_hp: '081234567893' },
      { id: 5, id_user: 12, username: 'bagussanjaya', email: 'bagus.sanjaya@undiksha.ac.id', is_active: true, nim: '2212021008', nama: 'I Putu Bagus Sanjaya', id_prodi: 5, nama_prodi: 'S1 Pendidikan Bahasa Inggris', angkatan: 2022, semester_sekarang: 6, no_hp: '081234567894' },
      { id: 6, id_user: 13, username: 'dianmaharani', email: 'dian.maharani@undiksha.ac.id', is_active: true, nim: '2215101040', nama: 'Ni Putu Dian Maharani', id_prodi: 3, nama_prodi: 'S1 Ilmu Komputer', angkatan: 2022, semester_sekarang: 6, no_hp: '081234567895' },
    ],
    dosen: [
      { id: 1, id_user: 8, username: 'wirawan.dosen', email: 'wirawan@undiksha.ac.id', is_active: true, nip: '198205142008121002', nama: 'Dr. I Gede Wirawan, S.Kom., M.T.', nama_lengkap: 'Dr. I Gede Wirawan, S.Kom., M.T.', id_prodi: 1, nama_prodi: 'S1 Sistem Informasi', gelar_depan: 'Dr.', gelar_belakang: 'S.Kom., M.T.' },
      { id: 2, id_user: 9, username: 'sri.dosen', email: 'sri.lestari@undiksha.ac.id', is_active: true, nip: '198503212010122001', nama: 'Ni Luh Putu Sri Lestari, S.Pd., M.Pd.', nama_lengkap: 'Ni Luh Putu Sri Lestari, S.Pd., M.Pd.', id_prodi: 4, nama_prodi: 'S1 Pendidikan Guru Sekolah Dasar (PGSD)', gelar_depan: '', gelar_belakang: 'S.Pd., M.Pd.' },
      { id: 3, id_user: 14, username: 'karma.dosen', email: 'made.karma@undiksha.ac.id', is_active: true, nip: '197811092005011001', nama: 'Dr. I Gede Made Karma, M.Kom.', nama_lengkap: 'Dr. I Gede Made Karma, M.Kom.', id_prodi: 1, nama_prodi: 'S1 Sistem Informasi', gelar_depan: 'Dr.', gelar_belakang: 'M.Kom.' },
      { id: 4, id_user: 15, username: 'aryaputra.dosen', email: 'arya.putra@undiksha.ac.id', is_active: true, nip: '198706152014041002', nama: 'Komang Arya Putra, S.T., M.Cs.', nama_lengkap: 'Komang Arya Putra, S.T., M.Cs.', id_prodi: 2, nama_prodi: 'S1 Pendidikan Teknik Informatika', gelar_depan: '', gelar_belakang: 'S.T., M.Cs.' },
    ],
    pegawai: [
      { id: 1, id_user: 1, username: 'admin.magang', email: 'admin.magang@undiksha.ac.id', is_active: true, nip: '198901012015041001', nama: 'Operator Magang Undiksha', gelar_depan: '', gelar_belakang: 'S.Kom.', jabatan: 'Operator Magang' },
      { id: 2, id_user: 2, username: 'admin.kkn', email: 'admin.kkn@undiksha.ac.id', is_active: true, nip: '198902022015042001', nama: 'Operator KKN Undiksha', gelar_depan: '', gelar_belakang: 'S.Pd.', jabatan: 'Operator KKN' },
      { id: 3, id_user: 3, username: 'admin.am', email: 'admin.am@undiksha.ac.id', is_active: true, nip: '198903032015041002', nama: 'Operator AM Undiksha', gelar_depan: '', gelar_belakang: 'S.E.', jabatan: 'Operator Asistensi Mengajar (AM)' },
      { id: 4, id_user: 4, username: 'pic.magang', email: 'pic.magang@undiksha.ac.id', is_active: true, nip: '197811092005011001', nama: 'Dr. I Gede Made Karma', gelar_depan: 'Dr.', gelar_belakang: 'M.Kom.', jabatan: 'PIC Magang' },
    ],
    pembimbingLapanganDetail: [
      { id: 1, id_user: 10, username: 'surya.mentor', email: 'surya.darma@telkom.co.id', is_active: true, jenis: 'mentor', id_tempat_program: 1, nama_tempat: 'PT Telkom Indonesia Witel Singaraja', nama: 'I Made Surya Darma, S.T.', jabatan: 'IT Infrastructure Lead', kontak: '081236112233' },
      { id: 2, id_user: 16, username: 'hendra.mentor', email: 'hendra@bulelengkab.go.id', is_active: true, jenis: 'mentor', id_tempat_program: 2, nama_tempat: 'Dinas Kominfosanti Kabupaten Buleleng', nama: 'Putu Hendra Wijaya, S.Kom.', jabatan: 'Kabid Layanan E-Gov', kontak: '081337445566' },
      { id: 3, id_user: 17, username: 'sekarini.guru', email: 'sekarini@sdn2kalibukbuk.sch.id', is_active: true, jenis: 'guru_pamong', id_tempat_program: 6, nama_tempat: 'SD Negeri 2 Kalibukbuk', nama: 'Dra. Ni Ketut Sekarini, M.Pd.', jabatan: 'Guru Pamong SD', kontak: '081238901234' },
      { id: 4, id_user: 18, username: 'suardana.kades', email: 'suardana@desabakas.id', is_active: true, jenis: 'kepala_desa', id_tempat_program: 4, nama_tempat: 'Desa Bakas', nama: 'I Wayan Suardana', jabatan: 'Perbekel Desa Bakas', kontak: '081238001122' },
    ],
    pendaftaran: [
      {
        id: 1,
        mahasiswa: { id: 1, nim: '2215101001', nama: 'Amelia Rizky Yuniar', angkatan: 2022, prodi: 'S1 Sistem Informasi' },
        periode: { id: 4, nama: 'Magang Reguler Genap 2025/2026', jenis_program: 'magang', tahun_semester: '2025/2026 Genap', status: 'selesai' },
        jenis_program: 'magang',
        status: 'selesai',
        tanggal_daftar: '2026-01-12T09:00:00Z',
        tanggal_mulai_aktif: '2026-02-01',
        tanggal_selesai_aktif: '2026-06-30',
        nilai_akhir: 89.5,
        grade_huruf: 'A',
        sks_diakui: 20,
        tempat_program: { id: 1, nama: 'PT Telkom Indonesia Witel Singaraja', jenis_program: 'magang', alamat: 'Jl. Ahmad Yani No. 12, Singaraja', kota: 'Buleleng' },
        dosen_pembimbing: { id: 1, nip: '198205142008121002', nama: 'Dr. I Gede Wirawan, S.Kom., M.T.' },
        dosen_penguji: { id: 3, nip: '197811092005011001', nama: 'Dr. I Gede Made Karma, M.Kom.' },
        pembimbing_lapangan: { id: 1, nama: 'I Made Surya Darma, S.T.', jabatan: 'IT Infrastructure Lead', kontak: '081236112233', jenis: 'mentor' },
        kelompok_kkn: null,
        kesiapan: { siap: true, catatan: [] },
        created_at: '2026-01-12T09:00:00Z',
        updated_at: '2026-02-01T08:00:00Z',
      },
      {
        id: 2,
        mahasiswa: { id: 2, nim: '2215101014', nama: 'Made Jyotisa Yogiswari', angkatan: 2022, prodi: 'S1 Sistem Informasi' },
        periode: { id: 1, nama: 'Magang Reguler Genap 2025/2026', jenis_program: 'magang', tahun_semester: '2025/2026 Genap', status: 'aktif' },
        jenis_program: 'magang',
        status: 'berjalan',
        tanggal_daftar: '2026-01-13T10:15:00Z',
        tanggal_mulai_aktif: '2026-02-01',
        tanggal_selesai_aktif: '2026-06-30',
        nilai_akhir: null,
        grade_huruf: null,
        sks_diakui: 20,
        tempat_program: { id: 2, nama: 'Dinas Kominfosanti Kabupaten Buleleng', jenis_program: 'magang', alamat: 'Jl. Pahlawan No. 1, Singaraja', kota: 'Buleleng' },
        dosen_pembimbing: { id: 1, nip: '198205142008121002', nama: 'Dr. I Gede Wirawan, S.Kom., M.T.' },
        dosen_penguji: { id: 4, nip: '198706152014041002', nama: 'Komang Arya Putra, S.T., M.Cs.' },
        pembimbing_lapangan: { id: 2, nama: 'Putu Hendra Wijaya, S.Kom.', jabatan: 'Kabid Layanan E-Gov', kontak: '081337445566', jenis: 'mentor' },
        kelompok_kkn: null,
        kesiapan: { siap: true, catatan: [] },
        created_at: '2026-01-13T10:15:00Z',
        updated_at: '2026-02-01T08:00:00Z',
      },
      {
        id: 3,
        mahasiswa: { id: 3, nim: '2215101022', nama: 'I Made Aditya Pratama', angkatan: 2022, prodi: 'S1 Pendidikan Teknik Informatika' },
        periode: { id: 2, nama: 'KKN Tematik Undiksha 2026', jenis_program: 'kkn', tahun_semester: '2025/2026 Genap', status: 'aktif' },
        jenis_program: 'kkn',
        status: 'berjalan',
        tanggal_daftar: '2026-01-14T11:00:00Z',
        tanggal_mulai_aktif: '2026-02-10',
        tanggal_selesai_aktif: '2026-04-10',
        nilai_akhir: 91.0,
        grade_huruf: 'A',
        sks_diakui: 4,
        tempat_program: { id: 4, nama: 'Desa Bakas', jenis_program: 'kkn', alamat: 'Kecamatan Banjarangkan, Klungkung', kota: 'Klungkung' },
        dosen_pembimbing: { id: 1, nip: '198205142008121002', nama: 'Dr. I Gede Wirawan, S.Kom., M.T.' },
        dosen_penguji: null,
        pembimbing_lapangan: { id: 4, nama: 'I Wayan Suardana', jabatan: 'Perbekel Desa Bakas', kontak: '081238001122', jenis: 'kepala_desa' },
        kelompok_kkn: { id: 1, nama_kelompok: 'Kelompok KKN Desa Bakas 01' },
        kesiapan: { siap: true, catatan: [] },
        created_at: '2026-01-14T11:00:00Z',
        updated_at: '2026-02-10T08:00:00Z',
      },
      {
        id: 4,
        mahasiswa: { id: 4, nim: '2211031001', nama: 'Ni Kadek Ayu Lestari', angkatan: 2022, prodi: 'S1 Pendidikan Guru Sekolah Dasar (PGSD)' },
        periode: { id: 3, nama: 'Asistensi Mengajar Genap 2025/2026', jenis_program: 'asistensi_mengajar', tahun_semester: '2025/2026 Genap', status: 'aktif' },
        jenis_program: 'asistensi_mengajar',
        status: 'berjalan',
        tanggal_daftar: '2026-01-15T09:30:00Z',
        tanggal_mulai_aktif: '2026-02-01',
        tanggal_selesai_aktif: '2026-06-15',
        nilai_akhir: 88.0,
        grade_huruf: 'A',
        sks_diakui: 20,
        tempat_program: { id: 6, nama: 'SD Negeri 2 Kalibukbuk', jenis_program: 'asistensi_mengajar', alamat: 'Jl. Raya Lovina, Kalibukbuk, Buleleng', kota: 'Buleleng' },
        dosen_pembimbing: { id: 2, nip: '198503212010122001', nama: 'Ni Luh Putu Sri Lestari, S.Pd., M.Pd.' },
        dosen_penguji: null,
        pembimbing_lapangan: { id: 6, nama: 'Dra. Ni Ketut Sekarini, M.Pd.', jabatan: 'Guru Pamong SD', kontak: '081238901234', jenis: 'guru_pamong' },
        kelompok_kkn: null,
        kesiapan: { siap: true, catatan: [] },
        created_at: '2026-01-15T09:30:00Z',
        updated_at: '2026-02-01T08:00:00Z',
      },
      {
        id: 5,
        mahasiswa: { id: 5, nim: '2212021008', nama: 'I Putu Bagus Sanjaya', angkatan: 2022, prodi: 'S1 Pendidikan Bahasa Inggris' },
        periode: { id: 3, nama: 'Asistensi Mengajar Genap 2025/2026', jenis_program: 'asistensi_mengajar', tahun_semester: '2025/2026 Genap', status: 'aktif' },
        jenis_program: 'asistensi_mengajar',
        status: 'berjalan',
        tanggal_daftar: '2026-01-15T14:20:00Z',
        tanggal_mulai_aktif: '2026-02-01',
        tanggal_selesai_aktif: '2026-06-15',
        nilai_akhir: null,
        grade_huruf: null,
        sks_diakui: 20,
        tempat_program: { id: 7, nama: 'SMA Negeri 1 Singaraja', jenis_program: 'asistensi_mengajar', alamat: 'Jl. Pramuka No. 4, Singaraja', kota: 'Buleleng' },
        dosen_pembimbing: { id: 2, nip: '198503212010122001', nama: 'Ni Luh Putu Sri Lestari, S.Pd., M.Pd.' },
        dosen_penguji: null,
        pembimbing_lapangan: { id: 7, nama: 'I Gede Mahardika, S.Pd., M.Pd.', jabatan: 'Guru Pamong SMA', kontak: '081339812739', jenis: 'guru_pamong' },
        kelompok_kkn: null,
        kesiapan: { siap: true, catatan: [] },
        created_at: '2026-01-15T14:20:00Z',
        updated_at: '2026-02-01T08:00:00Z',
      },
      {
        id: 6,
        mahasiswa: { id: 6, nim: '2215101040', nama: 'Ni Putu Dian Maharani', angkatan: 2022, prodi: 'S1 Ilmu Komputer' },
        periode: { id: 1, nama: 'Magang Reguler Genap 2025/2026', jenis_program: 'magang', tahun_semester: '2025/2026 Genap', status: 'aktif' },
        jenis_program: 'magang',
        status: 'diajukan',
        tanggal_daftar: '2026-01-18T08:45:00Z',
        tanggal_mulai_aktif: null,
        tanggal_selesai_aktif: null,
        nilai_akhir: null,
        grade_huruf: null,
        sks_diakui: 20,
        tempat_program: null,
        dosen_pembimbing: null,
        dosen_penguji: null,
        pembimbing_lapangan: null,
        kelompok_kkn: null,
        kesiapan: { siap: false, catatan: ['Menunggu penempatan tempat magang dan mentor lapangan'] },
        created_at: '2026-01-18T08:45:00Z',
        updated_at: '2026-01-18T08:45:00Z',
      },
    ],
    dokumen: [
      {
        id: 1,
        id_peserta_program: 1,
        id_kelompok_kkn: null,
        jenis_dokumen: 'Surat Pengantar Magang',
        nama_file: 'Surat_Pengantar_Amelia_2215101001.pdf',
        ukuran_file: 245760,
        mime_type: 'application/pdf',
        diunggah_oleh: 5,
        uploaded_at: '2026-01-25T10:00:00Z',
        is_verified: true,
        verified_by: 1,
        verified_at: '2026-01-26T09:00:00Z',
      },
      {
        id: 2,
        id_peserta_program: 1,
        id_kelompok_kkn: null,
        jenis_dokumen: 'Proposal Magang',
        nama_file: 'Proposal_Magang_Telkom_2215101001.pdf',
        ukuran_file: 512000,
        mime_type: 'application/pdf',
        diunggah_oleh: 5,
        uploaded_at: '2026-01-28T14:20:00Z',
        is_verified: true,
        verified_by: 1,
        verified_at: '2026-01-29T11:00:00Z',
      },
      {
        id: 3,
        id_peserta_program: null,
        id_kelompok_kkn: 1,
        jenis_dokumen: 'Program Kerja Desa',
        nama_file: 'Proker_KKN_Desa_Bakas_2026.pdf',
        ukuran_file: 640000,
        mime_type: 'application/pdf',
        diunggah_oleh: 7,
        uploaded_at: '2026-02-12T09:15:00Z',
        is_verified: true,
        verified_by: 2,
        verified_at: '2026-02-13T10:00:00Z',
      },
    ],
    jurnal: [
      {
        id: 1,
        id_peserta_program: 1,
        tanggal: '2026-02-10',
        judul: 'Orientasi Infrastruktur Jaringan & Pengenalan Tim IT',
        isi: 'Melakukan pengenalan arsitektur jaringan internal dan setup environment pengembangan aplikasi monitoring.',
        kendala: 'Akses VPN internal sempat menunggu aktivasi akun.',
        solusi: 'Koordinasi dengan mentor lapangan untuk aktivasi kredensial sementara.',
        status: 'disubmit',
        catatan_reviewer: 'Laporan sangat jelas dan terstruktur.',
        created_at: '2026-02-10T17:00:00Z',
        updated_at: '2026-02-11T09:00:00Z',
      },
      {
        id: 2,
        id_peserta_program: 1,
        tanggal: '2026-02-17',
        judul: 'Pengembangan Modul Dashboard Monitoring Tiket Gangguan',
        isi: 'Membangun komponen tabel dan filter status tiket gangguan pelanggan menggunakan React dan TypeScript.',
        kendala: 'Format data log masih perlu normalisasi.',
        solusi: 'Membuat helper parser tanggal dan status di frontend.',
        status: 'disubmit',
        catatan_reviewer: null,
        created_at: '2026-02-17T17:15:00Z',
        updated_at: '2026-02-17T17:15:00Z',
      },
      {
        id: 3,
        id_peserta_program: 2,
        tanggal: '2026-02-12',
        judul: 'Audit Konten Portal Layanan Publik Kabupaten Buleleng',
        isi: 'Melakukan pengecekan keterbukaan informasi dan pembaruan metadata layanan publik.',
        kendala: null,
        solusi: null,
        status: 'disubmit',
        catatan_reviewer: 'Sudah baik, lanjutkan ke tahap dokumentasi.',
        created_at: '2026-02-12T16:30:00Z',
        updated_at: '2026-02-13T08:00:00Z',
      },
      {
        id: 4,
        id_peserta_program: 1,
        tanggal: '2026-02-24',
        judul: 'Integrasi API Monitoring Layanan Pelanggan & Pengujian Endpoint',
        isi: 'Menghubungkan modul antarmuka monitoring dengan endpoint status perangkat serta melakukan uji skenario error handling.',
        kendala: null,
        solusi: null,
        status: 'disubmit',
        catatan_reviewer: 'Implementasi berjalan baik.',
        created_at: '2026-02-24T16:40:00Z',
        updated_at: '2026-02-24T16:40:00Z',
      },
      {
        id: 5,
        id_peserta_program: 1,
        tanggal: '2026-03-03',
        judul: 'Optimasi Kueri Data Tiket & Ekspor Laporan Mingguan',
        isi: 'Menambahkan fitur ekspor laporan mingguan ke format PDF/CSV dan mempercepat pemuatan tabel histori gangguan.',
        kendala: 'Ukuran payload histori cukup besar pada rentang 3 bulan.',
        solusi: 'Menerapkan pagination sisi klien dan filter rentang tanggal.',
        status: 'disubmit',
        catatan_reviewer: null,
        created_at: '2026-03-03T17:05:00Z',
        updated_at: '2026-03-03T17:05:00Z',
      },
      {
        id: 6,
        id_peserta_program: 1,
        tanggal: '2026-03-10',
        judul: 'Finalisasi Dokumentasi Teknis & Presentasi Evaluasi Tengah Magang',
        isi: 'Menyusun dokumentasi arsitektur komponen frontend dan mempresentasikan progres aplikasi di hadapan mentor lapangan.',
        kendala: null,
        solusi: null,
        status: 'disubmit',
        catatan_reviewer: 'Siap dilanjutkan ke tahap penyempurnaan akhir.',
        created_at: '2026-03-10T15:30:00Z',
        updated_at: '2026-03-10T15:30:00Z',
      },
    ],
    logbook: [
      {
        id: 1,
        id_peserta_program: 1,
        id_dosen: 1,
        nama_dosen: 'Dr. I Gede Wirawan, S.Kom., M.T.',
        tanggal: '2026-02-14',
        topik_bimbingan: 'Review Progres Minggu Ke-2 & Penyesuaian Ruang Lingkup Proyek',
        catatan: 'Fokuskan pada modul pelaporan otomatis dan siapkan dokumentasi API.',
        pertemuan_berikutnya: '2026-02-28',
        created_at: '2026-02-14T10:00:00Z',
        updated_at: '2026-02-14T10:00:00Z',
      },
      {
        id: 2,
        id_peserta_program: 1,
        id_dosen: 1,
        nama_dosen: 'Dr. I Gede Wirawan, S.Kom., M.T.',
        tanggal: '2026-02-28',
        topik_bimbingan: 'Evaluasi Draft Laporan Akhir Bab 1 - Bab 3',
        catatan: 'Perbaiki diagram alur sistem agar sesuai implementasi terbaru.',
        pertemuan_berikutnya: '2026-03-14',
        created_at: '2026-02-28T11:00:00Z',
        updated_at: '2026-02-28T11:00:00Z',
      },
    ],
    instrumen: [
      { id: 1, jenis_program: 'magang', nama_aspek: 'Kedisiplinan & Etika Kerja', bobot: 25, role_penilai: 'pembimbing_lapangan' },
      { id: 2, jenis_program: 'magang', nama_aspek: 'Kompetensi Teknis & Penyelesaian Tugas', bobot: 35, role_penilai: 'pembimbing_lapangan' },
      { id: 3, jenis_program: 'magang', nama_aspek: 'Kualitas Laporan & Logbook Bimbingan', bobot: 20, role_penilai: 'dosen_pembimbing' },
      { id: 4, jenis_program: 'magang', nama_aspek: 'Presentasi & Penguasaan Materi Sidang', bobot: 20, role_penilai: 'dosen_penguji' },
      { id: 5, jenis_program: 'kkn', nama_aspek: 'Format & Sistematika Laporan', bobot: 15, role_penilai: 'dosen_pembimbing' },
      { id: 6, jenis_program: 'kkn', nama_aspek: 'Isi & Dampak Program Kerja Desa', bobot: 55, role_penilai: 'dosen_pembimbing' },
      { id: 7, jenis_program: 'kkn', nama_aspek: 'Kerapian & Tata Bahasa', bobot: 30, role_penilai: 'dosen_pembimbing' },
      { id: 8, jenis_program: 'asistensi_mengajar', nama_aspek: 'Perencanaan & Praktik Mengajar di Kelas', bobot: 50, role_penilai: 'pembimbing_lapangan' },
      { id: 9, jenis_program: 'asistensi_mengajar', nama_aspek: 'Refleksi, Jurnal & Laporan Akhir', bobot: 50, role_penilai: 'dosen_pembimbing' },
    ],
    nilai: [
      { pendaftaran_id: 1, id_instrumen: 1, nilai: 90, catatan: 'Sangat disiplin dan kooperatif', nama_penilai: 'I Made Surya Darma, S.T.', tanggal_nilai: '2026-05-10T10:00:00Z' },
      { pendaftaran_id: 1, id_instrumen: 2, nilai: 88, catatan: 'Menguasai React & API dengan baik', nama_penilai: 'I Made Surya Darma, S.T.', tanggal_nilai: '2026-05-10T10:00:00Z' },
      { pendaftaran_id: 1, id_instrumen: 3, nilai: 91, catatan: 'Logbook lengkap dan terstruktur', nama_penilai: 'Dr. I Gede Wirawan, S.Kom., M.T.', tanggal_nilai: '2026-05-12T14:00:00Z' },
      { pendaftaran_id: 1, id_instrumen: 4, nilai: 90, catatan: 'Presentasi sangat meyakinkan', nama_penilai: 'Dr. I Gede Made Karma, M.Kom.', tanggal_nilai: '2026-05-15T11:00:00Z' },
    ],
    verifikasiPenguji: [
      {
        pendaftaran_id: 1,
        nim: '2215101001',
        nama_mahasiswa: 'Amelia Rizky Yuniar',
        jenis_program: 'magang',
        id_dosen_penguji: 3,
        nama_dosen_penguji: 'Dr. I Gede Made Karma, M.Kom.',
        status_kelulusan: 'Lulus',
        catatan: 'Mahasiswa memenuhi seluruh capaian pembelajaran magang dengan sangat baik.',
        tanggal_verifikasi: '2026-05-15T11:30:00Z',
        nilai_akhir: 89.5,
        grade_huruf: 'A',
        can_verify: true,
      },
    ],
    pengumuman: [
      {
        id: 1,
        judul: 'Pembukaan Pendaftaran Program SPLK Semester Genap 2025/2026',
        isi: 'Pendaftaran program Magang, KKN, dan Asistensi Mengajar resmi dibuka. Mahasiswa diharapkan melengkapi berkas prasyarat sebelum batas akhir pendaftaran.',
        dibuat_oleh: 1,
        nama_pembuat: 'Operator Magang Undiksha',
        tanggal_terbit: '2026-01-05T08:00:00Z',
        target_role: 'mahasiswa',
      },
      {
        id: 2,
        judul: 'Jadwal Monitoring & Evaluasi Lapangan Dosen Pembimbing',
        isi: 'Dosen pembimbing dapat mengajukan Surat Perjalanan Dinas (SPD) untuk kegiatan monitoring lapangan mulai minggu ke-4 pelaksanaan program.',
        dibuat_oleh: 1,
        nama_pembuat: 'Operator Magang Undiksha',
        tanggal_terbit: '2026-02-15T09:30:00Z',
        target_role: 'dosen',
      },
      {
        id: 3,
        judul: 'Batas Akhir Unggah Laporan Akhir & Penilaian Mitra',
        isi: 'Seluruh peserta program SPLK wajib mengunggah laporan akhir serta memastikan nilai pembimbing lapangan sudah masuk sebelum masa yudisium.',
        dibuat_oleh: 2,
        nama_pembuat: 'Operator KKN Undiksha',
        tanggal_terbit: '2026-04-01T10:00:00Z',
        target_role: null,
      },
    ],
    spd: [
      {
        id: 1,
        id_dosen: 1,
        nama_dosen: 'Dr. I Gede Wirawan, S.Kom., M.T.',
        nip_dosen: '198205142008121002',
        id_peserta_program: 1,
        nama_mahasiswa: 'Amelia Rizky Yuniar',
        nim_mahasiswa: '2215101001',
        jenis_program: 'magang',
        tujuan: 'PT Telkom Indonesia Witel Singaraja (Monitoring Tengah Program)',
        tanggal_berangkat: '2026-03-10',
        tanggal_kembali: '2026-03-10',
        file_url: 'spd-magang-001.pdf',
        dibuat_oleh: 1,
        nama_pegawai: 'Operator Magang Undiksha',
        created_at: '2026-03-05T09:00:00Z',
      },
      {
        id: 2,
        id_dosen: 1,
        nama_dosen: 'Dr. I Gede Wirawan, S.Kom., M.T.',
        nip_dosen: '198205142008121002',
        id_peserta_program: 3,
        nama_mahasiswa: 'I Made Aditya Pratama',
        nim_mahasiswa: '2215101022',
        jenis_program: 'kkn',
        tujuan: 'Desa Bakas, Kec. Banjarangkan, Klungkung (Monev KKN)',
        tanggal_berangkat: '2026-03-18',
        tanggal_kembali: '2026-03-19',
        file_url: 'spd-kkn-002.pdf',
        dibuat_oleh: 2,
        nama_pegawai: 'Operator KKN Undiksha',
        created_at: '2026-03-12T11:20:00Z',
      },
      {
        id: 3,
        id_dosen: 2,
        nama_dosen: 'Ni Luh Putu Sri Lestari, S.Pd., M.Pd.',
        nip_dosen: '198503212010122001',
        id_peserta_program: 4,
        nama_mahasiswa: 'Ni Kadek Ayu Lestari',
        nim_mahasiswa: '2211031001',
        jenis_program: 'asistensi_mengajar',
        tujuan: 'SD Negeri 2 Kalibukbuk, Buleleng (Supervisi Mengajar)',
        tanggal_berangkat: '2026-03-22',
        tanggal_kembali: '2026-03-22',
        file_url: null,
        dibuat_oleh: 3,
        nama_pegawai: 'Operator AM Undiksha',
        created_at: '2026-03-18T08:40:00Z',
      },
    ],
    kknKelompok: [
      {
        id: 1,
        id_periode: 2,
        nama_kelompok: 'Kelompok KKN Desa Bakas 01',
        desa: 'Desa Bakas',
        kecamatan: 'Banjarangkan',
        kabupaten: 'Klungkung',
        id_dosen: 1,
        nama_dosen: 'Dr. I Gede Wirawan, S.Kom., M.T.',
        id_pembimbing_lapangan: 4,
        nama_pembimbing_lapangan: 'I Wayan Suardana',
        anggota: [
          {
            id_peserta_program: 3,
            id_pendaftaran: 3,
            nim: '2215101022',
            nama: 'I Made Aditya Pratama',
            prodi: 'S1 Pendidikan Teknik Informatika',
            fakultas: 'Fakultas Teknik dan Kejuruan',
            no_hp: '081234567892',
            is_ketua: true,
          },
          {
            id_peserta_program: 101,
            id_pendaftaran: 101,
            nim: '2215101001',
            nama: 'Amelia Rizky Yuniar',
            prodi: 'S1 Sistem Informasi',
            fakultas: 'Fakultas Teknik dan Kejuruan',
            no_hp: '081234567890',
            is_ketua: false,
          },
          {
            id_peserta_program: 102,
            id_pendaftaran: 102,
            nim: '2215101014',
            nama: 'Made Jyotisa Yogiswari',
            prodi: 'S1 Sistem Informasi',
            fakultas: 'Fakultas Teknik dan Kejuruan',
            no_hp: '081234567891',
            is_ketua: false,
          },
          {
            id_peserta_program: 103,
            id_pendaftaran: 103,
            nim: '2211031001',
            nama: 'Ni Kadek Ayu Lestari',
            prodi: 'S1 Pendidikan Guru Sekolah Dasar (PGSD)',
            fakultas: 'Fakultas Ilmu Pendidikan',
            no_hp: '081234567893',
            is_ketua: false,
          },
          {
            id_peserta_program: 104,
            id_pendaftaran: 104,
            nim: '2212021008',
            nama: 'I Putu Bagus Sanjaya',
            prodi: 'S1 Pendidikan Bahasa Inggris',
            fakultas: 'Fakultas Bahasa dan Seni',
            no_hp: '081234567894',
            is_ketua: false,
          },
          {
            id_peserta_program: 105,
            id_pendaftaran: 105,
            nim: '2215101040',
            nama: 'Ni Putu Dian Maharani',
            prodi: 'S1 Ilmu Komputer',
            fakultas: 'Fakultas Teknik dan Kejuruan',
            no_hp: '081234567895',
            is_ketua: false,
          },
          {
            id_peserta_program: 106,
            id_pendaftaran: 106,
            nim: '2214101019',
            nama: 'I Made Sukma Wijaya',
            prodi: 'S1 Pendidikan Sosiologi',
            fakultas: 'Fakultas Hukum dan Ilmu Sosial',
            no_hp: '081234567896',
            is_ketua: false,
          },
          {
            id_peserta_program: 107,
            id_pendaftaran: 107,
            nim: '2211031045',
            nama: 'Komang Triana Dewi',
            prodi: 'S1 Pendidikan Guru Sekolah Dasar (PGSD)',
            fakultas: 'Fakultas Ilmu Pendidikan',
            no_hp: '081234567897',
            is_ketua: false,
          },
          {
            id_peserta_program: 108,
            id_pendaftaran: 108,
            nim: '2217041032',
            nama: 'Ketut Bagus Dananjaya',
            prodi: 'S1 Manajemen',
            fakultas: 'Fakultas Ekonomi',
            no_hp: '081234567898',
            is_ketua: false,
          },
          {
            id_peserta_program: 109,
            id_pendaftaran: 109,
            nim: '2213011027',
            nama: 'Luh Putu Sari Dewi',
            prodi: 'S1 Pendidikan Matematika',
            fakultas: 'Fakultas Matematika dan Ilmu Pengetahuan Alam',
            no_hp: '081234567899',
            is_ketua: false,
          },
        ],
      },
      {
        id: 2,
        id_periode: 2,
        nama_kelompok: 'Kelompok KKN Desa Kalibukbuk 02',
        desa: 'Desa Kalibukbuk',
        kecamatan: 'Buleleng',
        kabupaten: 'Buleleng',
        id_dosen: 4,
        nama_dosen: 'Komang Arya Putra, S.T., M.Cs.',
        id_pembimbing_lapangan: 5,
        nama_pembimbing_lapangan: 'Ketut Suta Wijaya',
        anggota: [],
      },
    ],
    logAktivitas: [
      {
        id: 1,
        id_user: 5,
        nama_user: 'Amelia Rizky Yuniar',
        ip_user: '127.0.0.1',
        agent_browser: 'Chrome / Windows',
        action: 'SUBMIT_JURNAL_MAGANG',
        status: true,
        created_at: '2026-02-17T17:15:00Z',
      },
      {
        id: 2,
        id_user: 1,
        nama_user: 'Operator Magang Undiksha',
        ip_user: '127.0.0.1',
        agent_browser: 'Chrome / Windows',
        action: 'APPROVE_PENEMPATAN_MAGANG',
        status: true,
        created_at: '2026-02-01T08:05:00Z',
      },
      {
        id: 3,
        id_user: 4,
        nama_user: 'Dr. I Gede Made Karma',
        ip_user: '127.0.0.1',
        agent_browser: 'Chrome / Windows',
        action: 'VERIFIKASI_NILAI_PENGUJI',
        status: true,
        created_at: '2026-05-15T11:30:00Z',
      },
      {
        id: 4,
        id_user: 2,
        nama_user: 'Operator KKN Undiksha',
        ip_user: '127.0.0.1',
        agent_browser: 'Chrome / Windows',
        action: 'CREATE_KELOMPOK_KKN',
        status: true,
        created_at: '2026-01-20T09:40:00Z',
      },
    ],
  };
}

let cachedDb: DummyDB | null = null;

export function getDummyDB(): DummyDB {
  if (cachedDb) return cachedDb;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      cachedDb = JSON.parse(raw) as DummyDB;
      return cachedDb;
    }
  } catch {
    // Abaikan error parsing
  }
  cachedDb = createInitialDB();
  try {
    localStorage.removeItem('splk_standalone_dummy_db_v1');
    localStorage.removeItem('splk_standalone_dummy_db_v2');
    localStorage.removeItem('splk_standalone_dummy_db_v3');
    localStorage.removeItem('splk_standalone_dummy_db_v4');
    localStorage.removeItem('splk_standalone_dummy_db_v5');
    localStorage.removeItem('splk_standalone_dummy_db_v6');
    localStorage.removeItem('splk_standalone_dummy_db_v7');
    localStorage.removeItem('splk_standalone_dummy_db_v8');
  } catch {
    // ignore
  }
  saveDummyDB(cachedDb);
  return cachedDb;
}

export function saveDummyDB(db: DummyDB): void {
  cachedDb = db;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
  } catch {
    // Abaikan jika quota penuh
  }
}

export function seedDemoKKNJurnalsForPendaftaran(db: DummyDB, pendaftaranId: number): void {
  if (db.jurnal.some((j) => j.id_peserta_program === pendaftaranId)) {
    return;
  }

  const demoEntries: Array<{
    tanggal: string;
    judul: string;
    isi: string;
    kendala: string | null;
    solusi: string | null;
    catatan_reviewer: string | null;
    created_at: string;
  }> = [
      {
        tanggal: '2026-02-12',
        judul: 'Penerjunan Mahasiswa KKN & Koordinasi Awal dengan Perangkat Desa Bakas',
        isi: 'Melaksanakan penerimaan mahasiswa KKN di Kantor Perbekel Desa Bakas bersama DPL dan perangkat desa untuk memaparkan rencana program kerja kelompok.',
        kendala: null,
        solusi: null,
        catatan_reviewer: 'Koordinasi awal berjalan baik dan terdokumentasi rapi.',
        created_at: '2026-02-12T09:30:00Z',
      },
      {
        tanggal: '2026-02-14',
        judul: 'Observasi Potensi UMKM Kuliner & Kerajinan Warga Desa Bakas',
        isi: 'Melakukan survei lapangan ke 8 pelaku UMKM di Banjar Bakas untuk mendata kebutuhan pemasaran digital dan kemasan produk lokal.',
        kendala: 'Beberapa pelaku UMKM belum memiliki dokumentasi foto produk yang standar.',
        solusi: 'Menjadwalkan sesi pemotretan produk dan pendampingan pembuatan katalog.',
        catatan_reviewer: 'Data observasi sangat membantu pemetaan program.',
        created_at: '2026-02-14T14:15:00Z',
      },
      {
        tanggal: '2026-02-17',
        judul: 'Sosialisasi Program Kerja Pojok Literasi di SD Negeri Bakas',
        isi: 'Mengadakan sosialisasi dan penataan rak buku bacaan bersama guru kelas serta siswa SD Negeri Bakas untuk meningkatkan minat baca.',
        kendala: null,
        solusi: null,
        catatan_reviewer: null,
        created_at: '2026-02-17T11:00:00Z',
      },
      {
        tanggal: '2026-02-20',
        judul: 'Pendampingan Digitalisasi Katalog Produk Warga Desa Bakas',
        isi: 'Membantu warga membuat katalog digital sederhana dan profil usaha agar produk kuliner serta kerajinan mudah dipromosikan secara daring.',
        kendala: 'Koneksi internet di beberapa titik banjar kurang stabil.',
        solusi: 'Menggunakan template offline terlebih dahulu sebelum diunggah bersama di balai desa.',
        catatan_reviewer: null,
        created_at: '2026-02-20T15:45:00Z',
      },
      {
        tanggal: '2026-02-24',
        judul: 'Kerja Bakti Pembersihan Saluran Irigasi & Sanitasi Lingkungan Desa',
        isi: 'Berpartisipasi dalam kegiatan gotong royong bersama masyarakat Desa Bakas membersihkan saluran irigasi pertanian dan area fasilitas umum.',
        kendala: null,
        solusi: null,
        catatan_reviewer: null,
        created_at: '2026-02-24T10:20:00Z',
      },
    ];

  demoEntries.forEach((entry) => {
    db.jurnal.push({
      id: nextId(db.jurnal),
      id_peserta_program: pendaftaranId,
      tanggal: entry.tanggal,
      judul: entry.judul,
      isi: entry.isi,
      kendala: entry.kendala,
      solusi: entry.solusi,
      status: 'disubmit',
      catatan_reviewer: entry.catatan_reviewer,
      created_at: entry.created_at,
      updated_at: entry.created_at,
    });
  });
}

export function seedDemoMagangJurnalsForPendaftaran(db: DummyDB, pendaftaranId: number): void {
  if (db.jurnal.some((j) => j.id_peserta_program === pendaftaranId)) {
    return;
  }

  const demoEntries = [
    {
      tanggal: '2026-02-10',
      judul: 'Orientasi Infrastruktur Jaringan & Pengenalan Tim IT',
      isi: 'Melakukan pengenalan arsitektur jaringan internal dan setup environment pengembangan aplikasi monitoring.',
      kendala: 'Akses VPN internal sempat menunggu aktivasi akun.',
      solusi: 'Koordinasi dengan mentor lapangan untuk aktivasi kredensial sementara.',
      catatan_reviewer: 'Laporan sangat jelas dan terstruktur.',
      created_at: '2026-02-10T17:00:00Z',
    },
    {
      tanggal: '2026-02-17',
      judul: 'Pengembangan Modul Dashboard Monitoring Tiket Gangguan',
      isi: 'Membangun komponen tabel dan filter status tiket gangguan pelanggan menggunakan React dan TypeScript.',
      kendala: 'Format data log masih perlu normalisasi.',
      solusi: 'Membuat helper parser tanggal dan status di frontend.',
      catatan_reviewer: null,
      created_at: '2026-02-17T17:15:00Z',
    },
    {
      tanggal: '2026-02-24',
      judul: 'Integrasi API Monitoring Layanan Pelanggan & Pengujian Endpoint',
      isi: 'Menghubungkan modul antarmuka monitoring dengan endpoint status perangkat serta melakukan uji skenario error handling.',
      kendala: null,
      solusi: null,
      catatan_reviewer: 'Implementasi berjalan baik.',
      created_at: '2026-02-24T16:40:00Z',
    },
    {
      tanggal: '2026-03-03',
      judul: 'Optimasi Kueri Data Tiket & Ekspor Laporan Mingguan',
      isi: 'Menambahkan fitur ekspor laporan mingguan ke format PDF/CSV dan mempercepat pemuatan tabel histori gangguan.',
      kendala: 'Ukuran payload histori cukup besar pada rentang 3 bulan.',
      solusi: 'Menerapkan pagination sisi klien dan filter rentang tanggal.',
      catatan_reviewer: null,
      created_at: '2026-03-03T17:05:00Z',
    },
    {
      tanggal: '2026-03-10',
      judul: 'Finalisasi Dokumentasi Teknis & Presentasi Evaluasi Tengah Magang',
      isi: 'Menyusun dokumentasi arsitektur komponen frontend dan mempresentasikan progres aplikasi di hadapan mentor lapangan.',
      kendala: null,
      solusi: null,
      catatan_reviewer: 'Siap dilanjutkan ke tahap penyempurnaan akhir.',
      created_at: '2026-03-10T15:30:00Z',
    },
  ];

  demoEntries.forEach((entry) => {
    db.jurnal.push({
      id: nextId(db.jurnal),
      id_peserta_program: pendaftaranId,
      tanggal: entry.tanggal,
      judul: entry.judul,
      isi: entry.isi,
      kendala: entry.kendala,
      solusi: entry.solusi,
      status: 'disubmit',
      catatan_reviewer: entry.catatan_reviewer,
      created_at: entry.created_at,
      updated_at: entry.created_at,
    });
  });
}

export function seedDemoAMJurnalsForPendaftaran(db: DummyDB, pendaftaranId: number): void {
  if (db.jurnal.some((j) => j.id_peserta_program === pendaftaranId)) {
    return;
  }

  const demoEntries = [
    {
      tanggal: '2026-02-11',
      judul: 'Observasi Kultur Sekolah & Manajemen Kelas di SD Negeri 2 Kalibukbuk',
      isi: 'Mengamati tata tertib sekolah, rutinitas pagi siswa, serta metode pengelolaan kelas oleh guru pamong.',
      kendala: null,
      solusi: null,
      catatan_reviewer: 'Catatan observasi sudah komprehensif.',
      created_at: '2026-02-11T12:30:00Z',
    },
    {
      tanggal: '2026-02-16',
      judul: 'Penyusunan Modul Ajar Tematik Kurikulum Merdeka Kelas IV',
      isi: 'Menyusun perangkat ajar, LKPD, dan media visual pembelajaran IPA & Bahasa Indonesia bersama guru pamong.',
      kendala: 'Penyesuaian alokasi waktu pada kegiatan diskusi kelompok.',
      solusi: 'Membuat panduan langkah kerja singkat pada LKPD siswa.',
      catatan_reviewer: 'Modul ajar siap diujicobakan.',
      created_at: '2026-02-16T14:00:00Z',
    },
    {
      tanggal: '2026-02-20',
      judul: 'Praktik Mengajar Terbimbing Muatan Pelajaran IPAS',
      isi: 'Melaksanakan praktik mengajar terbimbing di kelas IV dengan pendampingan langsung dan observasi dari guru pamong.',
      kendala: null,
      solusi: null,
      catatan_reviewer: 'Penguasaan kelas dan intonasi penyampaian sangat baik.',
      created_at: '2026-02-20T11:45:00Z',
    },
    {
      tanggal: '2026-02-25',
      judul: 'Pendampingan Program Kerja Pojok Literasi & Membaca Intensif',
      isi: 'Mendampingi siswa dalam kegiatan membaca terbimbing selama 15 menit sebelum jam pelajaran dimulai.',
      kendala: 'Beberapa siswa masih memerlukan bimbingan pelafalan.',
      solusi: 'Membentuk kelompok kecil pendampingan membaca bergilir.',
      catatan_reviewer: null,
      created_at: '2026-02-25T10:15:00Z',
    },
    {
      tanggal: '2026-03-02',
      judul: 'Evaluasi Formatif & Pengolahan Portofolio Hasil Belajar Siswa',
      isi: 'Membantu guru pamong mengoreksi kuis formatif dan merekap perkembangan portofolio belajar siswa.',
      kendala: null,
      solusi: null,
      catatan_reviewer: null,
      created_at: '2026-03-02T13:20:00Z',
    },
  ];

  demoEntries.forEach((entry) => {
    db.jurnal.push({
      id: nextId(db.jurnal),
      id_peserta_program: pendaftaranId,
      tanggal: entry.tanggal,
      judul: entry.judul,
      isi: entry.isi,
      kendala: entry.kendala,
      solusi: entry.solusi,
      status: 'disubmit',
      catatan_reviewer: entry.catatan_reviewer,
      created_at: entry.created_at,
      updated_at: entry.created_at,
    });
  });
}

export interface ProgramParticipantDummy {
  id: number;
  nim: string;
  nama: string;
  prodi: string;
  fakultas: string;
  no_hp: string;
}

export const DEMO_MAGANG_PARTICIPANTS: ProgramParticipantDummy[] = [
  { id: 1, nim: '2215101001', nama: 'Amelia Rizky Yuniar', prodi: 'S1 Sistem Informasi', fakultas: 'Fakultas Teknik dan Kejuruan', no_hp: '081234567890' },
  { id: 2, nim: '2215101014', nama: 'Made Jyotisa Yogiswari', prodi: 'S1 Sistem Informasi', fakultas: 'Fakultas Teknik dan Kejuruan', no_hp: '081234567891' },
  { id: 3, nim: '2215101022', nama: 'I Made Aditya Pratama', prodi: 'S1 Pendidikan Teknik Informatika', fakultas: 'Fakultas Teknik dan Kejuruan', no_hp: '081234567892' },
  { id: 4, nim: '2215101040', nama: 'Ni Putu Dian Maharani', prodi: 'S1 Ilmu Komputer', fakultas: 'Fakultas Teknik dan Kejuruan', no_hp: '081234567895' },
  { id: 5, nim: '2215101023', nama: 'Komang Arya Putra', prodi: 'S1 Sistem Informasi', fakultas: 'Fakultas Teknik dan Kejuruan', no_hp: '081234567881' },
  { id: 6, nim: '2215101031', nama: 'Ketut Bagus Dananjaya', prodi: 'S1 Ilmu Komputer', fakultas: 'Fakultas Teknik dan Kejuruan', no_hp: '081234567882' },
  { id: 7, nim: '2215101044', nama: 'Putu Eka Pratiwi', prodi: 'S1 Pendidikan Teknik Informatika', fakultas: 'Fakultas Teknik dan Kejuruan', no_hp: '081234567883' },
  { id: 8, nim: '2215101052', nama: 'Gede Wahyu Saputra', prodi: 'S1 Sistem Informasi', fakultas: 'Fakultas Teknik dan Kejuruan', no_hp: '081234567884' },
  { id: 9, nim: '2217041018', nama: 'Ni Luh Putu Ayu Permata', prodi: 'S1 Manajemen', fakultas: 'Fakultas Ekonomi', no_hp: '081234567885' },
  { id: 10, nim: '2217041029', nama: 'Kadek Dharma Kusuma', prodi: 'S1 Manajemen', fakultas: 'Fakultas Ekonomi', no_hp: '081234567886' },
];

export const DEMO_AM_PARTICIPANTS: ProgramParticipantDummy[] = [
  { id: 1, nim: '2215101001', nama: 'Amelia Rizky Yuniar', prodi: 'S1 Sistem Informasi', fakultas: 'Fakultas Teknik dan Kejuruan', no_hp: '081234567890' },
  { id: 2, nim: '2211031001', nama: 'Ni Kadek Ayu Lestari', prodi: 'S1 Pendidikan Guru Sekolah Dasar (PGSD)', fakultas: 'Fakultas Ilmu Pendidikan', no_hp: '081234567893' },
  { id: 3, nim: '2212021008', nama: 'I Putu Bagus Sanjaya', prodi: 'S1 Pendidikan Bahasa Inggris', fakultas: 'Fakultas Bahasa dan Seni', no_hp: '081234567894' },
  { id: 4, nim: '2212021015', nama: 'Kadek Dwi Wahyuni', prodi: 'S1 Pendidikan Bahasa Inggris', fakultas: 'Fakultas Bahasa dan Seni', no_hp: '081234567871' },
  { id: 5, nim: '2211031045', nama: 'Komang Triana Dewi', prodi: 'S1 Pendidikan Guru Sekolah Dasar (PGSD)', fakultas: 'Fakultas Ilmu Pendidikan', no_hp: '081234567897' },
  { id: 6, nim: '2213041019', nama: 'I Made Sukma Wijaya', prodi: 'S1 Pendidikan Sosiologi', fakultas: 'Fakultas Hukum dan Ilmu Sosial', no_hp: '081234567896' },
  { id: 7, nim: '2213011027', nama: 'Luh Putu Sari Dewi', prodi: 'S1 Pendidikan Matematika', fakultas: 'Fakultas Matematika dan Ilmu Pengetahuan Alam', no_hp: '081234567899' },
  { id: 8, nim: '2211031052', nama: 'Putu Indah Cahyani', prodi: 'S1 Pendidikan Guru Sekolah Dasar (PGSD)', fakultas: 'Fakultas Ilmu Pendidikan', no_hp: '081234567872' },
  { id: 9, nim: '2212011033', nama: 'Gede Surya Mahendra', prodi: 'S1 Pendidikan Bahasa Indonesia', fakultas: 'Fakultas Bahasa dan Seni', no_hp: '081234567873' },
  { id: 10, nim: '2213021011', nama: 'Ni Made Ratna Sari', prodi: 'S1 Pendidikan Fisika', fakultas: 'Fakultas Matematika dan Ilmu Pengetahuan Alam', no_hp: '081234567874' },
];

export function resetMahasiswaSimulation(): void {
  const db = getDummyDB();
  const initial = createInitialDB();

  // Kembalikan data awal Magang Riwayat milik Amelia (id: 1) dan pertahankan data mahasiswa lain,
  // hapus seluruh pendaftaran baru hasil simulasi mahasiswa (id_mahasiswa === 1 selain id: 1)
  db.pendaftaran = db.pendaftaran.filter((p) => p.mahasiswa.id !== 1);

  if (initial.pendaftaran[0]) {
    db.pendaftaran.unshift({ ...initial.pendaftaran[0] });
  }

  // Kembalikan jurnal, logbook, dokumen simulasi ke kondisi awal
  db.jurnal = initial.jurnal;
  db.logbook = initial.logbook;
  db.dokumen = initial.dokumen;

  saveDummyDB(db);
}

export function nextId(items: Array<{ id: number }>): number {
  return items.reduce((max, item) => (item.id > max ? item.id : max), 0) + 1;
}

export function paginate<T>(
  items: T[],
  page = 1,
  limit = 50,
): { data: T[]; meta: { page: number; limit: number; total: number; total_pages: number } } {
  const safeLimit = limit > 0 ? limit : 50;
  const safePage = page > 0 ? page : 1;
  const total = items.length;
  const total_pages = Math.max(1, Math.ceil(total / safeLimit));
  const start = (safePage - 1) * safeLimit;
  return {
    data: items.slice(start, start + safeLimit),
    meta: { page: safePage, limit: safeLimit, total, total_pages },
  };
}

export function triggerDummyFileDownload(filename: string, content: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}