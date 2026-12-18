// Tipe data terstandar yang sesuai dengan kontrak JSON SPLK-Backend-V3.

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface ApiResponse<T> {
  data: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  error: ApiErrorBody;
}

// ======================================================
// AUTH & USER
// ======================================================

export type BackendRole =
  | 'admin'
  | 'pegawai'
  | 'mahasiswa'
  | 'dosen'
  | 'pembimbing_lapangan';
export type AccountType = 'admin_utama' | 'operator' | 'pic' | 'pic_magang';
export type AssignedProgram = 'magang' | 'kkn' | 'am';

export interface LoginRequest {
  username?: string;
  email?: string;
  password: string;
}

export interface UserSummary {
  id: number;
  username: string;
  email: string;
  roles: BackendRole[];
  account_type?: AccountType | string | null;
  assigned_program?: AssignedProgram | string | null;
}

export interface LoginResponse {
  token: string;
  refresh_token: string;
  expires_in: number;
  user: UserSummary;
}

export interface RefreshResponse {
  token: string;
  refresh_token: string;
  expires_in: number;
}

export interface UserProfiles {
  id_mahasiswa?: number;
  id_dosen?: number;
  id_pegawai?: number;
  id_admin?: number;
  id_pembimbing_lapangan?: number;
}

export interface MeResponse {
  user_id: number;
  username: string;
  email: string;
  roles: BackendRole[];
  account_type?: AccountType | string | null;
  assigned_program?: AssignedProgram | string | null;
  profiles: UserProfiles;
}

export interface ChangePasswordRequest {
  password_lama: string;
  password_baru: string;
}

// ======================================================
// AKADEMIK
// ======================================================

export interface Fakultas {
  id: number;
  nama: string;
  kode?: string | null;
}

export interface Jurusan {
  id: number;
  id_fakultas: number;
  nama: string;
  kode_jurusan?: string | null;
  nama_fakultas?: string;
}

export interface ProgramStudi {
  id: number;
  id_jurusan: number;
  nama: string;
  kode?: string | null;
  nama_jurusan?: string;
}

// ======================================================
// PERIODE & PROGRAM
// ======================================================

export type JenisProgram = 'magang' | 'asistensi_mengajar' | 'kkn';
export type StatusPeriode = 'draft' | 'aktif' | 'selesai';

export interface Periode {
  id: number;
  nama: string;
  jenis_program: JenisProgram;
  tahun_semester: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  tanggal_buka_daftar?: string | null;
  tanggal_tutup_daftar?: string | null;
  status: StatusPeriode;
  dibuat_oleh?: number | null;
  created_at: string;
}

export interface CreatePeriodeRequest {
  nama: string;
  jenis_program: JenisProgram;
  tahun_semester: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  tanggal_buka_daftar?: string | null;
  tanggal_tutup_daftar?: string | null;
}

export type UpdatePeriodeRequest = Omit<CreatePeriodeRequest, 'jenis_program'>;

// ======================================================
// TEMPAT PROGRAM & PEMBIMBING LAPANGAN
// ======================================================

export interface TempatProgram {
  id: number;
  jenis_program: JenisProgram;
  nama: string;
  alamat: string;
  kota?: string | null;
  kontak?: string | null;
  is_aktif: boolean;
  bidang?: string | null;
  kuota?: string | null;
  terisi?: string | null;
}

export interface CreateTempatRequest {
  jenis_program: JenisProgram;
  nama: string;
  alamat: string;
  kota?: string;
  kontak?: string;
  nama_mentor?: string;
  jabatan_mentor?: string;
  kontak_mentor?: string;
  bidang?: string | null;
  kuota: number;
}

export interface PembimbingLapangan {
  id: number;
  id_tempat_program?: number | null;
  nama: string;
  jabatan?: string | null;
  kontak?: string | null;
  email?: string | null;
  jenis?: string;
}

// ======================================================
// PENDAFTARAN
// ======================================================

export interface MahasiswaSummary {
  id: number;
  nim: string;
  nama: string;
  angkatan: number;
  prodi: string;
}

export interface PeriodeSummary {
  id: number;
  nama: string;
  jenis_program: JenisProgram;
  tahun_semester: string;
  status: StatusPeriode;
}

export interface TempatSummary {
  id: number;
  nama: string;
  jenis_program: JenisProgram;
  alamat: string;
  kota: string;
}

export interface DosenSummary {
  id: number;
  nip: string;
  nama: string;
}

export interface PembimbingLapanganSummary {
  id: number;
  nama: string;
  jenis: string;
  kontak: string;
  jabatan: string;
}

export interface KelompokKKNSummary {
  id: number;
  nama_kelompok: string;
}

export interface PendaftaranListItem {
  id: number;
  id_mahasiswa: number;
  nim_mahasiswa: string;
  nama_mahasiswa: string;
  id_periode: number;
  nama_periode: string;
  jenis_program: JenisProgram;
  status: string;
  tanggal_daftar: string;
  nilai_akhir?: number | null;
  grade_huruf?: string | null;
}

export interface PendaftaranDetail {
  id: number;
  mahasiswa: MahasiswaSummary;
  periode: PeriodeSummary;
  jenis_program: JenisProgram;
  status: string;
  alasan_tolak?: string | null;
  tanggal_daftar: string;
  tanggal_mulai_aktif?: string | null;
  tanggal_selesai_aktif?: string | null;
  nilai_akhir?: number | null;
  grade_huruf?: string | null;
  sks_diakui?: number | null;
  tempat_program?: TempatSummary | null;
  dosen_pembimbing?: DosenSummary | null;
  dosen_penguji?: DosenSummary | null;
  pembimbing_lapangan?: PembimbingLapanganSummary | null;
  kelompok_kkn?: KelompokKKNSummary | null;
  kesiapan: {
    siap: boolean;
    catatan?: string[];
  };
  created_at: string;
  updated_at: string;
}

// ======================================================
// JURNAL, LOGBOOK, DOKUMEN, PENGUMUMAN, SPD, PENILAIAN, USER DETAIL
// ======================================================

export interface JurnalItem {
  id: number;
  id_peserta_program: number;
  tanggal: string;
  judul: string;
  isi: string;
  kendala?: string | null;
  solusi?: string | null;
  status: string;
  catatan_reviewer?: string | null;
  created_at: string;
  updated_at: string;
}

export interface LogbookItem {
  id: number;
  id_peserta_program: number;
  id_dosen: number;
  nama_dosen?: string;
  tanggal: string;
  topik_bimbingan: string;
  catatan?: string | null;
  pertemuan_berikutnya?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DokumenItem {
  id: number;
  id_peserta_program?: number | null;
  id_kelompok_kkn?: number | null;
  jenis_dokumen: string;
  nama_file: string;
  ukuran_file: number;
  mime_type: string;
  diunggah_oleh: number;
  uploaded_at: string;
  is_verified: boolean;
  verified_by?: number | null;
  verified_at?: string | null;
  komentar?: string | null;
}

export interface PengumumanItem {
  id: number;
  judul: string;
  isi: string;
  dibuat_oleh?: number | null;
  nama_pembuat?: string | null;
  tanggal_terbit: string;
  target_role?: string | null;
}

export interface SPDItem {
  id: number;
  id_dosen: number;
  nama_dosen: string;
  nip_dosen: string;
  id_peserta_program: number;
  nama_mahasiswa: string;
  nim_mahasiswa: string;
  jenis_program: JenisProgram;
  tujuan: string;
  tanggal_berangkat: string;
  tanggal_kembali: string;
  file_url?: string | null;
  dibuat_oleh: number;
  nama_pegawai: string;
  created_at: string;
}

export type RolePenilai =
  | 'pembimbing_lapangan'
  | 'dosen_pembimbing'
  | 'dosen_penguji'
  | string;

export interface InstrumenPenilaian {
  id: number;
  jenis_program: JenisProgram;
  nama_aspek: string;
  bobot: number;
  role_penilai: RolePenilai;
}

export interface FormPenilaianItem {
  id_instrumen: number;
  nama_aspek: string;
  bobot: number;
  role_penilai: RolePenilai;
  nilai: number | null;
  catatan: string | null;
  sudah_dinilai: boolean;
}

export interface FormPenilaianResponse {
  pendaftaran_id: number;
  jenis_program: JenisProgram;
  role_penilai: RolePenilai;
  terkunci: boolean;
  nilai_akhir?: number | null;
  grade_huruf?: string | null;
  items: FormPenilaianItem[];
}

export interface RincianNilaiResponse {
  pendaftaran_id: number;
  jenis_program: JenisProgram;
  status_peserta: string;
  nilai_akhir: number | null;
  grade_huruf: string | null;
  items: Array<{
    id_instrumen: number;
    nama_aspek: string;
    bobot: number;
    role_penilai: RolePenilai;
    nilai: number;
    catatan: string | null;
    nama_penilai: string;
    tanggal_nilai: string;
  }>;
}

export interface VerifikasiPengujiResponse {
  pendaftaran_id: number;
  nim: string;
  nama_mahasiswa: string;
  jenis_program: JenisProgram;
  id_dosen_penguji?: number | null;
  nama_dosen_penguji?: string | null;
  status_kelulusan: 'Lulus' | 'Tidak Lulus' | '';
  catatan: string;
  tanggal_verifikasi?: string | null;
  nilai_akhir?: number | null;
  grade_huruf?: string | null;
  can_verify: boolean;
}

export interface MahasiswaDetail {
  id: number;
  id_user: number;
  username: string;
  email: string;
  is_active: boolean;
  nim: string;
  nama: string;
  id_prodi: number;
  nama_prodi?: string;
  nama_jurusan?: string;
  angkatan: number;
  semester_sekarang?: number | null;
  no_hp?: string | null;
}

export interface DosenDetail {
  id: number;
  id_user: number;
  username: string;
  email: string;
  is_active: boolean;
  nip: string;
  nama: string;
  nama_lengkap: string;
  id_prodi: number;
  nama_prodi?: string;
  gelar_depan?: string | null;
  gelar_belakang?: string | null;
}

export interface PegawaiDetail {
  id: number;
  id_user: number;
  username: string;
  email: string;
  is_active: boolean;
  nip: string;
  nama: string;
  gelar_depan?: string | null;
  gelar_belakang?: string | null;
  jabatan: string;
}

export interface PembimbingLapanganDetail {
  id: number;
  id_user?: number | null;
  username?: string;
  is_active: boolean;
  jenis: 'mentor' | 'guru_pamong' | 'kepala_desa';
  id_tempat_program: number;
  nama_tempat?: string;
  nama: string;
  jabatan?: string | null;
  kontak?: string | null;
  email?: string | null;
}

export interface UserListItem {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
  roles: BackendRole[];
  created_at: string;
}

export interface DashboardAktivitasRingkas {
  id: number;
  pengguna: string;
  aktivitas: string;
  waktu: string;
  judul: string;
  deskripsi: string;
}
export type StatusJurnal =
  | 'draft'
  | 'diajukan'
  | 'disetujui'
  | 'ditolak'
  | 'revisi';
export interface DashboardAdminMagangResponse {
  total_mahasiswa: number;
  tempat_magang: number;
  tempat_aktif: number;
  total_mentor: number;
  penilaian_selesai: number;
  penilaian_belum_selesai: number;
  belum_punya_tempat_magang: number;
  belum_punya_mentor: number;
  sedang_melaksanakan_magang: number;
  progres_penilaian: number;
  progres_penilaian_persen: string;
  aktivitas_terbaru: DashboardAktivitasRingkas[];
}

export interface DashboardStatsResponse {
  ringkasan_pengguna: {
    total_mahasiswa: number;
    total_dosen: number;
    total_pembimbing_lapangan: number;
    total_pegawai: number;
    total_admin: number;
  };
  ringkasan_program: {
    total_pendaftaran: number;
    total_magang: number;
    total_asistensi_mengajar: number;
    total_kkn: number;
  };
  ringkasan_status: {
    total_diajukan: number;
    total_berjalan: number;
    total_selesai: number;
    total_ditolak: number;
  };
  ringkasan_tempat: {
    total_tempat_program: number;
    total_mitra_magang: number;
    total_sekolah_am: number;
    total_desa_kkn: number;
  };
  ringkasan_kegiatan: {
    total_jurnal_harian: number;
    total_logbook_bimbingan: number;
    total_dokumen: number;
    total_pengumuman: number;
    total_spd: number;
  };
  ringkasan_nilai: {
    total_sudah_dinilai: number;
    total_belum_dinilai: number;
  };

  periode_aktif: Array<{
    id: number;
    nama: string;
    jenis_program: JenisProgram;
    tahun_semester: string;
    status: string;
  }>;
  dashboard_magang: DashboardAdminMagangResponse;
  user_context: {
    primary_role: string;
    data: Record<string, unknown>;
  };
}

// ======================================================
// LOG AKTIVITAS
// ======================================================

export interface LogAktivitasItem {
  id: number;
  id_user: number;
  nama_user: string;
  ip_user?: string | null;
  agent_browser?: string | null;
  action: string;
  status: boolean;
  created_at: string;
}
