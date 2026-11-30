export type MahasiswaBimbingan = {
  nama: string;
  nim: string;
  pembimbing: string;
  tempatMagang: string;
  jurusan: string;
};

export type LogBimbingan = {
  id: number;
  tanggal: string;
  judul: string;
  isi: string;
  file?: string;
};

export const mahasiswaBimbingan: MahasiswaBimbingan[] = [
  {
    nama: 'Amelia Rizky Yuniar',
    nim: '2115101024',
    pembimbing: 'Dr. I Gede Made Karma',
    tempatMagang: 'PT Telkom Indonesia',
    jurusan: 'Pendidikan Teknik Informatika (S1)',
  },
  {
    nama: 'Mahasiswa Dummy 27985',
    nim: '9900027985',
    pembimbing: 'Dosen Dummy 424',
    tempatMagang: 'Perusahaan Dummy 1350',
    jurusan: 'Sistem Informasi (SI) (S1)',
  },
  {
    nama: 'Mahasiswa Dummy 27991',
    nim: '9900027991',
    pembimbing: 'Dosen Dummy 424',
    tempatMagang: 'Perusahaan Dummy 1350',
    jurusan: 'Sistem Informasi (SI) (S1)',
  },
  {
    nama: 'Kaluna Arlia Putri',
    nim: '2115101045',
    pembimbing: 'Prof. Dr. I Made Candiasa',
    tempatMagang: 'Bank BPD Bali Kantor Pusat',
    jurusan: 'Sistem Informasi (S1)',
  },
];

export const logBimbingan: Record<string, LogBimbingan[]> = {
  '2115101024': [
    {
      id: 1,
      tanggal: '2026-07-21',
      judul: 'Diskusi Perencanaan Tugas Magang',
      isi: 'Mendiskusikan rincian penugasan magang di PT Telkom dan konfirmasi jadwal bimbingan berkala.',
      file: 'Rencana_Penugasan.pdf',
    },
    {
      id: 2,
      tanggal: '2026-07-28',
      judul: 'Konsultasi Progres Modul Sistem',
      isi: 'Melaporkan hasil analisis kebutuhan sistem dan arsitektur database yang telah didiskusikan bersama mentor lapangan.',
      file: 'Laporan_Progres_Modul.pdf',
    },
  ],
  '9900027985': [
    {
      id: 1,
      tanggal: '2026-07-21',
      judul: 'Diskusi Progres Kegiatan Magang',
      isi: 'Mendiskusikan progres kegiatan magang bersama dosen pembimbing serta menyampaikan hasil pekerjaan yang telah dilakukan.',
      file: 'Laporan_Progres.pdf',
    },
    {
      id: 2,
      tanggal: '2026-07-24',
      judul: 'Evaluasi Hasil Pekerjaan',
      isi: 'Melakukan evaluasi terhadap hasil pekerjaan dan menerima masukan untuk perbaikan pada tahap berikutnya.',
      file: 'Hasil_Evaluasi.pdf',
    },
    {
      id: 3,
      tanggal: '2026-07-28',
      judul: 'Konsultasi Laporan Magang',
      isi: 'Melakukan konsultasi mengenai penyusunan laporan magang dan membahas bagian laporan yang perlu disempurnakan.',
    },
  ],
  '9900027991': [
    {
      id: 1,
      tanggal: '2026-07-22',
      judul: 'Konsultasi Awal Magang',
      isi: 'Membahas rencana kegiatan magang, target pekerjaan, dan tahapan pelaksanaan bersama dosen pembimbing.',
      file: 'Rencana_Kegiatan.pdf',
    },
    {
      id: 2,
      tanggal: '2026-07-29',
      judul: 'Laporan Perkembangan Magang',
      isi: 'Menyampaikan perkembangan kegiatan magang serta mendiskusikan kendala yang ditemukan selama pengerjaan tugas.',
    },
  ],
  '2115101045': [
    {
      id: 1,
      tanggal: '2026-07-20',
      judul: 'Bimbingan Awal Tempat Magang',
      isi: 'Melakukan pelaporan penempatan di Bank BPD Bali dan pengenalan divisi penempatan.',
      file: 'Surat_Penerimaan_Mitra.pdf',
    },
    {
      id: 2,
      tanggal: '2026-07-27',
      judul: 'Review Draft Laporan Mingguan',
      isi: 'Membahas draft laporan mingguan aktivitas kerja dan verifikasi logbook harian.',
    },
  ],
};

