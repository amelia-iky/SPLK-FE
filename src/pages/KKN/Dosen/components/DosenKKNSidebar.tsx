import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  MapPin,
  Users,
  Camera,
  BookOpen,
  FileText,
  ClipboardCheck,
  Award,
  GraduationCap,
  ChevronDown,
  ChevronRight,
  UserRound,
} from 'lucide-react';

interface DosenKKNSidebarProps {
  isOpen?: boolean;
}

export default function DosenKKNSidebar({
  isOpen = true,
}: DosenKKNSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const isCurrentActive = (path: string) => {
    const current = location.pathname.replace(/\/+$/, '') || '/';
    const target = path.replace(/\/+$/, '') || '/';
    return current === target;
  };

  // Nav Active States
  const isDashboardActive = isCurrentActive('/kkn/dosen/dashboard');
  const isPenempatanActive = isCurrentActive('/kkn/dosen/penempatan');
  const isDaftarMahasiswaActive = isCurrentActive(
    '/kkn/dosen/daftar-mahasiswa',
  );
  const isBuktiKunjunganActive = isCurrentActive('/kkn/dosen/bukti-kunjungan');
  const isBlogKelompokActive = isCurrentActive('/kkn/dosen/blog-kelompok');
  const isSPDActive = isCurrentActive('/kkn/dosen/spd');

  // Submenus Penilaian
  const isBimbinganActive = isCurrentActive('/kkn/dosen/penilaian/bimbingan');
  const isUjianActive = isCurrentActive('/kkn/dosen/penilaian/ujian');
  const isAnyPenilaianActive = isBimbinganActive || isUjianActive;

  // Expand / collapse for Penilaian
  const [isPenilaianExpanded, setIsPenilaianExpanded] = useState<boolean>(true);
  const [prevPenilaianActive, setPrevPenilaianActive] =
    useState<boolean>(isAnyPenilaianActive);

  if (isAnyPenilaianActive !== prevPenilaianActive) {
    setPrevPenilaianActive(isAnyPenilaianActive);
    if (isAnyPenilaianActive) {
      setIsPenilaianExpanded(true);
    }
  }

  const dosenName =
    sessionStorage.getItem('user-name') || 'Dr. I Gede Wirawan, S.Kom., M.T.';

  return (
    <aside
      className={`sticky top-0 flex h-screen min-h-0 shrink-0 flex-col overflow-hidden bg-[#093060] text-white transition-[width] duration-300 ${
        isOpen ? 'w-[260px]' : 'w-[76px]'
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
            <p className="truncate text-xs text-blue-100">Luar Kampus</p>
          </div>
        )}
      </div>

      {/* PROFIL DOSEN PEMBIMBING KKN */}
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
                Dosen Pembimbing • KKN
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MENU NAVIGASI SIDEBAR DOSEN KKN */}
      <nav className="sidebar-menu-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 pb-4 pt-3">
        <div className="space-y-1.5">
          {/* KATEGORI: MENU UTAMA */}
          {isOpen && (
            <p className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-widest text-white/40">
              MENU UTAMA
            </p>
          )}

          {/* 1. DASHBOARD */}
          <button
            type="button"
            title={!isOpen ? 'Dashboard' : undefined}
            onClick={() => navigate('/kkn/dosen/dashboard')}
            className={`group flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isDashboardActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <Home className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-[1.5]">
                Dashboard
              </span>
            )}
          </button>

          {/* 2. PENEMPATAN */}
          <button
            type="button"
            title={!isOpen ? 'Penempatan' : undefined}
            onClick={() => navigate('/kkn/dosen/penempatan')}
            className={`group flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isPenempatanActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <MapPin className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-[1.5]">
                Penempatan
              </span>
            )}
          </button>

          {/* 3. DAFTAR MAHASISWA */}
          <button
            type="button"
            title={!isOpen ? 'Daftar Mahasiswa' : undefined}
            onClick={() => navigate('/kkn/dosen/daftar-mahasiswa')}
            className={`group flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isDaftarMahasiswaActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <Users className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-[1.5]">
                Daftar Mahasiswa
              </span>
            )}
          </button>

          {/* 4. BUKTI KUNJUNGAN */}
          <button
            type="button"
            title={!isOpen ? 'Bukti Kunjungan' : undefined}
            onClick={() => navigate('/kkn/dosen/bukti-kunjungan')}
            className={`group flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isBuktiKunjunganActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <Camera className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-[1.5]">
                Bukti Kunjungan
              </span>
            )}
          </button>

          {/* 5. BLOG KELOMPOK */}
          <button
            type="button"
            title={!isOpen ? 'Blog Kelompok' : undefined}
            onClick={() => navigate('/kkn/dosen/blog-kelompok')}
            className={`group flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isBlogKelompokActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-[1.5]">
                Blog Kelompok
              </span>
            )}
          </button>

          {/* 6. SURAT PERJALANAN DINAS */}
          <button
            type="button"
            title={!isOpen ? 'Surat Perjalanan Dinas' : undefined}
            onClick={() => navigate('/kkn/dosen/spd')}
            className={`group flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isSPDActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
          >
            <FileText className="h-4 w-4 shrink-0 text-white" />
            {isOpen && (
              <span className="min-w-0 flex-1 py-2 leading-[1.5]">
                Surat Perjalanan Dinas
              </span>
            )}
          </button>

          {/* 7. PENILAIAN (MENU INDUK DENGAN 2 SUBMENU) */}
          <div>
            <button
              type="button"
              title={!isOpen ? 'Penilaian' : undefined}
              onClick={() => {
                if (isOpen) {
                  setIsPenilaianExpanded((prev) => !prev);
                }
              }}
              className={`group flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
                !isOpen ? 'justify-center' : ''
              } ${
                isAnyPenilaianActive
                  ? 'bg-white/10 font-medium text-white shadow-xs'
                  : 'font-normal text-white hover:bg-white/10'
              }`}
            >
              <ClipboardCheck className="h-4 w-4 shrink-0 text-white" />
              {isOpen && (
                <>
                  <span className="min-w-0 flex-1 py-2 leading-[1.5]">
                    Penilaian
                  </span>
                  {isPenilaianExpanded ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-white/70" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-white/70" />
                  )}
                </>
              )}
            </button>

            {/* SUBMENU PENILAIAN HANYA MUNCUL JIKA EXPANDED */}
            {isOpen && isPenilaianExpanded && (
              <div className="mt-1 space-y-1 pl-2">
                {/* 7.1 PENILAIAN KELOMPOK BIMBINGAN */}
                <button
                  type="button"
                  title="Penilaian Kelompok Bimbingan"
                  onClick={() => navigate('/kkn/dosen/penilaian/bimbingan')}
                  className={`group flex min-h-[38px] w-full cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-[11px] leading-[1.35] transition-colors ${
                    isBimbinganActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/80" />
                  <span className="min-w-0 flex-1 whitespace-normal break-words">
                    Penilaian Kelompok Bimbingan
                  </span>
                </button>

                {/* 7.2 PENILAIAN KELOMPOK UJIAN */}
                <button
                  type="button"
                  title="Penilaian Kelompok Ujian"
                  onClick={() => navigate('/kkn/dosen/penilaian/ujian')}
                  className={`group flex min-h-[38px] w-full cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-[11px] leading-[1.35] transition-colors ${
                    isUjianActive
                      ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                      : 'font-normal text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/80" />
                  <span className="min-w-0 flex-1 whitespace-normal break-words">
                    Penilaian Kelompok Ujian
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </aside>
  );
}
