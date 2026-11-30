import {
  Home,
  FileText,
  Folder,
  BookOpen,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface MenuItem {
  id: string;
  label: string;
  icon: LucideIcon;
  path: string;
}

export const picMagangMenuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: Home,
    path: '/magang/pic/dashboard',
  },
  {
    id: 'surat-perjalanan-dinas',
    label: 'Surat Perjalanan Dinas',
    icon: FileText,
    path: '/magang/pic/surat-perjalanan-dinas',
  },
  {
    id: 'dokumen',
    label: 'Dokumen',
    icon: Folder,
    path: '/magang/pic/dokumen',
  },
  {
    id: 'jurnal-harian',
    label: 'Jurnal Harian',
    icon: BookOpen,
    path: '/magang/pic/jurnal-harian',
  },
];
