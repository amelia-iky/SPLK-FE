import { getDummyDB } from './dummyStore';
import type {
  DashboardAdminMagangResponse,
  DashboardStatsResponse,
} from '../types/api';

function buildMagangStats(): DashboardAdminMagangResponse {
  const db = getDummyDB();
  const magangRegs = db.pendaftaran.filter((p) => p.jenis_program === 'magang');
  const tempatMagang = db.tempatProgram.filter((t) => t.jenis_program === 'magang');
  const mentorList = db.pembimbingLapanganDetail.filter((p) => p.jenis === 'mentor');
  const dinilai = magangRegs.filter((p) => p.nilai_akhir !== null && p.nilai_akhir !== undefined).length;
  const total = magangRegs.length;
  const pct = total > 0 ? Math.round((dinilai / total) * 100) : 0;

  return {
    total_mahasiswa: total,
    tempat_magang: tempatMagang.length,
    tempat_aktif: tempatMagang.filter((t) => t.is_aktif).length,
    total_mentor: mentorList.length,
    penilaian_selesai: dinilai,
    penilaian_belum_selesai: total - dinilai,
    belum_punya_tempat_magang: magangRegs.filter((p) => !p.tempat_program).length,
    belum_punya_mentor: magangRegs.filter((p) => !p.pembimbing_lapangan).length,
    sedang_melaksanakan_magang: magangRegs.filter((p) => p.status === 'berjalan').length,
    progres_penilaian: pct,
    progres_penilaian_persen: `${pct}%`,
    aktivitas_terbaru: [
      {
        id: 1,
        pengguna: 'Amelia Rizky Yuniar',
        aktivitas: 'SUBMIT_JURNAL',
        waktu: '2026-02-17T17:15:00Z',
        judul: 'Mengunggah Jurnal Harian Magang',
        deskripsi: 'Pengembangan Modul Dashboard Monitoring Tiket Gangguan di PT Telkom Indonesia.',
      },
      {
        id: 2,
        pengguna: 'Dr. I Gede Made Karma, M.Kom.',
        aktivitas: 'VERIFIKASI_NILAI',
        waktu: '2026-05-15T11:30:00Z',
        judul: 'Verifikasi Kelulusan Penguji Magang',
        deskripsi: 'Menyelesaikan verifikasi nilai akhir mahasiswa magang dengan predikat Lulus.',
      },
      {
        id: 3,
        pengguna: 'Made Jyotisa Yogiswari',
        aktivitas: 'SUBMIT_JURNAL',
        waktu: '2026-02-12T16:30:00Z',
        judul: 'Audit Konten Portal Layanan Publik',
        deskripsi: 'Memperbarui laporan harian magang di Dinas Kominfosanti Kabupaten Buleleng.',
      },
    ],
  };
}

export const dashboardService = {
  getStats: async (): Promise<DashboardStatsResponse> => {
    const db = getDummyDB();
    const dashboardMagang = buildMagangStats();

    return {
      ringkasan_pengguna: {
        total_mahasiswa: db.mahasiswa.length,
        total_dosen: db.dosen.length,
        total_pembimbing_lapangan: db.pembimbingLapanganDetail.length,
        total_pegawai: db.pegawai.length,
        total_admin: db.users.filter((u) => u.roles.includes('admin')).length,
      },
      ringkasan_program: {
        total_pendaftaran: db.pendaftaran.length,
        total_magang: db.pendaftaran.filter((p) => p.jenis_program === 'magang').length,
        total_asistensi_mengajar: db.pendaftaran.filter((p) => p.jenis_program === 'asistensi_mengajar').length,
        total_kkn: db.pendaftaran.filter((p) => p.jenis_program === 'kkn').length,
      },
      ringkasan_status: {
        total_diajukan: db.pendaftaran.filter((p) => p.status === 'diajukan').length,
        total_berjalan: db.pendaftaran.filter((p) => p.status === 'berjalan').length,
        total_selesai: db.pendaftaran.filter((p) => p.status === 'selesai').length,
        total_ditolak: db.pendaftaran.filter((p) => p.status === 'ditolak').length,
      },
      ringkasan_tempat: {
        total_tempat_program: db.tempatProgram.length,
        total_mitra_magang: db.tempatProgram.filter((t) => t.jenis_program === 'magang').length,
        total_sekolah_am: db.tempatProgram.filter((t) => t.jenis_program === 'asistensi_mengajar').length,
        total_desa_kkn: db.tempatProgram.filter((t) => t.jenis_program === 'kkn').length,
      },
      ringkasan_kegiatan: {
        total_jurnal_harian: db.jurnal.length,
        total_logbook_bimbingan: db.logbook.length,
        total_dokumen: db.dokumen.length,
        total_pengumuman: db.pengumuman.length,
        total_spd: db.spd.length,
      },
      ringkasan_nilai: {
        total_sudah_dinilai: db.pendaftaran.filter((p) => p.nilai_akhir !== null).length,
        total_belum_dinilai: db.pendaftaran.filter((p) => p.nilai_akhir === null).length,
      },
      periode_aktif: db.periode
        .filter((p) => p.status === 'aktif')
        .map((p) => ({
          id: p.id,
          nama: p.nama,
          jenis_program: p.jenis_program,
          tahun_semester: p.tahun_semester,
          status: p.status,
        })),
      dashboard_magang: dashboardMagang,
      user_context: {
        primary_role: 'admin',
        data: {},
      },
    };
  },

  getMagangStats: async (): Promise<DashboardAdminMagangResponse> => buildMagangStats(),
};
