import {
  Home,
  Megaphone,
  FileClock,
  School,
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
  // 1. MAIN
  {
    section: 'MAIN',
    label: 'Dashboard',
    icon: Home,
  },

  // 2. MASTER DATA (sebelumnya PPL Dalam Negeri)
  {
    section: 'MASTER DATA',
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
    section: 'MASTER DATA',
    label: 'Prasyarat Asistensi Mengajar',
    icon: ClipboardCheck,
  },
  {
    section: 'MASTER DATA',
    label: 'Jenis Berkas Asistensi Mengajar',
    icon: FileText,
  },
  {
    section: 'MASTER DATA',
    label: 'Surat Perjalanan Dinas',
    icon: FileCheck,
  },
  {
    section: 'MASTER DATA',
    label: 'Periode Asistensi Mengajar',
    icon: CalendarDays,
  },
  {
    section: 'MASTER DATA',
    label: 'Pemetaan Sekolah',
    icon: MapPinned,
  },
  {
    section: 'MASTER DATA',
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

  // 3. MASTER SEKOLAH (di bawah Master Data)
  {
    section: 'MASTER SEKOLAH',
    label: 'Master Sekolah',
    icon: School,
  },

  // 4. PENGATURAN (setelah Master Sekolah)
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
];
