import { useEffect, useState } from 'react';
import { UserRound } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { dosenMenuItems, type DosenMenuItem } from './dosenMenuItems';

interface DosenSidebarProps {
  isOpen?: boolean;
}

export default function DosenSidebar({ isOpen = true }: DosenSidebarProps) {
  const location = useLocation();
  const currentPath = location.pathname;

  const [dosenName, setDosenName] = useState('Dr. I Gede Wirawan, S.Kom., M.T.');
  const [dosenPhoto, setDosenPhoto] = useState('');

  useEffect(() => {
    try {
      const saved =
        sessionStorage.getItem('dosen-magang-profile') ||
        sessionStorage.getItem('dosen-profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.fullName) setDosenName(parsed.fullName);
        if (parsed.photo) setDosenPhoto(parsed.photo);
      } else {
        const userName = sessionStorage.getItem('user-name');
        if (userName) setDosenName(userName);
      }
    } catch {
      // Abaikan kesalahan parsing
    }
  }, [location.pathname]);

  return (
    <aside
      className={`sticky top-0 flex h-screen min-h-0 shrink-0 flex-col overflow-hidden bg-[#093060] text-white transition-[width] duration-300 ${
        isOpen ? 'w-[245px]' : 'w-[76px]'
      }`}
    >
      {/* Brand Header */}
      <div
        className={`flex h-[74px] min-h-[74px] shrink-0 items-center gap-3 border-b border-white/10 ${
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
          className={`relative z-10 flex items-center gap-3 ${
            !isOpen ? 'justify-center' : ''
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-sm">
            {dosenPhoto ? (
              <img
                src={dosenPhoto}
                alt={dosenName}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound className="h-7 w-7 text-[#093060]" />
            )}
          </div>

          {isOpen && (
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">
                {dosenName}
              </p>
              <p className="truncate text-[11px] text-blue-200">
                Dosen Pembimbing & Penguji
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Menu Title */}
      {isOpen && (
        <div className="px-4 pb-2 pt-5">
          <p className="text-[11px] font-normal tracking-wide text-white/70">
            Menu Dosen
          </p>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 pb-4 pt-2">
        {dosenMenuItems.map((item: DosenMenuItem) => {
          const Icon = item.icon;
          const isActive =
            currentPath === item.path ||
            currentPath.startsWith(item.path + '/') ||
            (item.id === 'dashboard' &&
              (currentPath === '/magang/dosen' ||
                currentPath === '/magang/dosen/' ||
                currentPath === '/magang/dosen/dashboard' ||
                currentPath === '/dosen' ||
                currentPath === '/dosen/' ||
                currentPath === '/dosen/dashboard')) ||
            (item.id === 'penilaian' &&
              (currentPath === '/magang/dosen/penilaian' ||
                currentPath.startsWith('/magang/dosen/penilaian/') ||
                currentPath === '/dosen/penilaian' ||
                currentPath.startsWith('/dosen/penilaian/'))) ||
            (item.id === 'surat-perjalanan-dinas' &&
              (currentPath.includes('/surat-perjalanan-dinas') ||
                currentPath.includes('/spd'))) ||
            (item.id === 'dokumen' && currentPath.includes('/dokumen')) ||
            (item.id === 'jurnal-harian' &&
              currentPath.includes('/jurnal-harian')) ||
            (item.id === 'logbook' &&
              (currentPath === '/magang/dosen/logbook' ||
                currentPath.startsWith('/magang/dosen/logbook/') ||
                currentPath === '/dosen/logbook' ||
                currentPath.startsWith('/dosen/logbook/'))) ||
            (item.id === 'bimbingan' &&
              (currentPath === '/magang/dosen/bimbingan' ||
                currentPath.startsWith('/magang/dosen/bimbingan/') ||
                currentPath === '/dosen/bimbingan' ||
                currentPath.startsWith('/dosen/bimbingan/') ||
                currentPath.includes('/logbook-bimbingan')));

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
                className={`flex min-w-0 items-center ${
                  isOpen ? 'gap-3' : 'justify-center'
                }`}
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

