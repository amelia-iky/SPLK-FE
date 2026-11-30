import {
  Home,
  MapPin,
  FileText,
  FileClock,
  CalendarDays,
  FileCheck,
} from 'lucide-react';

export const menuKKNAdmin = [
  // MAIN
  { section: 'MAIN', label: 'Dashboard', icon: Home },
  { section: 'MAIN', label: 'Periode', icon: CalendarDays },
  { section: 'MAIN', label: 'Surat Perjalanan Dinas', icon: FileCheck },
  { section: 'MAIN', label: 'Pengumuman', icon: FileText },
  { section: 'MAIN', label: 'Running Text', icon: FileClock },

  // LOKASI
  {
    section: 'LOKASI',
    label: 'Lokasi',
    icon: MapPin,
    children: ['Kabupaten', 'Kecamatan', 'DesaKelurahan'],
  },
];
