import {
  Home,
  Users,
  FileText,
  ClipboardCheck,
  Folder,
  BookOpen,
  ClipboardList,
  GraduationCap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface KejurMenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  path: string;
}

export const kejurMenuItems: KejurMenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: Home,
    path: '/magang/kejur/dashboard',
  },
  {
    id: 'tempat-data-mentor',
    label: 'Tempat Data Mentor',
    icon: Users,
    path: '/magang/kejur/tempat-data-mentor',
  },
  {
    id: 'surat-perjalanan-dinas',
    label: 'Surat Perjalanan Dinas',
    icon: FileText,
    path: '/magang/kejur/surat-perjalanan-dinas',
  },
  {
    id: 'manajemen-penilaian',
    label: 'Manajemen Penilaian',
    icon: ClipboardCheck,
    path: '/magang/kejur/manajemen-penilaian',
  },
  {
    id: 'dokumen',
    label: 'Dokumen',
    icon: Folder,
    path: '/magang/kejur/dokumen',
  },
  {
    id: 'jurnal-harian',
    label: 'Jurnal Harian',
    icon: BookOpen,
    path: '/magang/kejur/jurnal-harian',
  },
  {
    id: 'logbook',
    label: 'Logbook',
    icon: ClipboardList,
    path: '/magang/kejur/logbook',
  },
  {
    id: 'bimbingan',
    label: 'Bimbingan',
    icon: GraduationCap,
    path: '/magang/kejur/bimbingan',
  },
];

