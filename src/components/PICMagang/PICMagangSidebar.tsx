import { UserRound } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface PICMagangSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

// Import ikon menu
import {
  BookOpen,
  ClipboardList,
  FileText,
  FolderOpen,
  History,
  Home,
  MapPin,
  Star,
  Users,
} from 'lucide-react';

// Data menu PIC Magang
const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/magang/pic/dashboard',
    icon: Home,
  },
  {
    id: 'tempat',
    label: 'Tempat',
    path: '/magang/pic/tempat',
    icon: MapPin,
  },
  {
    id: 'mentor',
    label: 'Data Mentor',
    path: '/magang/pic/mentor',
    icon: Users,
  },
  {
    id: 'spd',
    label: 'Surat Perjalanan Dinas',
    path: '/magang/pic/surat-perjalanan-dinas',
    icon: FileText,
  },
  {
    id: 'manajemen',
    label: 'Manajemen',
    path: '/magang/pic/manajemen',
    icon: ClipboardList,
  },
  {
    id: 'penilaian',
    label: 'Penilaian',
    path: '/magang/pic/penilaian',
    icon: Star,
  },
  {
    id: 'dokumen',
    label: 'Dokumen',
    path: '/magang/pic/dokumen',
    icon: FolderOpen,
  },
  {
    id: 'jurnal',
    label: 'Jurnal Harian',
    path: '/magang/pic/jurnal',
    icon: BookOpen,
  },
  {
    id: 'logbook-bimbingan',
    label: 'Logbook Bimbingan',
    path: '/magang/pic/logbook-bimbingan',
    icon: ClipboardList,
  },
  {
    id: 'log-aktivitas',
    label: 'Log Aktivitas',
    path: '/magang/pic/log-aktivitas',
    icon: History,
  },
];

export default function PICMagangSidebar({
  isOpen = true,
}: PICMagangSidebarProps) {
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <aside
      className={`sticky top-0 flex h-screen min-h-0 shrink-0 flex-col overflow-hidden bg-[#093060] text-white transition-[width] duration-300 ${
        isOpen ? 'w-61.25' : 'w-19'
      }`}
    >
      {/* Brand Header */}
      <div
        className={`flex h-18.5 min-h-18.5 shrink-0 items-center gap-3 border-b border-white/10 ${
          isOpen ? 'px-4' : 'justify-center px-2'
        }`}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center">
          <img
            src="/logo-undiksha.png"
            alt="Logo Universitas Pendidikan Ganesha"
            className="h-full w-full object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              const parent = e.currentTarget.parentElement;

              if (parent) {
                parent.classList.add(
                  'rounded-full',
                  'bg-white',
                  'text-[#093060]',
                  'font-bold',
                  'text-sm',
                );
                parent.innerText = 'U';
              }
            }}
          />
        </div>

        {isOpen && (
          <div className="min-w-0 leading-tight">
            <h1 className="truncate text-xs font-bold tracking-wide text-white">
              Sistem Pembelajaran
            </h1>
            <p className="truncate text-xs font-normal text-blue-100">
              Luar Kampus
            </p>
          </div>
        )}
      </div>

      {/* Profile Card Banner */}
      <div className="relative isolate shrink-0 overflow-hidden px-4 py-4">
        <img
          src="/sidebar.png"
          alt=""
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover"
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-[#093060]/20"
          aria-hidden="true"
        />

        <div
          className={`relative z-10 flex items-center gap-3 ${!isOpen ? 'justify-center' : ''}`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-sm">
            <UserRound className="h-7 w-7 text-[#093060]" />
          </div>

          {isOpen && (
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">
                Dr. I Gede Made Karma
              </p>
              <p className="truncate text-[11px] text-blue-200">PIC Magang</p>
            </div>
          )}
        </div>
      </div>

      {/* Menu Title */}
      {isOpen && (
        <div className="px-4 pb-2 pt-5">
          <p className="text-[11px] font-normal tracking-wide text-white/70">
            Menu PIC Magang
          </p>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 pb-4 pt-2">
        {menuItems.map((item: MenuItem) => {
          const Icon = item.icon;

          const isActive =
            currentPath === item.path ||
            (item.path !== '/magang/pic' &&
              currentPath.startsWith(`${item.path}/`)) ||
            (item.id === 'dashboard' &&
              (currentPath === '/magang/pic' ||
                currentPath === '/magang/pic/' ||
                currentPath === '/magang/pic/dashboard')) ||
            (item.id === 'logbook-bimbingan' &&
              (currentPath.includes('/logbook-bimbingan') ||
                currentPath.includes('/logbook') ||
                currentPath.includes('/bimbingan'))) ||
            (item.id === 'jurnal' &&
              (currentPath.includes('/jurnal') ||
                currentPath.includes('/jurnal-harian') ||
                currentPath.includes('/harian')));

          return (
            <Link
              key={item.id}
              to={item.path}
              title={!isOpen ? item.label : undefined}
              className={`group flex items-center rounded-lg px-3 py-3 text-xs transition-colors ${
                !isOpen ? 'justify-center' : ''
              } ${
                isActive
                  ? 'bg-[#7297C6] font-medium text-white shadow-xs'
                  : 'font-normal text-white hover:bg-white/10'
              }`}
            >
              <div
                className={`flex min-w-0 items-center ${isOpen ? 'gap-3' : 'justify-center'}`}
              >
                <Icon className="h-4 w-4 shrink-0 text-white" />
                {isOpen && <span className="truncate">{item.label}</span>}
              </div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
