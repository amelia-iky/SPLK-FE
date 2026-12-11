import type { JenisProgram, PendaftaranListItem } from '../types/api';
import { ApiError, setDummyFallbackStatus } from './api';

type SortableItem = {
  id: number;
  created_at?: string | null;
  updated_at?: string | null;
};

export function sortNewestFirst<T extends SortableItem>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const timeA = a.updated_at || a.created_at;
    const timeB = b.updated_at || b.created_at;
    if (timeA && timeB) {
      const diff = new Date(timeB).getTime() - new Date(timeA).getTime();
      if (!Number.isNaN(diff) && diff !== 0) return diff;
    }
    return b.id - a.id;
  });
}

export function mergeWithDummy<T extends SortableItem>(
  beItems: T[],
  dummyItems: T[],
  offset = 10000,
): T[] {
  if (beItems.length > 0) {
    setDummyFallbackStatus(false);
    return sortNewestFirst(beItems);
  }
  if (dummyItems.length > 0) {
    setDummyFallbackStatus(
      true,
      'Menampilkan data dummy dari FE karena endpoint/data di BE belum tersedia (0 data).',
    );
  }
  return dummyItems.map((item) => ({
    ...item,
    id: -(offset + Math.abs(item.id)),
    isDummy: true,
  }));
}

export function assertRealId(id: number): void {
  if (id < 0) {
    throw new ApiError(
      400,
      'DUMMY_ITEM',
      'Data dummy hanya untuk tampilan pelengkap dan tidak dapat diubah atau dihapus di server.',
    );
  }
}

export function getDummyBimbinganList(
  jenisProgram: JenisProgram,
): (PendaftaranListItem & { isDummy: true })[] {
  const periodeLabel =
    jenisProgram === 'kkn'
      ? 'KKN Reguler 2026/2027 Gasal'
      : jenisProgram === 'asistensi_mengajar'
        ? 'Asistensi Mengajar 2026/2027 Gasal'
        : 'Magang Industri 2026/2027 Gasal';

  const tempat1 =
    jenisProgram === 'kkn'
      ? 'Desa Tejakula, Buleleng'
      : jenisProgram === 'asistensi_mengajar'
        ? 'SD NEGERI 2 KALIBUKBUK'
        : 'PT Telkom Indonesia (Persero) Tbk';

  const tempat2 =
    jenisProgram === 'kkn'
      ? 'Desa Lovina, Buleleng'
      : jenisProgram === 'asistensi_mengajar'
        ? 'SD NEGERI 1 BAKTISERAGA'
        : 'Bank BPD Bali Cabang Singaraja';

  const buildItem = (
    idx: number,
    nim: string,
    nama: string,
    prodi: string,
    tempat: string,
    kelompokNama: string,
  ) => ({
    id: -(10000 + idx),
    id_mahasiswa: -(10000 + idx),
    nim,
    nim_mahasiswa: nim,
    nama,
    nama_mahasiswa: nama,
    nama_lengkap: nama,
    prodi,
    nama_prodi: prodi,
    tempat,
    nama_tempat: tempat,
    sekolah_mitra: tempat,
    nama_sekolah: tempat,
    nama_kelompok: kelompokNama,
    status_keanggotaan: idx === 1 ? 'Ketua' : 'Anggota',
    id_periode: -10001,
    nama_periode: periodeLabel,
    tahun_ajaran: '2026',
    semester: 'Ganjil',
    jenis_program: jenisProgram,
    status: 'diterima',
    tanggal_daftar: `2026-09-0${idx}T08:00:00Z`,
    mahasiswa: {
      id: -(10000 + idx),
      nim,
      nama,
      nama_lengkap: nama,
      email: `${nim}@student.undiksha.ac.id`,
      no_hp: `08123456780${idx}`,
      prodi: { id: idx, nama_prodi: prodi, nama: prodi },
    },
    tempat_program: {
      id: -(10000 + idx),
      nama: tempat,
      nama_tempat: tempat,
      jenis_program: jenisProgram,
      alamat: 'Singaraja, Kab. Buleleng, Bali',
    },
    sekolah: {
      id: -(10000 + idx),
      nama_sekolah: tempat,
      nama: tempat,
      alamat: 'Singaraja, Bali',
    },
    kelompok: {
      id: -10001,
      nama_kelompok: kelompokNama,
      desa: tempat,
    },
    detail: {
      nim,
      nama,
      prodi,
      nama_prodi: prodi,
      sekolah: tempat,
      nama_sekolah: tempat,
      tempat,
      nama_tempat: tempat,
      kelompok: kelompokNama,
    },
    isDummy: true as const,
  });

  const items = [
    buildItem(
      1,
      '2215101001',
      'Amelia Rizky Yuniar',
      'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
      tempat1,
      'Kelompok 01 - Tejakula',
    ),
    buildItem(
      2,
      '2215101002',
      'Made Jyotisa Yogiswari',
      'Pendidikan Bahasa Inggris (S1)',
      tempat1,
      'Kelompok 01 - Tejakula',
    ),
    buildItem(
      3,
      '2215101003',
      'Putu Adi Pratama',
      'Pendidikan Teknik Informatika (S1)',
      tempat2,
      'Kelompok 02 - Lovina',
    ),
  ];

  return items as unknown as (PendaftaranListItem & { isDummy: true })[];
}

export function getUniversalDummyList(
  path: string,
  params?: Record<string, string | number | boolean | undefined | null>,
): unknown[] {
  const lower = path.toLowerCase();
  const jenisProgram =
    params?.jenis_program === 'kkn'
      ? 'kkn'
      : params?.jenis_program === 'asistensi_mengajar'
        ? 'asistensi_mengajar'
        : 'magang';

  if (lower.includes('/pendaftaran')) {
    return getDummyBimbinganList(jenisProgram);
  }
  if (lower.includes('/jurnal')) {
    return [
      { id: -10001, nim: '2215101001', nama_mahasiswa: 'Amelia Rizky Yuniar', tanggal: '2026-09-10', judul: 'Orientasi & Pengenalan Lingkungan', kegiatan: 'Melakukan orientasi awal bersama pembimbing.', isi: 'Melakukan orientasi awal bersama pembimbing.', status: 'disetujui', isDummy: true },
      { id: -10002, nim: '2215101002', nama_mahasiswa: 'Made Jyotisa Yogiswari', tanggal: '2026-09-11', judul: 'Penyusunan Rencana Kerja', kegiatan: 'Menyusun jadwal dan target mingguan.', isi: 'Menyusun jadwal dan target mingguan.', status: 'disetujui', isDummy: true },
      { id: -10003, nim: '2215101003', nama_mahasiswa: 'Putu Adi Pratama', tanggal: '2026-09-12', judul: 'Implementasi Modul Utama', kegiatan: 'Melaksanakan tugas harian sesuai arahan.', isi: 'Melaksanakan tugas harian sesuai arahan.', status: 'menunggu', isDummy: true },
    ];
  }
  if (lower.includes('/logbook') || lower.includes('/bimbingan')) {
    return [
      { id: -10001, nim: '2215101001', nama_mahasiswa: 'Amelia Rizky Yuniar', tanggal: '2026-09-10', topik_bimbingan: 'Review Proposal & Rencana Kerja', materi: 'Review Proposal & Rencana Kerja', catatan: 'Disetujui dengan catatan minor.', status: 'disetujui', isDummy: true },
      { id: -10002, nim: '2215101002', nama_mahasiswa: 'Made Jyotisa Yogiswari', tanggal: '2026-09-17', topik_bimbingan: 'Monitoring Pelaksanaan Mingguan', materi: 'Monitoring Pelaksanaan Mingguan', catatan: 'Progres sesuai target.', status: 'disetujui', isDummy: true },
      { id: -10003, nim: '2215101003', nama_mahasiswa: 'Putu Adi Pratama', tanggal: '2026-09-24', topik_bimbingan: 'Evaluasi Jurnal Harian', materi: 'Evaluasi Jurnal Harian', catatan: 'Lanjutkan pengisian rutin.', status: 'menunggu', isDummy: true },
    ];
  }
  if (lower.includes('/dokumen')) {
    return [
      { id: -10001, nim: '2215101001', nama_mahasiswa: 'Amelia Rizky Yuniar', jenis_dokumen: 'proposal', nama_file: 'Proposal_Kegiatan_Amelia.pdf', ukuran_file: 245760, mime_type: 'application/pdf', is_verified: true, status: 'terverifikasi', uploaded_at: '2026-09-05T08:00:00Z', isDummy: true },
      { id: -10002, nim: '2215101002', nama_mahasiswa: 'Made Jyotisa Yogiswari', jenis_dokumen: 'mou', nama_file: 'MoU_Mitra_Made.pdf', ukuran_file: 184320, mime_type: 'application/pdf', is_verified: true, status: 'terverifikasi', uploaded_at: '2026-09-06T08:00:00Z', isDummy: true },
      { id: -10003, nim: '2215101003', nama_mahasiswa: 'Putu Adi Pratama', jenis_dokumen: 'laporan_akhir', nama_file: 'Draft_Laporan_Akhir_Putu.pdf', ukuran_file: 512000, mime_type: 'application/pdf', is_verified: false, status: 'menunggu', uploaded_at: '2026-09-20T08:00:00Z', isDummy: true },
    ];
  }
  if (lower.includes('/spd')) {
    return [
      { id: -10001, nomor_surat: '001/UN48.16/SPD/2026', nama_dosen: 'Dr. I Gede Made Karma, M.Kom.', nip_dosen: '198001012005011001', nama_mahasiswa: 'Amelia Rizky Yuniar', nim_mahasiswa: '2215101001', jenis_program: jenisProgram, jenis_surat: 'spd', tujuan: 'Monitoring Lapangan Tahap 1', tanggal_berangkat: '2026-09-15', tanggal_kembali: '2026-09-16', status: 'disetujui', isDummy: true },
      { id: -10002, nomor_surat: '002/UN48.16/SPD/2026', nama_dosen: 'Dr. I Made Suardana, M.Pd.', nip_dosen: '198203042006041002', nama_mahasiswa: 'Made Jyotisa Yogiswari', nim_mahasiswa: '2215101002', jenis_program: jenisProgram, jenis_surat: 'spd', tujuan: 'Evaluasi Tengah Program', tanggal_berangkat: '2026-10-01', tanggal_kembali: '2026-10-02', status: 'diajukan', isDummy: true },
    ];
  }
  if (lower.includes('/penilaian') || lower.includes('/nilai')) {
    return [
      { id: -10001, nim: '2215101001', nama_mahasiswa: 'Amelia Rizky Yuniar', nama_kelompok: 'Kelompok 01 - Tejakula', nilai_akhir: 88.5, grade: 'A', status: 'sudah_dinilai', isDummy: true },
      { id: -10002, nim: '2215101002', nama_mahasiswa: 'Made Jyotisa Yogiswari', nama_kelompok: 'Kelompok 01 - Tejakula', nilai_akhir: 85.0, grade: 'A', status: 'sudah_dinilai', isDummy: true },
      { id: -10003, nim: '2215101003', nama_mahasiswa: 'Putu Adi Pratama', nama_kelompok: 'Kelompok 02 - Lovina', nilai_akhir: 0, grade: '-', status: 'belum_dinilai', isDummy: true },
    ];
  }
  if (lower.includes('/kunjungan') || lower.includes('/blog')) {
    return [
      { id: -10001, nama_kelompok: 'Kelompok 01 - Tejakula', desa: 'Desa Tejakula', judul: 'Sosialisasi Program Kerja KKN & Pemetaan Potensi Desa', tanggal: '2026-09-12', status: 'terverifikasi', isDummy: true },
      { id: -10002, nama_kelompok: 'Kelompok 01 - Tejakula', desa: 'Desa Tejakula', judul: 'Pelatihan Digitalisasi UMKM Lokal', tanggal: '2026-09-19', status: 'terverifikasi', isDummy: true },
      { id: -10003, nama_kelompok: 'Kelompok 02 - Lovina', desa: 'Desa Lovina', judul: 'Edukasi Kebersihan Pesisir & Konservasi', tanggal: '2026-09-25', status: 'menunggu', isDummy: true },
    ];
  }
  if (lower.includes('/piagam')) {
    return [
      { id: -10001, nomor_piagam: 'PGM/AM/2026/001', nama_guru: 'Ni Luh Putu Ayu Sriasih, S.Pd.', sekolah: 'SD NEGERI 2 KALIBUKBUK', periode: '2026/2027 Gasal', status: 'tersedia', isDummy: true },
      { id: -10002, nomor_piagam: 'PGM/AM/2026/002', nama_guru: 'I Ketut Sudarma, S.Pd., M.Pd.', sekolah: 'SD NEGERI 1 BAKTISERAGA', periode: '2026/2027 Gasal', status: 'tersedia', isDummy: true },
    ];
  }
  if (lower.includes('/tempat') || lower.includes('/sekolah') || lower.includes('/mitra')) {
    return [
      { id: -10001, nama: 'PT Telkom Indonesia (Persero) Tbk', nama_tempat: 'PT Telkom Indonesia (Persero) Tbk', nama_sekolah: 'SD NEGERI 2 KALIBUKBUK', alamat: 'Singaraja, Buleleng, Bali', kuota: 10, terisi: 3, status: 'aktif', isDummy: true },
      { id: -10002, nama: 'Bank BPD Bali Cabang Singaraja', nama_tempat: 'Bank BPD Bali Cabang Singaraja', nama_sekolah: 'SD NEGERI 1 BAKTISERAGA', alamat: 'Jl. Ahmad Yani, Singaraja', kuota: 8, terisi: 2, status: 'aktif', isDummy: true },
    ];
  }
  if (lower.includes('/mentor') || lower.includes('/pemonitor') || lower.includes('/penguji') || lower.includes('/pembimbing')) {
    return [
      { id: -10001, nama: 'I Made Wijaya, S.Kom., M.Cs.', nip: '198504122010121002', jabatan: 'Senior Software Engineer', instansi: 'PT Telkom Indonesia', email: 'made.wijaya@telkom.co.id', isDummy: true },
      { id: -10002, nama: 'Ni Putu Eka Sari, S.E., M.M.', nip: '198807212012122001', jabatan: 'Kepala Divisi SDM', instansi: 'Bank BPD Bali', email: 'eka.sari@bpdbali.co.id', isDummy: true },
    ];
  }

  return [];
}