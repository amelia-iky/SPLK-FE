import {
  Home,
  FileText,
  Award,
  Folder,
  BookOpen,
  ClipboardList,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface DosenMenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  path: string;
}

export const dosenMenuItems: DosenMenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: Home,
    path: '/magang/dosen/dashboard',
  },
  {
    id: 'surat-perjalanan-dinas',
    label: 'Surat Perjalanan Dinas',
    icon: FileText,
    path: '/magang/dosen/surat-perjalanan-dinas',
  },
  {
    id: 'penilaian',
    label: 'Penilaian',
    icon: Award,
    path: '/magang/dosen/penilaian',
  },
  {
    id: 'dokumen',
    label: 'Dokumen',
    icon: Folder,
    path: '/magang/dosen/dokumen',
  },
  {
    id: 'jurnal-harian',
    label: 'Jurnal Harian',
    icon: BookOpen,
    path: '/magang/dosen/jurnal-harian',
  },
  {
    id: 'logbook',
    label: 'Logbook',
    icon: ClipboardList,
    path: '/magang/dosen/logbook',
  },
  {
    id: 'bimbingan',
    label: 'Bimbingan',
    icon: ClipboardList,
    path: '/magang/dosen/bimbingan',
  },
];

