import {
  GraduationCap as AcademicIcon,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  Home,
  Landmark,
  Layers,
  School,
  UserCheck,
  UserCog,
  UserRound,
  UsersRound,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

interface AdminMasterSidebarProps {
  isOpen?: boolean;
}

export default function AdminMasterSidebar({
  isOpen = true,
}: AdminMasterSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const isCurrentActive = (path: string) => {
    const current = location.pathname.replace(/\/+$/, '') || '/';
    const target = path.replace(/\/+$/, '') || '/';
    return current === target;
  };

  // 0. DASHBOARD
  const isDashboardActive = isCurrentActive('/admin/master-data/dashboard');

  // 1. DATA OPERATOR
  const isOperatorActive =
    isCurrentActive('/admin/master-data/operator') ||
    isCurrentActive('/admin/master-data/data-operator') ||
    isCurrentActive('/admin/data-operator') ||
    isCurrentActive('/admin/operator');

  // 2. MAHASISWA
  const isMahasiswaActive = isCurrentActive('/admin/master-data/mahasiswa');

  // 3. DOSEN
  const isDosenActive = isCurrentActive('/admin/master-data/dosen');

  // 4. PENDAMPING & ANAK
  const isMentorActive =
    isCurrentActive('/admin/master-data/pendamping/mentor') ||
    isCurrentActive('/admin/master-data/mentor');

  const isKepalaDesaActive =
    isCurrentActive('/admin/master-data/pendamping/kepala-desa') ||
    isCurrentActive('/admin/master-data/kepala-desa');

  const isGuruActive =
    isCurrentActive('/admin/master-data/pendamping/guru') ||
    isCurrentActive('/admin/master-data/guru');

  const isAnyPendampingActive =
    isMentorActive || isKepalaDesaActive || isGuruActive;

  // 5. DATA AKADEMIK & ANAK
  const isFakultasActive =
    isCurrentActive('/admin/master-data/fakultas') ||
    isCurrentActive('/admin/master-data/akademik/fakultas');

  const isJurusanActive =
    isCurrentActive('/admin/master-data/jurusan') ||
    isCurrentActive('/admin/master-data/akademik/jurusan');

  const isProdiActive =
    isCurrentActive('/admin/master-data/prodi') ||
    isCurrentActive('/admin/master-data/akademik/prodi');

  const isAnyAkademikActive =
    isFakultasActive || isJurusanActive || isProdiActive;

  // STATE EXPAND/COLLAPSE
  const [isPendampingExpanded, setIsPendampingExpanded] =
    useState<boolean>(true);
  const [isAkademikExpanded, setIsAkademikExpanded] = useState<boolean>(
    Boolean(isAnyAkademikActive),
  );

  // AUTO EXPAND JIKA ROUTE ANAK AKTIF
  useEffect(() => {
    if (!isAnyPendampingActive) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (active) setIsPendampingExpanded(true);
    });
    return () => {
      active = false;
    };
  }, [isAnyPendampingActive]);

  useEffect(() => {
    if (!isAnyAkademikActive) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (active) setIsAkademikExpanded(true);
    });
    return () => {
      active = false;
    };
  }, [isAnyAkademikActive]);

  return (
    <aside
      className={`sticky top-0 flex h-screen min-h-0 shrink-0 flex-col overflow-hidden bg-[#093060] text-white transition-[width] duration-300 ${
        isOpen ? 'w-61.25' : 'w-19'
      }`}
    >
      {/* LOGO */}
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

      {/* PROFIL ADMIN */}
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
                Administrator
              </p>
              <p className="truncate text-[11px] text-blue-200">Master Data</p>
            </div>
          )}
        </div>
      </div>

      {/* MENU NAVIGASI: SATU MENU INDUK BESAR MASTER DATA */}
      <nav className="sidebar-menu-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 pb-4 pt-3">
        <div className="space-y-1.5">
          {isOpen && (
            <p className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-widest text-white/40">
              MASTER DATA
            </p>
          )}

          {/* 0. DASHBOARD */}
          <button
            type="button"
            title={!isOpen ? 'Dashboard' : undefined}
            onClick={() => navigate('/admin/master-data/dashboard')}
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

          {/* 1. DATA OPERATOR */}
          <button
            type="button"
            title={!isOpen ? 'Data Operator' : undefined}
            onClick={() => navigate('/admin/master-data/operator')}
            className={`group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isOperatorActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <UserCog className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-normal">
                Data Operator
              </span>
            )}
          </button>

          {/* 2. MAHASISWA */}
          <button
            type="button"
            title={!isOpen ? 'Mahasiswa' : undefined}
            onClick={() => navigate('/admin/master-data/mahasiswa')}
            className={`group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isMahasiswaActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <GraduationCap className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-normal">
                Mahasiswa
              </span>
            )}
          </button>

          {/* 3. DOSEN */}
          <button
            type="button"
            title={!isOpen ? 'Dosen' : undefined}
            onClick={() => navigate('/admin/master-data/dosen')}
            className={`group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isDosenActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <UsersRound className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-normal">Dosen</span>
            )}
          </button>

          {/* 4. PENDAMPING (EXPAND/COLLAPSE DENGAN 3 ANAK: MENTOR, KEPALA DESA, GURU) */}
          <div>
            <button
              type="button"
              title={!isOpen ? 'Pendamping' : undefined}
              onClick={() => {
                if (isOpen) {
                  setIsPendampingExpanded((prev) => !prev);
                }
              }}
              className={`group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
                !isOpen ? 'justify-center' : ''
              } ${
                isAnyPendampingActive
                  ? 'bg-white/10 font-medium text-white shadow-xs'
                  : 'font-normal text-white hover:bg-white/10'
              }`}
            >
              <ClipboardList className="h-4 w-4 shrink-0 text-white" />
              {isOpen && (
                <>
                  <span className="min-w-0 flex-1 py-2 leading-normal">
                    Pendamping
                  </span>
                  {isPendampingExpanded ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-white/70" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-white/70" />
                  )}
                </>
              )}
            </button>

            {/* ANAK MENU PENDAMPING */}
            {(isPendampingExpanded || !isOpen) && (
              <div className="mt-1 space-y-1">
                {/* 4.1 MENTOR */}
                <button
                  type="button"
                  title={!isOpen ? 'Mentor' : undefined}
                  onClick={() =>
                    navigate('/admin/master-data/pendamping/mentor')
                  }
                  className={`group flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-xs transition-colors ${
                    !isOpen ? 'justify-center' : ''
                  } ${
                    isMentorActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                  style={isOpen ? { paddingLeft: '28px' } : undefined}
                >
                  <UserCheck className="h-3.5 w-3.5 shrink-0 text-white/80" />
                  {isOpen && (
                    <span className="min-w-0 flex-1 truncate">Mentor</span>
                  )}
                </button>

                {/* 4.2 KEPALA DESA */}
                <button
                  type="button"
                  title={!isOpen ? 'Kepala Desa' : undefined}
                  onClick={() =>
                    navigate('/admin/master-data/pendamping/kepala-desa')
                  }
                  className={`group flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-xs transition-colors ${
                    !isOpen ? 'justify-center' : ''
                  } ${
                    isKepalaDesaActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                  style={isOpen ? { paddingLeft: '28px' } : undefined}
                >
                  <Landmark className="h-3.5 w-3.5 shrink-0 text-white/80" />
                  {isOpen && (
                    <span className="min-w-0 flex-1 truncate">Kepala Desa</span>
                  )}
                </button>

                {/* 4.3 GURU */}
                <button
                  type="button"
                  title={!isOpen ? 'Guru' : undefined}
                  onClick={() => navigate('/admin/master-data/pendamping/guru')}
                  className={`group flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-xs transition-colors ${
                    !isOpen ? 'justify-center' : ''
                  } ${
                    isGuruActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                  style={isOpen ? { paddingLeft: '28px' } : undefined}
                >
                  <School className="h-3.5 w-3.5 shrink-0 text-white/80" />
                  {isOpen && (
                    <span className="min-w-0 flex-1 truncate">Guru</span>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* 5. DATA AKADEMIK (EXPAND/COLLAPSE DENGAN 3 ANAK: FAKULTAS, JURUSAN, PRODI) */}
          <div>
            <button
              type="button"
              title={!isOpen ? 'Data Akademik' : undefined}
              onClick={() => {
                if (isOpen) {
                  setIsAkademikExpanded((prev) => !prev);
                }
              }}
              className={`group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
                !isOpen ? 'justify-center' : ''
              } ${
                isAnyAkademikActive
                  ? 'bg-white/10 font-medium text-white shadow-xs'
                  : 'font-normal text-white hover:bg-white/10'
              }`}
            >
              <AcademicIcon className="h-4 w-4 shrink-0 text-white" />
              {isOpen && (
                <>
                  <span className="min-w-0 flex-1 py-2 leading-normal">
                    Data Akademik
                  </span>
                  {isAkademikExpanded ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-white/70" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-white/70" />
                  )}
                </>
              )}
            </button>

            {/* ANAK MENU DATA AKADEMIK */}
            {(isAkademikExpanded || !isOpen) && (
              <div className="mt-1 space-y-1">
                {/* 5.1 FAKULTAS */}
                <button
                  type="button"
                  title={!isOpen ? 'Fakultas' : undefined}
                  onClick={() => navigate('/admin/master-data/fakultas')}
                  className={`group flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-xs transition-colors ${
                    !isOpen ? 'justify-center' : ''
                  } ${
                    isFakultasActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                  style={isOpen ? { paddingLeft: '28px' } : undefined}
                >
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-white/80" />
                  {isOpen && (
                    <span className="min-w-0 flex-1 truncate">Fakultas</span>
                  )}
                </button>

                {/* 5.2 JURUSAN */}
                <button
                  type="button"
                  title={!isOpen ? 'Jurusan' : undefined}
                  onClick={() => navigate('/admin/master-data/jurusan')}
                  className={`group flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-xs transition-colors ${
                    !isOpen ? 'justify-center' : ''
                  } ${
                    isJurusanActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                  style={isOpen ? { paddingLeft: '28px' } : undefined}
                >
                  <Layers className="h-3.5 w-3.5 shrink-0 text-white/80" />
                  {isOpen && (
                    <span className="min-w-0 flex-1 truncate">Jurusan</span>
                  )}
                </button>

                {/* 5.3 PRODI */}
                <button
                  type="button"
                  title={!isOpen ? 'Prodi' : undefined}
                  onClick={() => navigate('/admin/master-data/prodi')}
                  className={`group flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-xs transition-colors ${
                    !isOpen ? 'justify-center' : ''
                  } ${
                    isProdiActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                  style={isOpen ? { paddingLeft: '28px' } : undefined}
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0 text-white/80" />
                  {isOpen && (
                    <span className="min-w-0 flex-1 truncate">Prodi</span>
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
