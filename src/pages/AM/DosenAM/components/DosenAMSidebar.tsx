import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  ChevronDown,
  ChevronRight,
  Eye,
  Briefcase,
  History,
  FileText,
  CalendarCheck,
  Archive,
  UserRound,
} from 'lucide-react';

interface DosenAMSidebarProps {
  isOpen?: boolean;
}

export default function DosenAMSidebar({ isOpen = true }: DosenAMSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const isCurrentActive = (path: string) => {
    const current = location.pathname.replace(/\/+$/, '') || '/';
    const target = path.replace(/\/+$/, '') || '/';
    return current === target;
  };

  // 1. DASHBOARD
  const isDashboardActive = isCurrentActive('/am/dosen/dashboard');

  // 2. AKTIVITAS BIMBINGAN
  const isOrientasiActive = isCurrentActive(
    '/am/dosen/aktivitas-orientasi-observasi'
  );
  const isImplementasiActive = isCurrentActive(
    '/am/dosen/aktivitas-pengembangan-implementasi'
  );
  const isAnyAktivitasActive = isOrientasiActive || isImplementasiActive;

  // 3. RIWAYAT BIMBINGAN (SEJAJAR DENGAN MENU INDUK)
  const isRiwayatBimbinganActive = isCurrentActive(
    '/am/dosen/riwayat-bimbingan'
  );

  // 4. SURAT PERJALANAN DINAS
  const isBookingSPDActive = isCurrentActive('/am/dosen/spd/booking');
  const isRiwayatSPDActive = isCurrentActive('/am/dosen/spd/riwayat');
  const isAnySPDActive = isBookingSPDActive || isRiwayatSPDActive;

  // EXPAND / COLLAPSE STATES
  const [isAktivitasExpanded, setIsAktivitasExpanded] = useState<boolean>(true);
  const [isSPDExpanded, setIsSPDExpanded] = useState<boolean>(false);

  // Auto-expand jika child aktif
  useEffect(() => {
    if (isAnyAktivitasActive) {
      setIsAktivitasExpanded(true);
    }
  }, [isAnyAktivitasActive]);

  useEffect(() => {
    if (isAnySPDActive) {
      setIsSPDExpanded(true);
    }
  }, [isAnySPDActive]);

  const dosenName =
    sessionStorage.getItem('user-name') || 'Dr. I Gede Wirawan, S.Kom., M.T.';

  return (
    <aside
      className={`sticky top-0 flex h-screen min-h-0 shrink-0 flex-col overflow-hidden bg-[#093060] text-white transition-[width] duration-300 ${
        isOpen ? 'w-[245px]' : 'w-[76px]'
      }`}
    >
      {/* LOGO BRAND - IDENTITAS GLOBAL SISTEM */}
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
          />
        </div>

        {isOpen && (
          <div className="min-w-0 leading-tight">
            <h1 className="truncate text-xs font-bold tracking-wide text-white">
              Sistem Pembelajaran
            </h1>
            <p className="truncate text-xs text-blue-100">
              Luar Kampus
            </p>
          </div>
        )}
      </div>

      {/* PROFIL DOSEN PEMBIMBING */}
      <div className="relative isolate shrink-0 overflow-hidden px-4 py-4">
        <img
          src="/sidebar.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover"
        />

        <div className="pointer-events-none absolute inset-0 -z-10 bg-[#093060]/20" />

        <div
          className={`relative flex items-center gap-3 ${
            !isOpen ? 'justify-center' : ''
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-sm">
            <UserRound className="h-7 w-7 text-[#093060]" />
          </div>

          {isOpen && (
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">
                {dosenName}
              </p>
              <p className="truncate text-[11px] text-blue-200">
                Dosen Pembimbing • AM
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MENU NAVIGASI SIDEBAR DOSEN AM */}
      <nav className="sidebar-menu-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 pb-4 pt-3">
        <div className="space-y-1.5">
          {/* KATEGORI 1: MENU UTAMA */}
          {isOpen && (
            <p className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-widest text-white/40">
              MENU UTAMA
            </p>
          )}

          {/* 1. DASHBOARD */}
          <button
            type="button"
            title={!isOpen ? 'Dashboard' : undefined}
            onClick={() => navigate('/am/dosen/dashboard')}
            className={`group flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isDashboardActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-[1.5]">
                Dashboard
              </span>
            )}
          </button>

          {/* KATEGORI 2: AKTIVITAS */}
          {isOpen && (
            <p className="px-1 pt-4 pb-2 text-[10px] font-semibold uppercase tracking-widest text-white/40">
              AKTIVITAS
            </p>
          )}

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
              className={`group flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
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
                  <span className="min-w-0 flex-1 py-2 leading-[1.5]">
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
            {(isAktivitasExpanded || !isOpen) && (
              <div className="mt-1 space-y-1">
                {/* 2.1 AKTIVITAS ORIENTASI DAN OBSERVASI */}
                <button
                  type="button"
                  title={
                    !isOpen ? 'Aktivitas Orientasi dan Observasi' : undefined
                  }
                  onClick={() =>
                    navigate('/am/dosen/aktivitas-orientasi-observasi')
                  }
                  className={`group flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-xs transition-colors ${
                    !isOpen ? 'justify-center' : ''
                  } ${
                    isOrientasiActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                  style={isOpen ? { paddingLeft: '28px' } : undefined}
                >
                  <Eye className="h-3.5 w-3.5 shrink-0 text-white/80" />
                  {isOpen && (
                    <span className="min-w-0 flex-1 truncate">
                      Aktivitas Orientasi dan Observasi
                    </span>
                  )}
                </button>

                {/* 2.2 AKTIVITAS PENGEMBANGAN DAN IMPLEMENTASI */}
                <button
                  type="button"
                  title={
                    !isOpen
                      ? 'Aktivitas Pengembangan dan Implementasi'
                      : undefined
                  }
                  onClick={() =>
                    navigate('/am/dosen/aktivitas-pengembangan-implementasi')
                  }
                  className={`group flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-xs transition-colors ${
                    !isOpen ? 'justify-center' : ''
                  } ${
                    isImplementasiActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                  style={isOpen ? { paddingLeft: '28px' } : undefined}
                >
                  <Briefcase className="h-3.5 w-3.5 shrink-0 text-white/80" />
                  {isOpen && (
                    <span className="min-w-0 flex-1 truncate">
                      Aktivitas Pengembangan dan Implementasi
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* 3. RIWAYAT BIMBINGAN (HALAMAN SENDIRI, SEJAJAR DENGAN MENU INDUK) */}
          <button
            type="button"
            title={!isOpen ? 'Riwayat Bimbingan' : undefined}
            onClick={() => navigate('/am/dosen/riwayat-bimbingan')}
            className={`group flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isRiwayatBimbinganActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <History className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-[1.5]">
                Riwayat Bimbingan
              </span>
            )}
          </button>

          {/* 4. SURAT PERJALANAN DINAS (MENU INDUK DENGAN 2 SUBMENU) */}
          <div>
            <button
              type="button"
              title={!isOpen ? 'Surat Perjalanan Dinas' : undefined}
              onClick={() => {
                if (isOpen) {
                  setIsSPDExpanded((prev) => !prev);
                }
              }}
              className={`group flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
                !isOpen ? 'justify-center' : ''
              } ${
                isAnySPDActive
                  ? 'bg-white/10 font-medium text-white shadow-xs'
                  : 'font-normal text-white hover:bg-white/10'
              }`}
            >
              <FileText className="h-4 w-4 shrink-0 text-white" />
              {isOpen && (
                <>
                  <span className="min-w-0 flex-1 py-2 leading-[1.5]">
                    Surat Perjalanan Dinas
                  </span>
                  {isSPDExpanded ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-white/70" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-white/70" />
                  )}
                </>
              )}
            </button>

            {/* ANAK MENU SURAT PERJALANAN DINAS */}
            {(isSPDExpanded || !isOpen) && (
              <div className="mt-1 space-y-1">
                {/* 4.1 BOOKING SURAT PERJALANAN DINAS */}
                <button
                  type="button"
                  title={
                    !isOpen ? 'Booking Surat Perjalanan Dinas' : undefined
                  }
                  onClick={() => navigate('/am/dosen/spd/booking')}
                  className={`group flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-xs transition-colors ${
                    !isOpen ? 'justify-center' : ''
                  } ${
                    isBookingSPDActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                  style={isOpen ? { paddingLeft: '28px' } : undefined}
                >
                  <CalendarCheck className="h-3.5 w-3.5 shrink-0 text-white/80" />
                  {isOpen && (
                    <span className="min-w-0 flex-1 truncate">
                      Booking Surat Perjalanan Dinas
                    </span>
                  )}
                </button>

                {/* 4.2 RIWAYAT SURAT PERJALANAN DINAS */}
                <button
                  type="button"
                  title={
                    !isOpen ? 'Riwayat Surat Perjalanan Dinas' : undefined
                  }
                  onClick={() => navigate('/am/dosen/spd/riwayat')}
                  className={`group flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-xs transition-colors ${
                    !isOpen ? 'justify-center' : ''
                  } ${
                    isRiwayatSPDActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                  style={isOpen ? { paddingLeft: '28px' } : undefined}
                >
                  <Archive className="h-3.5 w-3.5 shrink-0 text-white/80" />
                  {isOpen && (
                    <span className="min-w-0 flex-1 truncate">
                      Riwayat Surat Perjalanan Dinas
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </aside>
  );
}
