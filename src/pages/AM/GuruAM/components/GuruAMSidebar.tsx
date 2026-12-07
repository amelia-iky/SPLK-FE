import {
  Award,
  Briefcase,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Eye,
  History,
  Home,
  UserRound,
  Video,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

interface GuruAMSidebarProps {
  isOpen?: boolean;
}

export default function GuruAMSidebar({ isOpen = true }: GuruAMSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const isCurrentActive = (path: string) => {
    const current = location.pathname.replace(/\/+$/, '') || '/';
    const target = path.replace(/\/+$/, '') || '/';
    return current === target;
  };

  // 1. DASHBOARD
  const isDashboardActive = isCurrentActive('/am/guru/dashboard');

  // 2. AKTIVITAS BIMBINGAN (SUBMENUS)
  const isOrientasiActive = isCurrentActive(
    '/am/guru/aktivitas-orientasi-observasi',
  );
  const isImplementasiActive = isCurrentActive(
    '/am/guru/aktivitas-pengembangan-implementasi',
  );
  const isAktivitasBimbinganActive = isCurrentActive(
    '/am/guru/aktivitas-bimbingan',
  );
  const isAnyAktivitasActive =
    isOrientasiActive || isImplementasiActive || isAktivitasBimbinganActive;

  // 3. RIWAYAT BIMBINGAN (SEJAJAR DENGAN MENU INDUK)
  const isRiwayatBimbinganActive = isCurrentActive(
    '/am/guru/riwayat-bimbingan',
  );

  // 4. LINK VICON
  const isLinkViconActive = isCurrentActive('/am/guru/link-vicon');

  // 5. UNDUH PIAGAM
  const isUnduhPiagamActive =
    isCurrentActive('/am/guru/unduh-piagam') ||
    isCurrentActive('/am/guru/Unduh-Piagam');

  // EXPAND / COLLAPSE STATE UNTUK AKTIVITAS BIMBINGAN
  const [isAktivitasExpanded, setIsAktivitasExpanded] = useState<boolean>(true);

  // Auto-expand jika salah satu child aktif
  useEffect(() => {
    if (!isAnyAktivitasActive) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (active) setIsAktivitasExpanded(true);
    });
    return () => {
      active = false;
    };
  }, [isAnyAktivitasActive]);

  const guruName =
    sessionStorage.getItem('user-name') || 'Dra. Ni Ketut Sekarini, M.Pd.';

  return (
    <aside
      className={`sticky top-0 flex h-screen min-h-0 shrink-0 flex-col overflow-hidden bg-[#093060] text-white transition-[width] duration-300 ${
        isOpen ? 'w-65' : 'w-19'
      }`}
    >
      {/* HEADER LOGO UNDIKSHA */}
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
          />
        </div>

        {isOpen && (
          <div className="min-w-0 leading-tight">
            <h1 className="truncate text-xs font-bold tracking-wide text-white">
              Sistem Pembelajaran
            </h1>
            <p className="truncate text-xs text-blue-100">Luar Kampus</p>
          </div>
        )}
      </div>

      {/* PROFIL GURU PAMONG */}
      <div className="relative isolate shrink-0 overflow-hidden px-4 py-4">
        <img
          src="/sidebar.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover"
        />

        <div className="pointer-events-none absolute inset-0 -z-10 bg-[#093060]/20" />

        <div
          className={`relative flex items-center gap-3 ${!isOpen ? 'justify-center' : ''}`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-sm">
            <UserRound className="h-7 w-7 text-[#093060]" />
          </div>

          {isOpen && (
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">
                {guruName}
              </p>
              <p className="truncate text-[11px] text-blue-200">
                Guru Pamong • AM
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MENU NAVIGASI SIDEBAR GURU AM */}
      <nav className="sidebar-menu-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 pb-4 pt-3">
        <div className="space-y-1.5">
          {/* MENU UTAMA */}
          {isOpen && (
            <p className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-widest text-white/40">
              MENU UTAMA
            </p>
          )}

          {/* 1. DASHBOARD */}
          <button
            type="button"
            title={!isOpen ? 'Dashboard' : undefined}
            onClick={() => navigate('/am/guru/dashboard')}
            className={`group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isDashboardActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <Home className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-normal">
                Dashboard
              </span>
            )}
          </button>

          {/* 2. AKTIVITAS BIMBINGAN (MENU INDUK DENGAN 2 SUBMENU) */}
          <div>
            <button
              type="button"
              title={!isOpen ? 'Aktivitas Bimbingan' : undefined}
              onClick={() => {
                if (isOpen) {
                  setIsAktivitasExpanded((prev) => !prev);
                }
              }}
              className={`group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
                !isOpen ? 'justify-center' : ''
              } ${
                isAnyAktivitasActive
                  ? 'bg-white/10 font-medium text-white shadow-xs'
                  : 'font-normal text-white hover:bg-white/10'
              }`}
            >
              <ClipboardList className="h-4 w-4 shrink-0 text-white" />
              {isOpen && (
                <>
                  <span className="min-w-0 flex-1 py-2 leading-normal">
                    Aktivitas Bimbingan
                  </span>
                  {isAktivitasExpanded ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-white/70" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-white/70" />
                  )}
                </>
              )}
            </button>

            {/* ANAK MENU AKTIVITAS BIMBINGAN */}
            {isOpen && isAktivitasExpanded && (
              <div className="mt-1 space-y-1 pl-2">
                {/* 2.1 AKTIVITAS ORIENTASI DAN OBSERVASI */}
                <button
                  type="button"
                  title="Aktivitas Orientasi dan Observasi"
                  onClick={() =>
                    navigate('/am/guru/aktivitas-orientasi-observasi')
                  }
                  className={`group flex min-h-9.5 w-full cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-[11px] leading-[1.35] transition-colors ${
                    isOrientasiActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Eye className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/80" />
                  <span className="min-w-0 flex-1 whitespace-normal wrap-break-word">
                    Aktivitas Orientasi dan Observasi
                  </span>
                </button>

                {/* 2.2 AKTIVITAS PENGEMBANGAN DAN IMPLEMENTASI */}
                <button
                  type="button"
                  title="Aktivitas Pengembangan dan Implementasi"
                  onClick={() =>
                    navigate('/am/guru/aktivitas-pengembangan-implementasi')
                  }
                  className={`group flex min-h-9.5 w-full cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-[11px] leading-[1.35] transition-colors ${
                    isImplementasiActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Briefcase className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/80" />
                  <span className="min-w-0 flex-1 whitespace-normal wrap-break-word">
                    Aktivitas Pengembangan dan Implementasi
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* 3. RIWAYAT BIMBINGAN (SEJAJAR DENGAN MENU INDUK) */}
          <button
            type="button"
            title={!isOpen ? 'Riwayat Bimbingan' : undefined}
            onClick={() => navigate('/am/guru/riwayat-bimbingan')}
            className={`group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isRiwayatBimbinganActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <History className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-normal">
                Riwayat Bimbingan
              </span>
            )}
          </button>

          {/* 4. LINK VICON */}
          <button
            type="button"
            title={!isOpen ? 'Link Vicon' : undefined}
            onClick={() => navigate('/am/guru/link-vicon')}
            className={`group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isLinkViconActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <Video className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-normal">
                Link Vicon
              </span>
            )}
          </button>

          {/* 5. UNDUH PIAGAM */}
          <button
            type="button"
            title={!isOpen ? 'Unduh Piagam' : undefined}
            onClick={() => navigate('/am/guru/unduh-piagam')}
            className={`group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isUnduhPiagamActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <Award className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-normal">
                Unduh Piagam
              </span>
            )}
          </button>
        </div>
      </nav>
    </aside>
  );
}
