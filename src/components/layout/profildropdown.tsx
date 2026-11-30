import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, UserRound, LogOut, ClipboardList } from 'lucide-react';

interface ProfileDropdownProps {
  name?: string;
  subtitle?: string;
  onLogout?: () => void;
}

export default function ProfileDropdown({
  name = 'AMELIA RIZKY YUNIAR',
  subtitle,
  onLogout,
}: ProfileDropdownProps) {
  const [open, setOpen] = useState(false);

  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const userRole = sessionStorage.getItem('user-role');
  const isPIC =
    userRole === 'pic_magang' ||
    userRole === 'kejur' ||
    location.pathname.startsWith('/magang/pic');
  const isDosen =
    userRole === 'dosen' ||
    userRole === 'dosen_magang' ||
    location.pathname.startsWith('/magang/dosen') ||
    location.pathname.startsWith('/dosen');

  // Menutup dropdown ketika klik di luar komponen
  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Navigasi ke halaman profil sesuai role dan program
  const handleOpenProfile = () => {
    setOpen(false);

    const isMasterAdmin =
      sessionStorage.getItem('user-role') === 'admin' ||
      location.pathname.startsWith('/admin/master-data');
    const isDosenKKN =
      sessionStorage.getItem('user-role') === 'dosen_kkn' ||
      location.pathname.startsWith('/kkn/dosen');
    const isGuruAM =
      sessionStorage.getItem('user-role') === 'guru_am' ||
      location.pathname.startsWith('/am/guru');
    const isDosenAM =
      sessionStorage.getItem('user-role') === 'dosen_am' ||
      location.pathname.startsWith('/am/dosen');

    if (isDosenKKN) {
      navigate('/kkn/dosen/profile');
      return;
    }

    if (isGuruAM) {
      navigate('/am/guru/dashboard');
      return;
    }

    if (isDosenAM) {
      navigate('/am/dosen/profile');
      return;
    }
    const isOperator =
      sessionStorage.getItem('user-role') === 'operator' ||
      location.pathname.startsWith('/operator') ||
      (!isMasterAdmin &&
        (location.pathname.startsWith('/admin/am') ||
          location.pathname.startsWith('/admin/kkn') ||
          location.pathname.startsWith('/admin/magang')));

    if (isMasterAdmin) {
      navigate('/admin/master-data/mahasiswa');
      return;
    }

    if (isOperator) {
      if (location.pathname.includes('/am')) {
        navigate('/operator/am/profil');
        return;
      }

      if (location.pathname.includes('/kkn')) {
        navigate('/operator/kkn/profil');
        return;
      }

      navigate('/operator/magang/profil');
      return;
    }

    if (isPIC) {
      navigate('/magang/pic/profile');
      return;
    }

    if (isDosen) {
      navigate('/magang/dosen/profile');
      return;
    }

    // Navigasi profil untuk user
    if (location.pathname.startsWith('/kkn')) {
      sessionStorage.setItem('active-program', 'kkn');
    } else if (location.pathname.startsWith('/magang')) {
      sessionStorage.setItem('active-program', 'magang');
    }

    navigate('/profil');
  };

  // Logout
  const handleLogout = () => {
    setOpen(false);

    if (onLogout) {
      onLogout();
      return;
    }

    const isDosenRole =
      sessionStorage.getItem('user-role') === 'dosen' ||
      sessionStorage.getItem('user-role') === 'dosen_magang' ||
      sessionStorage.getItem('user-role') === 'dosen_am' ||
      sessionStorage.getItem('user-role') === 'dosen_kkn' ||
      sessionStorage.getItem('user-role') === 'guru_am' ||
      location.pathname.startsWith('/kkn/dosen') ||
      location.pathname.startsWith('/am/dosen') ||
      location.pathname.startsWith('/am/guru') ||
      location.pathname.startsWith('/magang/dosen') ||
      location.pathname.startsWith('/dosen');

    sessionStorage.removeItem('user-role');
    sessionStorage.removeItem('user-email');
    sessionStorage.removeItem('user-name');
    sessionStorage.removeItem('dosen-program');
    sessionStorage.removeItem('admin-program');
    sessionStorage.removeItem('operator-program');
    sessionStorage.removeItem('active-program');
    sessionStorage.removeItem('dosen-profile');
    sessionStorage.removeItem('dosen-magang-profile');

    if (isDosenRole) {
      navigate('/login');
      return;
    }

    navigate('/');
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 px-3 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <div className="flex flex-col items-end leading-tight">
          <span className="max-w-48 truncate">{name}</span>

          {subtitle && (
            <span className="text-xs font-normal text-slate-400">
              {subtitle}
            </span>
          )}
        </div>

        <ChevronDown
          size={16}
          className={`transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          {/* Profil */}
          <button
            type="button"
            role="menuitem"
            onClick={handleOpenProfile}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
          >
            <UserRound size={17} />
            Profil Saya
          </button>

          {/* Menu Logbook & Bimbingan Khusus PIC Magang */}
          {isPIC && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                navigate('/magang/pic/logbook-bimbingan');
              }}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
            >
              <ClipboardList size={17} />
              Logbook & Bimbingan
            </button>
          )}


          <div className="mx-3 border-t border-slate-100" />

          {/* Logout */}
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
