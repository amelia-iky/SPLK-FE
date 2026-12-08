import { useEffect, useRef, useState } from 'react';
import { matchPath, useLocation, useNavigate } from 'react-router-dom';

import { ChevronDown, ChevronRight, UserRound } from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

import { menuAMAdmin } from './AM/menu';
import { menuKKNAdmin } from './KKN/menu';
import { menuMagangAdmin } from './magang/menu';

interface SidebarAdminProps {
  isOpen?: boolean;
  program?: 'magang' | 'kkn' | 'am';
  activeMenu?: string;
  onMenuChange?: (menu: string) => void;
}

export type MenuItem = {
  label: string;
  icon: LucideIcon;
  section?: string;
  children?: (string | MenuItem)[];
};

// ==========================================
// ROUTE MENU MAGANG (OPERATOR)
// ==========================================

const menuPathsMagang: Record<string, string | string[]> = {
  Dashboard: '/operator/magang/dashboard',
  Periode: ['/operator/magang/periode', '/operator/magang/periode/:id'],
  Tempat: '/operator/magang/tempat-magang',
  Pengumuman: '/operator/magang/pengumuman',
  'Surat perjalanan Dinas': '/operator/magang/spd',
  'Kelola Peserta': '/operator/magang/manajemen',
  Penilaian: '/operator/magang/penilaian',
  Dokumen: '/operator/magang/surat',
  'Jurnal Harian': '/operator/magang/jurnal-harian',
  'Log Book Bimbingan': '/operator/magang/logbook-bimbingan',
  Pengaturan: '/operator/magang/pengaturan',
  'Sinkron User Perpus': '/operator/magang/data-user',
  'Log Aktivitas': '/operator/magang/log-aktivitas',
};

// ==========================================
// ROUTE MENU KKN (OPERATOR)
// ==========================================

const menuPathsKKN: Record<string, string | string[]> = {
  Dashboard: '/operator/kkn/dashboard',
  Periode: [
    '/operator/kkn/periode',
    '/operator/kkn/periode/tambah',
    '/operator/kkn/periode/:id',
    '/operator/kkn/periode/:id/desa/:id',
    '/operator/kkn/periode/:id/desa/:id/pemetaan-prodi',
    '/operator/kkn/periode/:id/desa/:id/peserta',
    '/operator/kkn/periode/:id/desa/:id/blog',
    '/operator/kkn/periode/:id/desa/:id/dokumen-kelompok',
    '/operator/kkn/periode/:id/desa/:id/bukti-kunjungan',
    '/operator/kkn/periode/:id/desa/:id/nilai',
  ],
  'Surat Perjalanan Dinas': '/operator/kkn/spd',
  'Surat perjalanan Dinas': '/operator/kkn/spd',
  SPD: '/operator/kkn/spd',
  Pengumuman: '/operator/kkn/pengumuman',
  'Running Text': '/operator/kkn/running-text',
  Kabupaten: '/operator/kkn/lokasi-kkn/kabupaten',
  Kecamatan: '/operator/kkn/lokasi-kkn/kecamatan',
  DesaKelurahan: '/operator/kkn/lokasi-kkn/desa',
};

// ==========================================
// ROUTE MENU ASISTENSI MENGAJAR (OPERATOR)
// ==========================================

const menuPathsAM: Record<string, string> = {
  Dashboard: '/operator/am/dashboard',

  // MASTER SEKOLAH
  'Master Sekolah': '/operator/am/sekolah',
  Sekolah: '/operator/am/sekolah',

  // PENGATURAN
  'Pengumuman Asistensi Mengajar': '/operator/am/pengumuman-asistensi-mengajar',
  'Log Activity': '/operator/am/log-activity',

  // MASTER ASISTENSI MENGAJAR
  'Master Asistensi Mengajar': '/operator/am/master-asistensi',
  'Jenis Asistensi Mengajar': '/operator/am/Jenis-Asistensi-Mengajar',
  'Flag Jenis Asistensi Mengajar': '/operator/am/flag-jenis-asistensi-Mengajar',

  // MASTER DATA
  'Prasyarat Asistensi Mengajar': '/operator/am/Prasyarat-Asistensi-Mengajar',
  'Jenis Berkas Asistensi Mengajar':
    '/operator/am/Jenis-Berkas-Asistensi-Mengajar',
  'Surat Perjalanan Dinas': '/operator/am/Surat-Perjalanan-Dinas',
  'Periode Asistensi Mengajar': '/operator/am/periode-asistensi-mengajar',
  'Pemetaan Sekolah': '/operator/am/pemetaan-sekolah',

  'Pengaturan Indikator': '/operator/am/pengaturan-penilaian/indikator',
  'Instrumen Penilaian Asistensi Mengajar':
    '/operator/am/pengaturan-penilaian/instrumen',
};

// ==========================================
// SIDEBAR OPERATOR
// ==========================================

export default function SidebarAdmin({
  isOpen = true,
  program = 'magang',
  onMenuChange,
}: SidebarAdminProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const menuScrollRef = useRef<HTMLElement>(null);

  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);
  const [collapsedMenus, setCollapsedMenus] = useState<string[]>([]);

  // PILIH MENU BERDASARKAN PROGRAM
  const menuItems: MenuItem[] =
    program === 'kkn'
      ? (menuKKNAdmin as MenuItem[])
      : program === 'am'
        ? (menuAMAdmin as MenuItem[])
        : (menuMagangAdmin as MenuItem[]);

  // PILIH ROUTE BERDASARKAN PROGRAM
  const menuPaths: Record<string, string | string[]> =
    program === 'kkn'
      ? menuPathsKKN
      : program === 'am'
        ? menuPathsAM
        : menuPathsMagang;

  // RESET SCROLL SAAT PROGRAM BERUBAH
  useEffect(() => {
    if (menuScrollRef.current) {
      menuScrollRef.current.scrollTop = 0;
    }
  }, [program]);

  // CEK MENU AKTIF
  const isMenuActive = (label: string) => {
    const rawPath = menuPaths[label];
    if (!rawPath) return false;

    const currentPath = location.pathname.replace(/\/+$/, '') || '/';

    if (
      label === 'Master Sekolah' &&
      (currentPath === '/operator/am/master-sekolah' ||
        currentPath === '/operator/am/sekolah' ||
        currentPath === '/admin/am/master-sekolah' ||
        currentPath === '/admin/am/sekolah')
    ) {
      return true;
    }

    const targets = Array.isArray(rawPath) ? rawPath : [rawPath];

    return targets.some((target) => {
      const targetPath = target.replace(/\/+$/, '') || '/';

      if (matchPath({ path: targetPath, end: true }, currentPath)) {
        return true;
      }

      // Backward compatibility match (/admin/... vs /operator/...)
      const altTarget = targetPath.replace(/^\/operator\//, '/admin/');
      if (matchPath({ path: altTarget, end: true }, currentPath)) {
        return true;
      }

      const opCurrent = currentPath.replace(/^\/admin\//, '/operator/');
      if (matchPath({ path: targetPath, end: true }, opCurrent)) {
        return true;
      }

      return false;
    });
  };

  // CEK ANAK MENU AKTIF
  const hasActiveChild = (item: MenuItem): boolean => {
    if (!item.children) return false;

    return item.children.some((child) => {
      if (typeof child === 'string') {
        return isMenuActive(child);
      }

      return isMenuActive(child.label) || hasActiveChild(child);
    });
  };

  // TOGGLE MENU
  const toggleMenu = (item: MenuItem) => {
    const isActiveParent = hasActiveChild(item);

    if (isActiveParent) {
      setCollapsedMenus((current) =>
        current.includes(item.label)
          ? current.filter((label) => label !== item.label)
          : [...current, item.label],
      );
      return;
    }

    setExpandedMenus((current) =>
      current.includes(item.label)
        ? current.filter((label) => label !== item.label)
        : [...current, item.label],
    );
  };

  const isMenuExpanded = (item: MenuItem) => {
    if (hasActiveChild(item)) {
      return !collapsedMenus.includes(item.label);
    }

    return expandedMenus.includes(item.label);
  };

  // NAVIGASI
  const openMenu = (label: string) => {
    onMenuChange?.(label);

    const rawPath = menuPaths[label];
    const targetPath = Array.isArray(rawPath) ? rawPath[0] : rawPath;

    if (targetPath) {
      navigate(targetPath);
    }
  };

  // RENDER MENU
  const renderMenu = (items: MenuItem[], level = 0) =>
    items.map((item) => {
      const Icon = item.icon;
      const children = item.children;
      const hasChildren = Boolean(children?.length);
      const isExpanded = isMenuExpanded(item);

      const isActive =
        isMenuActive(item.label) || (hasChildren && hasActiveChild(item));

      return (
        <div key={`${program}-${item.label}-${level}`}>
          {/* MENU UTAMA DAN SUBMENU */}
          <button
            type="button"
            title={!isOpen ? item.label : undefined}
            onClick={() => {
              if (hasChildren) {
                if (isOpen) toggleMenu(item);
              } else {
                openMenu(item.label);
              }
            }}
            className={`group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-xs transition-colors ${
              !isOpen ? 'justify-center' : ''
            } ${
              isActive
                ? 'bg-[#7297C6] font-medium text-white shadow-sm'
                : 'font-normal text-white hover:bg-white/10'
            }`}
            style={
              level > 0 ? { paddingLeft: `${12 + level * 16}px` } : undefined
            }
          >
            <Icon className="h-4 w-4 shrink-0 text-white" />

            {isOpen && (
              <>
                <span className="min-w-0 flex-1 py-2 leading-normal">
                  {item.label}
                </span>

                {hasChildren &&
                  (isExpanded ? (
                    <ChevronDown className="h-4 w-4 shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0" />
                  ))}
              </>
            )}
          </button>

          {/* SUBMENU BERTINGKAT */}
          {hasChildren && isExpanded && isOpen && (
            <div className="mt-1 space-y-1">
              {children!.map((child) => {
                const childItem: MenuItem =
                  typeof child === 'string'
                    ? {
                        label: child,
                        icon: item.icon,
                      }
                    : child;

                return (
                  <div key={`${item.label}-${childItem.label}`}>
                    {renderMenu([childItem], level + 1)}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    });

  // PENGELOMPOKAN MENU
  const dashboardItems = menuItems.filter((item) => item.label === 'Dashboard');
  const otherItems = menuItems.filter((item) => item.label !== 'Dashboard');

  const groupedSections =
    program === 'am'
      ? ['MAIN', 'MASTER DATA', 'MASTER SEKOLAH', 'PENGATURAN']
      : ['MAIN', 'LOKASI'];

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

      {/* PROFIL OPERATOR */}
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
                {program === 'kkn'
                  ? 'Operator KKN'
                  : program === 'am'
                    ? 'Operator Asistensi Mengajar'
                    : 'Operator Magang'}
              </p>

              <p className="truncate text-[11px] text-blue-200">Operator</p>
            </div>
          )}
        </div>
      </div>

      {/* DAFTAR MENU */}
      <nav
        ref={menuScrollRef}
        className="sidebar-menu-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain px-3 pb-4 pt-2"
      >
        {program === 'magang' ? (
          <>
            <div className="space-y-1.5">{renderMenu(dashboardItems)}</div>

            <div className="mt-4 space-y-1.5">
              {isOpen && (
                <p className="px-1 pb-1 text-[10px] font-semibold uppercase tracking-widest text-white/40">
                  Manajemen Magang
                </p>
              )}

              {renderMenu(otherItems)}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            {groupedSections.map((section) => {
              const sectionItems = menuItems.filter(
                (item) => item.section === section,
              );

              if (sectionItems.length === 0) return null;

              return (
                <div key={section}>
                  {isOpen && (
                    <p className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-widest text-white/40">
                      {section}
                    </p>
                  )}

                  <div className="space-y-1.5">{renderMenu(sectionItems)}</div>
                </div>
              );
            })}
          </div>
        )}
      </nav>
    </aside>
  );
}
