import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import ProfileDropdown from './profildropdown';
import { useProfile } from '../../context/useprofile';

interface HeaderProps {
  onToggleSidebar?: () => void;
}

export default function Header({ onToggleSidebar }: HeaderProps) {
  const { profile } = useProfile();
  const location = useLocation();

  const userRole =
    localStorage.getItem('user-role') || sessionStorage.getItem('user-role');
  const isMahasiswa = userRole === 'mahasiswa';
  const isDosenKKN =
    userRole === 'dosen_kkn' ||
    location.pathname.startsWith('/kkn/dosen');
  const isGuruAM =
    userRole === 'guru_am' ||
    location.pathname.startsWith('/am/guru');
  const isDosenAM =
    userRole === 'dosen_am' ||
    location.pathname.startsWith('/am/dosen');
  const isAdmin =
    userRole === 'admin' || location.pathname.startsWith('/admin/master-data');
  const isOperator =
    !isMahasiswa &&
    !isDosenAM &&
    !isGuruAM &&
    !isDosenKKN &&
    (userRole === 'operator' ||
      location.pathname.startsWith('/operator') ||
      (!isAdmin &&
        (location.pathname.startsWith('/admin/am') ||
          location.pathname.startsWith('/admin/magang') ||
          location.pathname.startsWith('/admin/kkn'))));
  const isPICMagang =
    userRole === 'pic_magang' ||
    userRole === 'kejur' ||
    location.pathname.startsWith('/magang/pic');
  const isDosen =
    userRole === 'dosen' ||
    userRole === 'dosen_magang' ||
    location.pathname.startsWith('/magang/dosen') ||
    location.pathname.startsWith('/dosen');

  const dosenSaved =
    sessionStorage.getItem('dosen-magang-profile') ||
    sessionStorage.getItem('dosen-profile');
  let dosenDisplayName = 'Dr. I Gede Wirawan, S.Kom., M.T.';
  if (dosenSaved) {
    try {
      const parsed = JSON.parse(dosenSaved);
      if (parsed.fullName) dosenDisplayName = parsed.fullName;
    } catch {
      // Abaikan
    }
  } else {
    const userName = sessionStorage.getItem('user-name');
    if (userName) dosenDisplayName = userName;
  }

  const isAM =
    location.pathname.includes('/am') ||
    sessionStorage.getItem('operator-program') === 'am';
  const isKKN =
    location.pathname.includes('/kkn') ||
    sessionStorage.getItem('operator-program') === 'kkn';
  const isMagang =
    location.pathname.includes('/magang') ||
    sessionStorage.getItem('operator-program') === 'magang';

  const operatorName = isAM
    ? 'Operator AM'
    : isMagang
      ? 'Operator Magang'
      : isKKN
        ? 'Operator KKN'
        : 'Operator';

  const displayName = isDosenKKN
    ? `${dosenDisplayName} (Dosen Pembimbing KKN)`
    : isGuruAM
      ? 'Dra. Ni Ketut Sekarini, M.Pd. (Guru Pamong AM)'
      : isDosenAM
        ? `${dosenDisplayName} (Dosen Pembimbing AM)`
        : isAdmin
      ? 'Administrator (Master Data)'
      : isOperator
        ? operatorName
        : isPICMagang
          ? 'Dr. I Gede Made Karma (PIC Magang)'
          : isDosen
            ? `${dosenDisplayName} (Dosen)`
            : profile.fullName;

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="rounded-lg p-1.5 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none"
          title="Toggle Navigation"
          aria-label="Toggle Navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="rounded-full bg-[#E53E3E] px-4 py-1 text-xs font-semibold tracking-wide text-white shadow-sm">
          Tahun Ajaran : 2026, Semester : Ganjil
        </div>
      </div>

      <div className="flex items-center">
        <ProfileDropdown name={displayName} />
      </div>
    </header>
  );
}
