import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useOutletContext,
} from 'react-router-dom';
import './App.css';

import SidebarAdmin from './components/layout/admin/sidebaradmin';
import Header from './components/layout/header';
import Sidebar from './components/layout/sidebar';
import { ProfileProvider } from './context/ProfileContext';
import HybridDataBanner from './components/common/HybridDataBanner';
import { setDummyFallbackStatus, tokenStorage } from './services/api';

import Login from './pages/Login/Login';

// ======================================================
// ADMIN MASTER DATA (ROLE ADMIN TERSENDIRI)
// ======================================================

import AdminMasterLayout from './components/layout/adminmaster/AdminMasterLayout';
import FakultasMaster from './pages/AdminMaster/Akademik/Fakultas';
import JurusanMaster from './pages/AdminMaster/Akademik/Jurusan';
import MasterAkademik from './pages/AdminMaster/Akademik/MasterAkademik';
import ProdiMaster from './pages/AdminMaster/Akademik/Prodi';
import MasterDosen from './pages/AdminMaster/Dosen/MasterDosen';
import MasterMahasiswa from './pages/AdminMaster/Mahasiswa/MasterMahasiswa';
import DataOperator from './pages/AdminMaster/Operator/DataOperator';
import GuruMaster from './pages/AdminMaster/Pendamping/Guru';
import KepalaDesaMaster from './pages/AdminMaster/Pendamping/KepalaDesa';
import MentorMaster from './pages/AdminMaster/Pendamping/Mentor';
import DashboardAdminMaster from './pages/AdminMaster/DashboardAdminMaster/DashboardAdminMaster.tsx';
import ProfileAdmin from './pages/ProfilAdmin/ProfilAdmin';

// ======================================================
// MAHASISWA - MAGANG
// ======================================================

import DashboardMagangMahasiswa from './pages/magang/mahasiswa/Dashboard/Dashboard';
import DokumenMagang from './pages/magang/mahasiswa/DokumenMagang/DokumenMagang';
import JurnalMagang from './pages/magang/mahasiswa/Jurnal/JurnalMagang';
import PendampingMagang from './pages/magang/mahasiswa/PendampingMagang/PendampingMagang';
import TempatMagangMahasiswa from './pages/magang/mahasiswa/TempatMagang/TempatMagang';

// ======================================================
// PIC MAGANG
// ======================================================

import PICMagangLayout from './components/PICMagang/PICMagangLayout';
import DashboardPICMagang from './pages/magang/PICMagang/Dashboard/Dashboard';
import DokumenPIC from './pages/magang/PICMagang/Dokumen/Dokumen';
import DetailJurnalPIC from './pages/magang/PICMagang/JurnalHarian/DetailJurnal';
import JurnalHarianPIC from './pages/magang/PICMagang/JurnalHarian/JurnalHarian';
import DetailLogbookBimbinganPIC from './pages/magang/PICMagang/LogbookBimbingan/DetailLogbookBimbingan';
import LogbookBimbinganPIC from './pages/magang/PICMagang/LogbookBimbingan/LogbookBimbingan';
import ManajemenMagangPIC from './pages/magang/PICMagang/ManajemenMagang/ManajemenMagang';
import Mentor from './pages/magang/PICMagang/Mentor/Mentor';
import PenilaianMagangPIC from './pages/magang/PICMagang/PenilaianMagang/PenilaianMagang';
import ProfilePIC from './pages/magang/PICMagang/Profile/Profile';
import SPD from './pages/magang/PICMagang/SPD/SPD';
import TempatPIC from './pages/magang/PICMagang/TempatPIC/TempatPIC';

// ======================================================
// DOSEN MAGANG
// ======================================================

import DosenLayout from './components/Dosen/DosenLayout';
import DashboardDosenMagang from './pages/magang/Dosen/Dashboard/DashboardDosen';
import DokumenDosenMagang from './pages/magang/Dosen/Dokumen/DokumenDosen';
import DetailJurnalDosenMagang from './pages/magang/Dosen/JurnalHarian/DetailJurnalDosen';
import JurnalHarianDosenMagang from './pages/magang/Dosen/JurnalHarian/JurnalHarianDosen';
import PenilaianDosenMagang from './pages/magang/Dosen/Penilaian/PenilaianDosen';
import SPDDosenMagang from './pages/magang/Dosen/SPD/SPDDosen';

import DetailLogbookDosenMagang from './pages/magang/Dosen/Logbook/DetailLogbookDosen';

import DetailBimbinganDosenMagang from './pages/magang/Dosen/Bimbingan/DetailBimbinganDosen';
import DetailLogbookBimbinganDosenMagang from './pages/magang/Dosen/LogbookBimbingan/DetailLogbookBimbinganDosen';
import LogbookBimbinganDosenMagang from './pages/magang/Dosen/LogbookBimbingan/LogbookBimbinganDosen';
import ProfileDosenMagang from './pages/magang/Dosen/Profile/ProfileDosen';

// ======================================================
// DOSEN KKN
// ======================================================

import BlogKelompokKKNDosen from './pages/KKN/Dosen/BlogKelompok/BlogKelompokKKN';
import BuktiKunjunganKKNDosen from './pages/KKN/Dosen/BuktiKunjungan/BuktiKunjunganKKN';
import DosenKKNLayout from './pages/KKN/Dosen/components/DosenKKNLayout';
import DaftarMahasiswaKKNDosen from './pages/KKN/Dosen/DaftarMahasiswa/DaftarMahasiswaKKN';
import DashboardDosenKKN from './pages/KKN/Dosen/Dashboard/DashboardDosenKKN';
import PenempatanKKNDosen from './pages/KKN/Dosen/Penempatan/PenempatanKKN';
import PenilaianKelompokBimbinganKKN from './pages/KKN/Dosen/Penilaian/PenilaianKelompokBimbingan';
import PenilaianKelompokUjianKKN from './pages/KKN/Dosen/Penilaian/PenilaianKelompokUjian';
import ProfileDosenKKN from './pages/KKN/Dosen/Profile/ProfileDosenKKN';
import SPDKKNDosen from './pages/KKN/Dosen/SPD/SPDKKN';

// ======================================================
// DOSEN AM
// ======================================================

import AktivitasOrientasiObservasiDosenAM from './pages/AM/DosenAM/AktivitasBimbingan/AktivitasOrientasiObservasi';
import AktivitasPengembanganImplementasiDosenAM from './pages/AM/DosenAM/AktivitasBimbingan/AktivitasPengembanganImplementasi';
import DosenAMLayout from './pages/AM/DosenAM/components/DosenAMLayout';
import DashboardDosenAM from './pages/AM/DosenAM/Dashboard/DashboardDosenAM';
import LinkVicon from './pages/AM/DosenAM/LinkVicon/LinkVicon.tsx';
import ProfileDosenAM from './pages/AM/DosenAM/Profile/ProfileDosenAM';
import RiwayatBimbinganDosenAM from './pages/AM/DosenAM/RiwayatBimbingan/RiwayatBimbingan';
import BookingSPDDosenAM from './pages/AM/DosenAM/SPD/BookingSPD';
import RiwayatSPDDosenAM from './pages/AM/DosenAM/SPD/RiwayatSPD';

// ======================================================
// GURU AM (GURU PAMONG)
// ======================================================

import AktivitasBimbinganGuruAM from './pages/AM/GuruAM/AktivitasBimbingan/AktivitasBimbingan';
import AktivitasOrientasiObservasiGuruAM from './pages/AM/GuruAM/AktivitasBimbingan/AktivitasOrientasiObservasi';
import AktivitasPengembanganImplementasiGuruAM from './pages/AM/GuruAM/AktivitasBimbingan/AktivitasPengembanganImplementasi';
import GuruAMLayout from './pages/AM/GuruAM/components/GuruAMLayout';
import DashboardGuruAM from './pages/AM/GuruAM/Dashboard/DashboardGuruAM';
import LinkVicongur from './pages/AM/GuruAM/LinkVicong/LinkVicong.tsx';
import RiwayatBimbinganGuruAM from './pages/AM/GuruAM/RiwayatBimbingan/RiwayatBimbingan';
import Profilgur from './pages/AM/GuruAM/Profilgur/Profilgur';
import UnduhPiagam from './pages/AM/GuruAM/UnduhPiagam/UnduhPiagam';

// ======================================================
// MAHASISWA - KKN
// ======================================================

import BlogKKN from './pages/KKN/mahasiswa/BlogKKN/BlogKKN';
import DashboardKKNMahasiswa from './pages/KKN/mahasiswa/DashboardKKN/Dashboard';
import DokumenKKN from './pages/KKN/mahasiswa/DokumenKKN/DokumenKKN';
import JurnalKKN from './pages/KKN/mahasiswa/JurnalKKN/JurnalKKN';
import PendampingKKN from './pages/KKN/mahasiswa/PendampingKKN/PendampingKKN';
import PenilaianKKN from './pages/KKN/mahasiswa/PenilaianKKN/PenilaianKKN';
import TempatKKN from './pages/KKN/mahasiswa/TempatKKN/TempatKKN';

// ======================================================
// MAHASISWA - ASISTENSI MENGAJAR
// ======================================================

import DashboardAMMahasiswa from './pages/AM/mahasiswa/DashboardAM/DashboardAM';
import DokumenAM from './pages/AM/mahasiswa/DokumenAM/DokumenAM';
import JurnalHarianAM from './pages/AM/mahasiswa/JurnalHarianAM/JurnalHarianAM';
import LinkViconAM from './pages/AM/mahasiswa/LinkViconAM/LinkViconAM';
import PendampingAM from './pages/AM/mahasiswa/PendampingAM/PendampingAM';
import PenilaianAM from './pages/AM/mahasiswa/PenilaianAM/PenilaianAM';
import RuangKolaboratifAM from './pages/AM/mahasiswa/RuangKolaboratifAM/RuangKolaboratifAM';
import TempatAM from './pages/AM/mahasiswa/TempatAM/TempatAM';
import UnduhInstrumenAM from './pages/AM/mahasiswa/UnduhInstrumenAM/UnduhInstrumenAM';

// ======================================================
// HALAMAN UMUM MAHASISWA
// ======================================================

import PendaftaranProgram from './pages/PendaftaranProgram/PendaftaranProgram';
import Profil from './pages/Profil/Profiuser';

// ======================================================
// HALAMAN UMUM OPERATOR
// ======================================================

import ProfilAdmin from './pages/ProfilAdmin/ProfilAdmin';

// ======================================================
// OPERATOR - MAGANG
// ======================================================

import DashboardAdminMagang from './pages/magang/OperatorMagang/Dashboard/Dashboard';
import ManajemenMagangAdmin from './pages/magang/OperatorMagang/ManajemenMagang/ManajemenMagang';
import SetMahasiswa from './pages/magang/OperatorMagang/ManajemenMagang/SetMahasiswa';
import PengumumanMagangAdmin from './pages/magang/OperatorMagang/Pengumuman/Pengumuman';
import PenilaianMagangAdmin from './pages/magang/OperatorMagang/PenilaianMagang/PenilaianMagang';
import PeriodeMagangAdmin from './pages/magang/OperatorMagang/PeriodeMagang/PeriodeMagang';
import SPDMagangAdmin from './pages/magang/OperatorMagang/SPDMagang/SPDMagang';
import TempatMagangAdmin from './pages/magang/OperatorMagang/TempatMagang/TempatMagang';

import DataDosen from './pages/magang/OperatorMagang/MasterData/DataDosen';
import DataMahasiswa from './pages/magang/OperatorMagang/MasterData/DataMahasiswa';
import DataMentor from './pages/magang/OperatorMagang/MasterData/DataMentor';
import DataUser from './pages/magang/OperatorMagang/MasterData/DataUser';

import Surat from './pages/magang/OperatorMagang/Surat/Surat';

import Mitra from './pages/magang/OperatorMagang/MasterDataK/DataInstrumen/Mitra';
import Pembimbing from './pages/magang/OperatorMagang/MasterDataK/DataInstrumen/Pembimbing';
import Pemonitor from './pages/magang/OperatorMagang/MasterDataK/DataInstrumen/Pemonitor';
import Penguji from './pages/magang/OperatorMagang/MasterDataK/DataInstrumen/Penguji';

import DataFakultas from './pages/magang/OperatorMagang/MasterDataK/DataFakultas';
import DataJurusan from './pages/magang/OperatorMagang/MasterDataK/DataJurusan';
import DataProdi from './pages/magang/OperatorMagang/MasterDataK/DataProdi';

import DetailJurnal from './pages/magang/OperatorMagang/JurnalHarian/DetailJurnal';
import JurnalHarian from './pages/magang/OperatorMagang/JurnalHarian/JurnalHarian';
import LogAktivitas from './pages/magang/OperatorMagang/LogAktivitas/LogAktivitas';
import DetailLogbookBimbingan from './pages/magang/OperatorMagang/LogbookBimbingan/DetailLogbookBimbingan';
import LogbookBimbingan from './pages/magang/OperatorMagang/LogbookBimbingan/LogbookBimbingan';

import Pengaturan from './pages/magang/OperatorMagang/Pengaturan/Pengaturan';

// ======================================================
// OPERATOR - KKN
// ======================================================

import Dashboard from './pages/KKN/OperatorKKN/Dashboard/Dashboard';
import PengumumanKKN from './pages/KKN/OperatorKKN/Pengumuman/Pengumuman';
import DetailPeriode from './pages/KKN/OperatorKKN/Periode/DetailPeriode';
import Periode from './pages/KKN/OperatorKKN/Periode/Periode';
import TambahPeriode from './pages/KKN/OperatorKKN/Periode/TambahPeriode';
import SPDKKNOperator from './pages/KKN/OperatorKKN/SPD/SPDKKN';

import Blog from './pages/KKN/OperatorKKN/Periode/DetailDesa/Blog';
import BuktiKunjungan from './pages/KKN/OperatorKKN/Periode/DetailDesa/BuktiKunjungan';
import DetailDesa from './pages/KKN/OperatorKKN/Periode/DetailDesa/DetailDesa';
import DokumenKelompokDesa from './pages/KKN/OperatorKKN/Periode/DetailDesa/DokumenKelompok';
import LayoutDesa from './pages/KKN/OperatorKKN/Periode/DetailDesa/LayoutDesa';
import Nilai from './pages/KKN/OperatorKKN/Periode/DetailDesa/Nilai';
import Pemetaanprodi from './pages/KKN/OperatorKKN/Periode/DetailDesa/Pemetaanprodi';
import Peserta from './pages/KKN/OperatorKKN/Periode/DetailDesa/Peserta';

import type { DesaRouteContext } from './pages/KKN/OperatorKKN/Periode/DetailDesa/DesaContext';

import Dosen from './pages/KKN/OperatorKKN/Dosen/Dosen';
import DesaKelurahan from './pages/KKN/OperatorKKN/Lokasi/DesaKelurahan';
import Kabupaten from './pages/KKN/OperatorKKN/Lokasi/Kabupaten';
import Kecamatan from './pages/KKN/OperatorKKN/Lokasi/Kecamatan';
import Mahasiswa from './pages/KKN/OperatorKKN/Mahasiswa/Mahasiswa';
import Pengguna from './pages/KKN/OperatorKKN/Pengguna/Pengguna';
import RunningText from './pages/KKN/OperatorKKN/RunningText/RunningText';

// ======================================================
// OPERATOR - ASISTENSI MENGAJAR
// ======================================================

import DashboardAM from './pages/AM/OperatorAM/DashboardAM/Dashboard';
import SekolahAM from './pages/AM/OperatorAM/DataSekolah/Sekolah';
import JenisBerkas from './pages/AM/OperatorAM/JenisBerkas/JenisBerkas';
import LogActAM from './pages/AM/OperatorAM/LogActAM/LogActAM';
import FlagAM from './pages/AM/OperatorAM/MasterAM/FlagAM';
import JenisAM from './pages/AM/OperatorAM/MasterAM/JenisAM';
import PemetaanSekolah from './pages/AM/OperatorAM/PemetaanSekolah/PemetaanSekolah';
import InstrumenPenilaianAM from './pages/AM/OperatorAM/PengaturanPenilaian/InstrumenPenilaian';
import PengaturanIndikator from './pages/AM/OperatorAM/PengaturanPenilaian/PengaturanIndikator';
import PengumumanAM from './pages/AM/OperatorAM/PengumumanAM/PengumumanAM';
import DetailPeriodeAM from './pages/AM/OperatorAM/Periode/DetailPeriodeAM.tsx';
import PeriodeAM from './pages/AM/OperatorAM/Periode/PeriodeAM';
import PrasyaratAM from './pages/AM/OperatorAM/PrasyaratAM/PrasyaratAM';
import SuratPerjalanan from './pages/AM/OperatorAM/SuratPerjalanan/SuratPerjalanan';
import { Footer } from './components/layout/footer.tsx';

// ======================================================
// ROUTE PENDUKUNG HALAMAN DESA KKN
// ======================================================

function PemetaanProdiRoute() {
  const context = useOutletContext<DesaRouteContext>();

  return (
    <Pemetaanprodi
      periodeId={context.periodeId}
      desaId={context.desaId}
      namaDesa={context.namaDesa}
    />
  );
}

function PesertaRoute() {
  const context = useOutletContext<DesaRouteContext>();

  return (
    <Peserta
      periodeId={context.periodeId}
      desaId={context.desaId}
      namaDesa={context.namaDesa}
    />
  );
}

function BlogRoute() {
  const context = useOutletContext<DesaRouteContext>();

  return (
    <Blog
      periodeId={context.periodeId}
      desaId={context.desaId}
      namaDesa={context.namaDesa}
    />
  );
}

function DokumenKelompokDesaRoute() {
  const context = useOutletContext<DesaRouteContext>();

  return (
    <DokumenKelompokDesa
      periodeId={context.periodeId}
      desaId={context.desaId}
      namaDesa={context.namaDesa}
    />
  );
}

function BuktiKunjunganRoute() {
  const context = useOutletContext<DesaRouteContext>();

  return (
    <BuktiKunjungan
      periodeId={context.periodeId}
      desaId={context.desaId}
      namaDesa={context.namaDesa}
    />
  );
}

function NilaiRoute() {
  const context = useOutletContext<DesaRouteContext>();

  return (
    <Nilai
      periodeId={context.periodeId}
      desaId={context.desaId}
      namaDesa={context.namaDesa}
    />
  );
}

// ======================================================
// LAYOUT OPERATOR PROGRAM (MAGANG / KKN / AM)
// ======================================================

type AdminLayoutProps = {
  program: 'magang' | 'kkn' | 'am';
};

function AdminLayout({ program }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F8FAFC]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-20 cursor-default bg-slate-900/50 lg:hidden"
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-30 shrink-0 overflow-hidden transition-all duration-300 lg:relative lg:inset-auto lg:z-auto lg:translate-x-0 ${sidebarOpen ? 'w-61.25 translate-x-0' : '-translate-x-full lg:w-19'
          }`}
      >
        <SidebarAdmin isOpen={sidebarOpen} program={program} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

        <main className="hide-scrollbar flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
          <div className="w-full">
            <HybridDataBanner />
            <Outlet />
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

function AdminMagangLayout() {
  return <AdminLayout program="magang" />;
}

function AdminKKNLayout() {
  return <AdminLayout program="kkn" />;
}

function AdminAMLayout() {
  return <AdminLayout program="am" />;
}

function MahasiswaLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F8FAFC]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-20 cursor-default bg-slate-900/50 lg:hidden"
        />
      )}

      <div
        className={`fixed inset-y-0 left-0 z-30 shrink-0 overflow-hidden transition-transform duration-300 lg:relative lg:inset-auto lg:z-auto lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
      >
        <Sidebar isOpen={sidebarOpen} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

        <main className="hide-scrollbar flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
          <div className="w-full">
            <HybridDataBanner />
            {children}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}

// ======================================================
// KONTROL AKSES DAN ROUTING UTAMA
// ======================================================

function getDefaultRouteForRole(
  userRole: string | null,
  operatorProgram: string | null,
): string {
  if (userRole === 'admin') return '/admin/master-data/mahasiswa';
  if (userRole === 'operator') {
    if (operatorProgram === 'kkn') return '/operator/kkn/dashboard';
    if (operatorProgram === 'am') return '/operator/am/dashboard';
    return '/operator/magang/dashboard';
  }
  if (userRole === 'pic_magang' || userRole === 'kejur')
    return '/magang/pic/dashboard';
  if (userRole === 'dosen' || userRole === 'dosen_magang')
    return '/magang/dosen/dashboard';
  if (userRole === 'dosen_kkn') return '/kkn/dosen/dashboard';
  if (userRole === 'dosen_am') return '/am/dosen/dashboard';
  if (userRole === 'guru_am') return '/am/guru/dashboard';
  if (userRole === 'mahasiswa') return '/pendaftaran-program';
  return '/login';
}

function isRoleConsistentWithUser(
  userRole: string | null,
  roles: string[] | undefined,
  operatorProgram: string | null,
  accountType?: string,
): boolean {
  if (!userRole || !roles || roles.length === 0) return false;
  if (userRole === 'admin') {
    return roles.includes('admin') && accountType !== 'operator';
  }
  if (userRole === 'mahasiswa') return roles.includes('mahasiswa');
  if (userRole === 'operator') {
    const isOperatorAccount =
      accountType === 'operator' ||
      roles.includes('admin') ||
      roles.includes('pegawai');
    return (
      isOperatorAccount &&
      (operatorProgram === 'magang' ||
        operatorProgram === 'kkn' ||
        operatorProgram === 'am')
    );
  }
  if (userRole === 'pic_magang' || userRole === 'kejur') {
    return roles.includes('pegawai') || accountType === 'pic';
  }
  if (
    userRole === 'dosen' ||
    userRole === 'dosen_magang' ||
    userRole === 'dosen_kkn' ||
    userRole === 'dosen_am'
  ) {
    return roles.includes('dosen');
  }
  if (userRole === 'guru_am') return roles.includes('pembimbing_lapangan');
  return false;
}

function AppContent() {
  const location = useLocation();
  useEffect(() => {
    setDummyFallbackStatus(false);
  }, [location.pathname]);
  tokenStorage.syncLocalToSession();

  const accessToken = tokenStorage.getAccessToken();
  const authUser = tokenStorage.getUser();
  const userRole = sessionStorage.getItem('user-role');
  const operatorProgram =
    sessionStorage.getItem('operator-program') ||
    sessionStorage.getItem('admin-program');
  const path = location.pathname.toLowerCase();

  const isSessionValid =
    Boolean(accessToken) &&
    Boolean(authUser) &&
    isRoleConsistentWithUser(
      userRole,
      authUser?.roles,
      operatorProgram,
      (authUser as { account_type?: string } | null)?.account_type
    );

  if (!isSessionValid) {
    if (accessToken || authUser || userRole) {
      tokenStorage.clearAll();
    }
    if (path === '/' || path === '/login') {
      return <Login />;
    }
    return <Navigate to="/login" replace />;
  }

  const isOperatorProgramValid =
    operatorProgram === 'magang' ||
    operatorProgram === 'kkn' ||
    operatorProgram === 'am';

  const operatorDashboard =
    operatorProgram === 'kkn'
      ? '/operator/kkn/dashboard'
      : operatorProgram === 'am'
        ? '/operator/am/dashboard'
        : '/operator/magang/dashboard';

  const defaultRoute = getDefaultRouteForRole(userRole, operatorProgram);

  // ====================================================
  // LOGIN DAN HALAMAN AWAL
  // ====================================================

  if (path === '/' || path === '/login') {
    if (userRole && defaultRoute !== '/login') {
      return <Navigate to={defaultRoute} replace />;
    }
    return <Login />;
  }

  // ====================================================
  // PENDAFTARAN PROGRAM MAHASISWA
  // ====================================================

  if (path === '/pendaftaran-program') {
    return userRole === 'mahasiswa' ? (
      <PendaftaranProgram />
    ) : (
      <Navigate to={defaultRoute} replace />
    );
  }

  // ====================================================
  // ROUTING ADMIN MASTER DATA (ROLE ADMIN TERSENDIRI)
  // ====================================================

  if (path.startsWith('/admin/master-data') || path === '/admin') {
    if (userRole !== 'admin') {
      return <Navigate to={defaultRoute} replace />;
    }

    return (
      <Routes>
        <Route
          path="/admin"
          element={<Navigate to="/admin/master-data/mahasiswa" replace />}
        />
        <Route path="/admin/master-data" element={<AdminMasterLayout />}>
          <Route
            index
            element={<Navigate to="/admin/master-data/mahasiswa" replace />}
          />
          <Route path="operator" element={<DataOperator />} />
          <Route path="data-operator" element={<DataOperator />} />
          <Route path="mahasiswa" element={<MasterMahasiswa />} />
          <Route path="dosen" element={<MasterDosen />} />
          <Route path="pendamping/mentor" element={<MentorMaster />} />
          <Route path="mentor" element={<MentorMaster />} />
          <Route path="pendamping/kepala-desa" element={<KepalaDesaMaster />} />
          <Route path="kepala-desa" element={<KepalaDesaMaster />} />
          <Route path="pendamping/guru" element={<GuruMaster />} />
          <Route path="guru" element={<GuruMaster />} />
          <Route path="akademik" element={<MasterAkademik />} />
          <Route path="fakultas" element={<FakultasMaster />} />
          <Route path="akademik/fakultas" element={<FakultasMaster />} />
          <Route path="jurusan" element={<JurusanMaster />} />
          <Route path="akademik/jurusan" element={<JurusanMaster />} />
          <Route path="prodi" element={<ProdiMaster />} />
          <Route path="akademik/prodi" element={<ProdiMaster />} />
          <Route path="dashboard" element={<DashboardAdminMaster />} />
          <Route path="profil" element={<ProfileAdmin />} />
          <Route
            path="*"
            element={<Navigate to="/admin/master-data/mahasiswa" replace />}
          />
        </Route>
        <Route
          path="*"
          element={<Navigate to="/admin/master-data/mahasiswa" replace />}
        />
      </Routes>
    );
  }

  // ====================================================
  // ROUTING OPERATOR (MAGANG / KKN / AM)
  // ====================================================

  if (
    path.startsWith('/operator') ||
    path.startsWith('/admin/magang') ||
    path.startsWith('/admin/kkn') ||
    path.startsWith('/admin/am')
  ) {
    if (userRole !== 'operator') {
      return <Navigate to={defaultRoute} replace />;
    }

    if (!isOperatorProgramValid) {
      tokenStorage.clearAll();
      return <Navigate to="/login" replace />;
    }

    if (
      operatorProgram === 'magang' &&
      !path.startsWith('/operator/magang') &&
      !path.startsWith('/admin/magang')
    ) {
      return <Navigate to="/operator/magang/dashboard" replace />;
    }

    if (
      operatorProgram === 'kkn' &&
      !path.startsWith('/operator/kkn') &&
      !path.startsWith('/admin/kkn')
    ) {
      return <Navigate to="/operator/kkn/dashboard" replace />;
    }

    if (
      operatorProgram === 'am' &&
      !path.startsWith('/operator/am') &&
      !path.startsWith('/admin/am')
    ) {
      return <Navigate to="/operator/am/dashboard" replace />;
    }

    return (
      <Routes>
        {/* OPERATOR MAGANG */}
        {['/operator/magang', '/admin/magang'].map((prefix) => (
          <Route key={prefix} path={prefix} element={<AdminMagangLayout />}>
            <Route
              index
              element={<Navigate to={`${prefix}/dashboard`} replace />}
            />
            <Route path="dashboard" element={<DashboardAdminMagang />} />
            <Route path="profil" element={<ProfilAdmin />} />
            <Route path="periode" element={<PeriodeMagangAdmin />} />
            <Route path="tempat-magang" element={<TempatMagangAdmin />} />
            <Route path="manajemen" element={<ManajemenMagangAdmin />} />
            <Route path="set-mahasiswa" element={<SetMahasiswa />} />
            <Route path="penilaian" element={<PenilaianMagangAdmin />} />
            <Route path="spd" element={<SPDMagangAdmin />} />
            <Route path="pengumuman" element={<PengumumanMagangAdmin />} />
            <Route path="data-user" element={<DataUser />} />
            <Route path="data-dosen" element={<DataDosen />} />
            <Route path="data-mahasiswa" element={<DataMahasiswa />} />
            <Route path="data-mentor" element={<DataMentor />} />
            <Route path="data-instrumen-nilai/penguji" element={<Penguji />} />
            <Route
              path="data-instrumen-nilai/pemonitor"
              element={<Pemonitor />}
            />
            <Route path="data-instrumen-nilai/mitra" element={<Mitra />} />
            <Route
              path="data-instrumen-nilai/pembimbing"
              element={<Pembimbing />}
            />
            <Route path="data-fakultas" element={<DataFakultas />} />
            <Route path="data-jurusan" element={<DataJurusan />} />
            <Route path="data-prodi" element={<DataProdi />} />
            <Route path="surat" element={<Surat />} />
            <Route path="jurnal-harian" element={<JurnalHarian />} />
            <Route path="jurnal-harian/:nim" element={<DetailJurnal />} />
            <Route path="logbook-bimbingan" element={<LogbookBimbingan />} />
            <Route
              path="logbook-bimbingan/:nim"
              element={<DetailLogbookBimbingan />}
            />
            <Route path="pengaturan" element={<Pengaturan />} />
            <Route path="log-aktivitas" element={<LogAktivitas />} />
            <Route
              path="*"
              element={<Navigate to={`${prefix}/dashboard`} replace />}
            />
          </Route>
        ))}

        {/* OPERATOR KKN */}
        {['/operator/kkn', '/admin/kkn'].map((prefix) => (
          <Route key={prefix} path={prefix} element={<AdminKKNLayout />}>
            <Route
              index
              element={<Navigate to={`${prefix}/dashboard`} replace />}
            />
            <Route path="profil" element={<ProfilAdmin />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="periode" element={<Periode />} />
            <Route path="kelompok" element={<Periode />} />
            <Route path="periode/tambah" element={<TambahPeriode />} />
            <Route path="periode/:id" element={<DetailPeriode />} />
            <Route path="spd" element={<SPDKKNOperator />} />
            <Route path="pengumuman" element={<PengumumanKKN />} />
            <Route path="running-text" element={<RunningText />} />
            <Route path="dosen" element={<Dosen />} />
            <Route path="mahasiswa" element={<Mahasiswa />} />
            <Route path="data-mahasiswa" element={<Mahasiswa />} />
            <Route path="pengguna" element={<Pengguna />} />
            <Route path="lokasi-kkn" element={<Kabupaten />} />
            <Route path="lokasi-kkn/kabupaten" element={<Kabupaten />} />
            <Route path="lokasi-kkn/kecamatan" element={<Kecamatan />} />
            <Route path="lokasi-kkn/desa" element={<DesaKelurahan />} />
            <Route path="periode/:id/desa/:desaId" element={<LayoutDesa />}>
              <Route index element={<DetailDesa />} />
              <Route path="pemetaan-prodi" element={<PemetaanProdiRoute />} />
              <Route path="peserta" element={<PesertaRoute />} />
              <Route path="blog" element={<BlogRoute />} />
              <Route
                path="dokumen-kelompok"
                element={<DokumenKelompokDesaRoute />}
              />
              <Route path="bukti-kunjungan" element={<BuktiKunjunganRoute />} />
              <Route path="nilai" element={<NilaiRoute />} />
            </Route>
            <Route
              path="*"
              element={<Navigate to={`${prefix}/dashboard`} replace />}
            />
          </Route>
        ))}

        {/* OPERATOR ASISTENSI MENGAJAR */}
        {['/operator/am', '/admin/am'].map((prefix) => (
          <Route key={prefix} path={prefix} element={<AdminAMLayout />}>
            <Route
              index
              element={<Navigate to={`${prefix}/dashboard`} replace />}
            />
            <Route path="dashboard" element={<DashboardAM />} />
            <Route path="profil" element={<ProfilAdmin />} />
            <Route path="sekolah" element={<SekolahAM />} />
            <Route path="Jenis-Asistensi-Mengajar" element={<JenisAM />} />
            <Route path="Flag-Jenis-Asistensi-Mengajar" element={<FlagAM />} />
            <Route path="flag-jenis-asistensi-Mengajar" element={<FlagAM />} />
            <Route
              path="Prasyarat-Asistensi-Mengajar"
              element={<PrasyaratAM />}
            />
            <Route
              path="Jenis-Berkas-Asistensi-Mengajar"
              element={<JenisBerkas />}
            />
            <Route
              path="Surat-Perjalanan-Dinas"
              element={<SuratPerjalanan />}
            />
            <Route path="periode-asistensi-mengajar" element={<PeriodeAM />} />
            <Route
              path="periode-asistensi-mengajar/:id"
              element={<DetailPeriodeAM />}
            />
            <Route path="Pemetaan-Sekolah" element={<PemetaanSekolah />} />
            <Route path="pemetaan-sekolah" element={<PemetaanSekolah />} />
            <Route
              path="pengaturan-penilaian/indikator"
              element={<PengaturanIndikator />}
            />
            <Route
              path="pengaturan-penilaian/instrumen"
              element={<InstrumenPenilaianAM />}
            />
            <Route
              path="pengumuman-asistensi-mengajar"
              element={<PengumumanAM />}
            />
            <Route path="pengumuman" element={<PengumumanAM />} />
            <Route path="log-activity" element={<LogActAM />} />
            <Route path="log-aktivitas" element={<LogActAM />} />
            <Route
              path="*"
              element={<Navigate to={`${prefix}/dashboard`} replace />}
            />
          </Route>
        ))}

        <Route path="*" element={<Navigate to={operatorDashboard} replace />} />
      </Routes>
    );
  }

  // ====================================================
  // ROUTING PIC MAGANG
  // ====================================================

  if (path.startsWith('/magang/pic') || path.startsWith('/magang/kejur')) {
    const isPIC = userRole === 'pic_magang' || userRole === 'kejur';

    if (!isPIC) {
      return <Navigate to={defaultRoute} replace />;
    }

    if (path.startsWith('/magang/kejur')) {
      return <Navigate to="/magang/pic/dashboard" replace />;
    }

    return (
      <Routes>
        <Route path="/magang/pic" element={<PICMagangLayout />}>
          <Route
            index
            element={<Navigate to="/magang/pic/dashboard" replace />}
          />
          <Route path="dashboard" element={<DashboardPICMagang />} />
          <Route path="tempat" element={<TempatPIC />} />
          <Route path="mentor" element={<Mentor />} />
          <Route path="data-mentor" element={<Mentor />} />
          <Route path="spd" element={<SPD />} />
          <Route path="surat-perjalanan-dinas" element={<SPD />} />
          <Route path="manajemen" element={<ManajemenMagangPIC />} />
          <Route path="penilaian" element={<PenilaianMagangPIC />} />
          <Route path="dokumen" element={<DokumenPIC />} />
          <Route path="jurnal" element={<JurnalHarianPIC />} />
          <Route path="jurnal-harian/:nim" element={<DetailJurnalPIC />} />
          <Route path="logbook" element={<LogbookBimbinganPIC />} />
          <Route path="logbook/:nim" element={<DetailLogbookBimbinganPIC />} />
          <Route path="logbook-bimbingan" element={<LogbookBimbinganPIC />} />
          <Route
            path="logbook-bimbingan/:nim"
            element={<DetailLogbookBimbinganPIC />}
          />
          <Route path="bimbingan" element={<LogbookBimbinganPIC />} />
          <Route path="profile" element={<ProfilePIC />} />
          <Route path="log-aktivitas" element={<LogAktivitas />} />
          <Route
            path="*"
            element={<Navigate to="/magang/pic/dashboard" replace />}
          />
        </Route>
        <Route
          path="*"
          element={<Navigate to="/magang/pic/dashboard" replace />}
        />
      </Routes>
    );
  }

  // ====================================================
  // ROUTING DOSEN MAGANG
  // ====================================================

  if (path.startsWith('/magang/dosen')) {
    if (userRole !== 'dosen' && userRole !== 'dosen_magang') {
      return <Navigate to={defaultRoute} replace />;
    }

    return (
      <Routes>
        <Route path="/magang/dosen" element={<DosenLayout />}>
          <Route
            index
            element={<Navigate to="/magang/dosen/dashboard" replace />}
          />
          <Route path="dashboard" element={<DashboardDosenMagang />} />
          <Route path="surat-perjalanan-dinas" element={<SPDDosenMagang />} />
          <Route path="penilaian" element={<PenilaianDosenMagang />} />
          <Route path="dokumen" element={<DokumenDosenMagang />} />
          <Route path="jurnal-harian" element={<JurnalHarianDosenMagang />} />
          <Route
            path="jurnal-harian/:nim"
            element={<DetailJurnalDosenMagang />}
          />
          <Route path="logbook" element={<LogbookBimbinganDosenMagang />} />
          <Route path="logbook/:nim" element={<DetailLogbookDosenMagang />} />
          <Route path="bimbingan" element={<LogbookBimbinganDosenMagang />} />
          <Route
            path="bimbingan/:nim"
            element={<DetailBimbinganDosenMagang />}
          />
          <Route
            path="logbook-bimbingan"
            element={<LogbookBimbinganDosenMagang />}
          />
          <Route
            path="logbook-bimbingan/:nim"
            element={<DetailLogbookBimbinganDosenMagang />}
          />
          <Route path="profile" element={<ProfileDosenMagang />} />
          <Route
            path="*"
            element={<Navigate to="/magang/dosen/dashboard" replace />}
          />
        </Route>
        <Route
          path="*"
          element={<Navigate to="/magang/dosen/dashboard" replace />}
        />
      </Routes>
    );
  }

  // ====================================================
  // ROUTING DOSEN KKN
  // ====================================================

  if (path.startsWith('/kkn/dosen')) {
    if (userRole !== 'dosen_kkn') {
      return <Navigate to={defaultRoute} replace />;
    }

    return (
      <Routes>
        <Route path="/kkn/dosen" element={<DosenKKNLayout />}>
          <Route
            index
            element={<Navigate to="/kkn/dosen/dashboard" replace />}
          />
          <Route path="dashboard" element={<DashboardDosenKKN />} />
          <Route path="penempatan" element={<PenempatanKKNDosen />} />
          <Route
            path="daftar-mahasiswa"
            element={<DaftarMahasiswaKKNDosen />}
          />
          <Route path="bukti-kunjungan" element={<BuktiKunjunganKKNDosen />} />
          <Route path="blog-kelompok" element={<BlogKelompokKKNDosen />} />
          <Route path="spd" element={<SPDKKNDosen />} />
          <Route
            path="penilaian/bimbingan"
            element={<PenilaianKelompokBimbinganKKN />}
          />
          <Route
            path="penilaian/ujian"
            element={<PenilaianKelompokUjianKKN />}
          />
          <Route path="profile" element={<ProfileDosenKKN />} />
          <Route
            path="*"
            element={<Navigate to="/kkn/dosen/dashboard" replace />}
          />
        </Route>
        <Route
          path="*"
          element={<Navigate to="/kkn/dosen/dashboard" replace />}
        />
      </Routes>
    );
  }

  // ====================================================
  // ROUTING DOSEN AM
  // ====================================================

  if (path.startsWith('/am/dosen')) {
    if (userRole !== 'dosen_am') {
      return <Navigate to={defaultRoute} replace />;
    }

    return (
      <Routes>
        <Route path="/am/dosen" element={<DosenAMLayout />}>
          <Route
            index
            element={<Navigate to="/am/dosen/dashboard" replace />}
          />
          <Route path="dashboard" element={<DashboardDosenAM />} />
          <Route
            path="aktivitas-orientasi-observasi"
            element={<AktivitasOrientasiObservasiDosenAM />}
          />
          <Route
            path="aktivitas-pengembangan-implementasi"
            element={<AktivitasPengembanganImplementasiDosenAM />}
          />
          <Route
            path="riwayat-bimbingan"
            element={<RiwayatBimbinganDosenAM />}
          />
          <Route path="spd/booking" element={<BookingSPDDosenAM />} />
          <Route path="spd/riwayat" element={<RiwayatSPDDosenAM />} />
          <Route path="profile" element={<ProfileDosenAM />} />
          <Route path="link-vicon" element={<LinkVicon />} />
          <Route
            path="*"
            element={<Navigate to="/am/dosen/dashboard" replace />}
          />
        </Route>
        <Route
          path="*"
          element={<Navigate to="/am/dosen/dashboard" replace />}
        />
      </Routes>
    );
  }

  // ====================================================
  // ROUTING GURU AM (GURU PAMONG)
  // ====================================================

  if (path.startsWith('/am/guru')) {
    if (userRole !== 'guru_am') {
      return <Navigate to={defaultRoute} replace />;
    }

    return (
      <Routes>
        <Route path="/am/guru" element={<GuruAMLayout />}>
          <Route index element={<Navigate to="/am/guru/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardGuruAM />} />
          <Route
            path="aktivitas-bimbingan"
            element={<AktivitasBimbinganGuruAM />}
          />
          <Route
            path="aktivitas-orientasi-observasi"
            element={<AktivitasOrientasiObservasiGuruAM />}
          />
          <Route
            path="aktivitas-pengembangan-implementasi"
            element={<AktivitasPengembanganImplementasiGuruAM />}
          />
          <Route
            path="riwayat-bimbingan"
            element={<RiwayatBimbinganGuruAM />}
          />
          <Route path="link-vicon" element={<LinkVicongur />} />
          <Route path="Unduh-Piagam" element={<UnduhPiagam />} />
          <Route
            path="*"
            element={<Navigate to="/am/guru/dashboard" replace />}
          />
          <Route path="profile" element={<Profilgur />} />
        </Route>
        <Route
          path="*"
          element={<Navigate to="/am/guru/dashboard" replace />}
        />
      </Routes>
    );
  }

  // ====================================================
  // PROTEKSI ROLE SELAIN MAHASISWA
  // ====================================================

  if (userRole !== 'mahasiswa') {
    return <Navigate to={defaultRoute} replace />;
  }

  // ====================================================
  // LAYOUT DAN ROUTING MAHASISWA
  // ====================================================

  return (
    <MahasiswaLayout>
      <Routes>
        {/* MAHASISWA MAGANG */}
        <Route
          path="/magang/mahasiswa"
          element={<Navigate to="/magang/mahasiswa/dashboard" replace />}
        />
        <Route
          path="/magang/mahasiswa/dashboard"
          element={<DashboardMagangMahasiswa />}
        />
        <Route
          path="/magang/mahasiswa/tempat-magang"
          element={<TempatMagangMahasiswa />}
        />
        <Route
          path="/magang/mahasiswa/pendamping-magang"
          element={<PendampingMagang />}
        />
        <Route
          path="/magang/mahasiswa/dokumen-magang"
          element={<DokumenMagang />}
        />
        <Route path="/magang/mahasiswa/jurnal" element={<JurnalMagang />} />

        {/* MAHASISWA KKN */}
        <Route
          path="/kkn/mahasiswa"
          element={<Navigate to="/kkn/mahasiswa/dashboard" replace />}
        />
        <Route
          path="/kkn/mahasiswa/dashboard"
          element={<DashboardKKNMahasiswa />}
        />
        <Route path="/kkn/mahasiswa/tempat-kkn" element={<TempatKKN />} />
        <Route
          path="/kkn/mahasiswa/pendamping-kkn"
          element={<PendampingKKN />}
        />
        <Route path="/kkn/mahasiswa/dokumen-kkn" element={<DokumenKKN />} />
        <Route path="/kkn/mahasiswa/jurnal" element={<JurnalKKN />} />
        <Route path="/kkn/mahasiswa/blog" element={<BlogKKN />} />
        <Route path="/kkn/mahasiswa/penilaian" element={<PenilaianKKN />} />

        {/* MAHASISWA ASISTENSI MENGAJAR */}
        <Route
          path="/am/mahasiswa"
          element={<Navigate to="/am/mahasiswa/dashboard" replace />}
        />
        <Route
          path="/am/mahasiswa/dashboard"
          element={<DashboardAMMahasiswa />}
        />
        <Route path="/am/mahasiswa/tempat" element={<TempatAM />} />
        <Route path="/am/mahasiswa/pendamping" element={<PendampingAM />} />
        <Route path="/am/mahasiswa/dokumen" element={<DokumenAM />} />
        <Route
          path="/am/mahasiswa/unduh-instrumen"
          element={<UnduhInstrumenAM />}
        />
        <Route path="/am/mahasiswa/jurnal" element={<JurnalHarianAM />} />
        <Route path="/am/mahasiswa/link-vicon" element={<LinkViconAM />} />
        <Route
          path="/am/mahasiswa/ruang-kolaboratif"
          element={<RuangKolaboratifAM />}
        />
        <Route path="/am/mahasiswa/penilaian" element={<PenilaianAM />} />

        {/* HALAMAN UMUM MAHASISWA */}
        <Route path="/profil" element={<Profil />} />

        <Route
          path="*"
          element={
            <div className="py-10 text-center text-sm text-slate-500">
              Halaman tidak ditemukan.
            </div>
          }
        />
      </Routes>
    </MahasiswaLayout>
  );
}

// ======================================================
// APP UTAMA
// ======================================================

export default function App() {
  return (
    <BrowserRouter>
      <ProfileProvider>
        <AppContent />
      </ProfileProvider>
    </BrowserRouter>
  );
}
