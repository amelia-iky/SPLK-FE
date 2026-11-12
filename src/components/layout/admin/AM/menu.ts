import {
  Home,
  Megaphone,
  FileClock,
  UsersRound,
  Database,
  School,
  MapPin,
  FolderCog,
  BookOpen,
  Flag,
  ClipboardCheck,
  FileText,
  FileCheck,
  CalendarDays,
  MapPinned,
  ClipboardList,
} from 'lucide-react';

export const menuAMAdmin = [
  // MAIN
  {
    section: 'MAIN',
    label: 'Dashboard',
    icon: Home,
  },
  //PENGATURAN
  {
    section: 'PENGATURAN',
    label: 'Pengumuman Asistensi Mengajar',
    icon: Megaphone,
  },
  {
    section: 'PENGATURAN',
    label: 'Log Activity',
    icon: FileClock,
  },

  // MASTER DATA
  {
    section: 'MASTER DATA',
    label: 'User',
    icon: UsersRound,
    children: ['Admin', 'Mahasiswa', 'Dosen', 'Guru'],
  },
  {
    section: 'MASTER DATA',
    label: 'Master Data',
    icon: Database,
    children: ['Fakultas', 'Jurusan', 'Prodi'],
  },

  // DATA SEKOLAH
  {
    section: 'DATA SEKOLAH',
    label: 'Sekolah',
    icon: School,
  },
  {
    section: 'DATA SEKOLAH',
    label: 'Lokasi Sekolah',
    icon: MapPin,
    children: ['Provinsi', 'Kabupaten', 'Kecamatan'],
  },

  // PPL DALAM NEGERI
  {
    section: 'PPL DALAM NEGERI',
    label: 'Master Asistensi Mengajar',
    icon: FolderCog,
    children: [
      {
        label: 'Jenis Asistensi Mengajar',
        icon: BookOpen,
      },
      {
        label: 'Flag Jenis Asistensi Mengajar',
        icon: Flag,
      },
    ],
  },
  {
    section: 'PPL DALAM NEGERI',
    label: 'Prasyarat Asistensi Mengajar',
    icon: ClipboardCheck,
  },
  {
    section: 'PPL DALAM NEGERI',
    label: 'Jenis Berkas Asistensi Mengajar',
    icon: FileText,
  },
  {
    section: 'PPL DALAM NEGERI',
    label: 'Surat Perjalanan Dinas',
    icon: FileCheck,
  },
  {
    section: 'PPL DALAM NEGERI',
    label: 'Periode Asistensi Mengajar',
    icon: CalendarDays,
  },
  {
    section: 'PPL DALAM NEGERI',
    label: 'Pemetaan Sekolah',
    icon: MapPinned,
  },
  {
    section: 'PPL DALAM NEGERI',
    label: 'Pengaturan Penilaian',
    icon: ClipboardList,
    children: [
      {
        label: 'Pengaturan Indikator',
        icon: ClipboardCheck,
      },
      {
        label: 'Instrumen Penilaian Asistensi Mengajar',
        icon: ClipboardList,
      },
    ],
  },
];
