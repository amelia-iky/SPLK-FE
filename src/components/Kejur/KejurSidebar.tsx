import { UserRound } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { kejurMenuItems } from './kejurMenuItems';

interface KejurSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function KejurSidebar({
  isOpen = true,
  onClose,
}: KejurSidebarProps) {
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 flex h-screen w-61.25 shrink-0 flex-col bg-[#093060] text-white transition-transform duration-300 lg:static lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-4 pt-5 pb-4">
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

        <div className="min-w-0 leading-tight">
          <h1 className="truncate text-xs font-bold tracking-wide text-white">
            Sistem Pembelajaran
          </h1>
          <p className="truncate text-xs font-normal text-blue-100">
            Luar Kampus
          </p>
        </div>
      </div>

      {/* Profile Card Banner */}
      <div className="relative overflow-hidden bg-[#093060] px-4 py-4">
        <img
          src="/sidebar.png"
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          aria-hidden="true"
        />

        <div
          className="pointer-events-none absolute inset-0 bg-[#093060]/20"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-sm">
            <UserRound className="h-7 w-7 text-[#093060]" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">
              Dr. I Gede Made Karma
            </p>
            <p className="truncate text-[11px] text-blue-200">PIC Kejuruan</p>
          </div>
        </div>
      </div>

      {/* Menu Title */}
      <div className="px-4 pt-5 pb-2">
        <p className="text-[11px] font-normal tracking-wide text-white/70">
          Menu PIC Kejur
        </p>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 pb-4">
        {kejurMenuItems.map((item) => {
          const Icon = item.icon;

          const isActive =
            currentPath === item.path ||
            (item.id === 'dashboard' &&
              (currentPath === '/magang/kejur' ||
                currentPath === '/magang/kejur/dashboardjur'));

          return (
            <Link
              key={item.id}
              to={item.path}
              onClick={() => onClose?.()}
              className={`group flex items-center rounded-lg px-3 py-3 text-xs transition-colors ${
                isActive
                  ? 'bg-[#7297C6] font-medium text-white shadow-xs'
                  : 'font-normal text-white hover:bg-white/10'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <Icon className="h-4 w-4 shrink-0 text-white" />
                <span className="truncate">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
