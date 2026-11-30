import { useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
  Outlet,
  useOutletContext,
} from 'react-router-dom';
import './App.css';

import Sidebar from './components/layout/sidebar';
import SidebarAdmin from './components/layout/admin/sidebaradmin';
import Header from './components/layout/header';
import { ProfileProvider } from './context/ProfileContext';

import Login from './pages/Login/Login';

// ======================================================
// MAHASISWA - MAGANG
// ======================================================

import DashboardMagangMahasiswa from './pages/magang/mahasiswa/Dashboard/Dashboard';
import TempatMagangMahasiswa from './pages/magang/mahasiswa/TempatMagang/TempatMagang';
import PendampingMagang from './pages/magang/mahasiswa/PendampingMagang/PendampingMagang';
import DokumenMagang from './pages/magang/mahasiswa/DokumenMagang/DokumenMagang';
import JurnalMagang from './pages/magang/mahasiswa/Jurnal/JurnalMagang';

// ======================================================
// PIC MAGANG
// ======================================================

import PICMagangLayout from './components/PICMagang/PICMagangLayout';
import DashboardPICMagang from './pages/magang/PICMagang/Dashboard/Dashboard';
import TempatPIC from './pages/magang/PICMagang/TempatPIC/TempatPIC';
import Mentor from './pages/magang/PICMagang/Mentor/Mentor';
import SPDPIC from './pages/magang/PICMagang/SPD/SPD';
import ManajemenMagangPIC from './pages/magang/PICMagang/ManajemenMagang/ManajemenMagang';
import PenilaianMagangPIC from './pages/magang/PICMagang/PenilaianMagang/PenilaianMagang';
import DokumenPIC from './pages/magang/PICMagang/Dokumen/Dokumen';
import JurnalHarianPIC from './pages/magang/PICMagang/JurnalHarian/JurnalHarian';
import DetailJurnalPIC from './pages/magang/PICMagang/JurnalHarian/DetailJurnal';
import LogbookBimbinganPIC from './pages/magang/PICMagang/LogbookBimbingan/LogbookBimbingan';
import DetailLogbookBimbinganPIC from './pages/magang/PICMagang/LogbookBimbingan/DetailLogbookBimbingan';
import ProfilePIC from './pages/magang/PICMagang/Profile/Profile';

// ======================================================
// DOSEN (PEMBIMBING & PENGUJI)
// ======================================================

import DosenLayout from './components/Dosen/DosenLayout';
import DashboardDosen from './pages/magang/Dosen/Dashboard/DashboardDosen';
import SPDDosen from './pages/magang/Dosen/SPD/SPDDosen';
import DokumenDosen from './pages/magang/Dosen/Dokumen/DokumenDosen';
import JurnalHarianDosen from './pages/magang/Dosen/JurnalHarian/JurnalHarianDosen';
import DetailJurnalDosen from './pages/magang/Dosen/JurnalHarian/DetailJurnalDosen';
import LogbookDosen from './pages/magang/Dosen/Logbook/LogbookDosen';
import DetailLogbookDosen from './pages/magang/Dosen/Logbook/DetailLogbookDosen';
import BimbinganDosen from './pages/magang/Dosen/Bimbingan/BimbinganDosen';
import DetailBimbinganDosen from './pages/magang/Dosen/Bimbingan/DetailBimbinganDosen';
import LogbookBimbinganDosen from './pages/magang/Dosen/LogbookBimbingan/LogbookBimbinganDosen';
import DetailLogbookBimbinganDosen from './pages/magang/Dosen/LogbookBimbingan/DetailLogbookBimbinganDosen';
import PenilaianDosen from './pages/magang/Dosen/Penilaian/PenilaianDosen';
import ProfileDosen from './pages/magang/Dosen/Profile/ProfileDosen';

// ======================================================
// DOSEN ASISTENSI MENGAJAR (AM)
// ======================================================

import DosenAMLayout from './pages/AM/DosenAM/components/DosenAMLayout';
import DashboardDosenAM from './pages/AM/DosenAM/Dashboard/DashboardDosenAM';
import AktivitasOrientasiObservasi from './pages/AM/DosenAM/AktivitasBimbingan/AktivitasOrientasiObservasi';
import AktivitasPengembanganImplementasi from './pages/AM/DosenAM/AktivitasBimbingan/AktivitasPengembanganImplementasi';
import RiwayatBimbingan from './pages/AM/DosenAM/RiwayatBimbingan/RiwayatBimbingan';
import BookingSPD from './pages/AM/DosenAM/SPD/BookingSPD';
import RiwayatSPD from './pages/AM/DosenAM/SPD/RiwayatSPD';
import ProfileDosenAM from './pages/AM/DosenAM/Profile/ProfileDosenAM';

// ======================================================
// GURU ASISTENSI MENGAJAR (GURU AM)
// ======================================================

import GuruAMLayout from './pages/AM/GuruAM/components/GuruAMLayout';
import DashboardGuruAM from './pages/AM/GuruAM/Dashboard/DashboardGuruAM';
import AktivitasBimbinganGuru from './pages/AM/GuruAM/AktivitasBimbingan/AktivitasBimbingan';
import AktivitasOrientasiObservasiGuru from './pages/AM/GuruAM/AktivitasBimbingan/AktivitasOrientasiObservasi';
import AktivitasPengembanganImplementasiGuru from './pages/AM/GuruAM/AktivitasBimbingan/AktivitasPengembanganImplementasi';
import RiwayatBimbinganGuru from './pages/AM/GuruAM/RiwayatBimbingan/RiwayatBimbingan';

// ======================================================
// DOSEN KKN
// ======================================================

import DosenKKNLayout from './pages/KKN/Dosen/components/DosenKKNLayout';
import DashboardDosenKKN from './pages/KKN/Dosen/Dashboard/DashboardDosenKKN';
import PenempatanKKN from './pages/KKN/Dosen/Penempatan/PenempatanKKN';
import DaftarMahasiswaKKN from './pages/KKN/Dosen/DaftarMahasiswa/DaftarMahasiswaKKN';
import BuktiKunjunganKKN from './pages/KKN/Dosen/BuktiKunjungan/BuktiKunjunganKKN';
import BlogKelompokKKN from './pages/KKN/Dosen/BlogKelompok/BlogKelompokKKN';
import SPDDosenKKN from './pages/KKN/Dosen/SPD/SPDKKN';
import PenilaianKelompokBimbingan from './pages/KKN/Dosen/Penilaian/PenilaianKelompokBimbingan';
import PenilaianKelompokUjian from './pages/KKN/Dosen/Penilaian/PenilaianKelompokUjian';
import ProfileDosenKKN from './pages/KKN/Dosen/Profile/ProfileDosenKKN';

// ======================================================
// MAHASISWA - KKN
// ======================================================

import DashboardKKNMahasiswa from './pages/KKN/mahasiswa/DashboardKKN/Dashboard';
import TempatKKN from './pages/KKN/mahasiswa/TempatKKN/TempatKKN';
import PendampingKKN from './pages/KKN/mahasiswa/PendampingKKN/PendampingKKN';
import DokumenKKN from './pages/KKN/mahasiswa/DokumenKKN/DokumenKKN';
import JurnalKKN from './pages/KKN/mahasiswa/JurnalKKN/JurnalKKN';
import BlogKKN from './pages/KKN/mahasiswa/BlogKKN/BlogKKN';
import PenilaianKKN from './pages/KKN/mahasiswa/PenilaianKKN/PenilaianKKN';

// ======================================================
// MAHASISWA - ASISTENSI MENGAJAR
// ======================================================

import DashboardAMMahasiswa from './pages/AM/mahasiswa/DashboardAM/DashboardAM';
import TempatAM from './pages/AM/mahasiswa/TempatAM/TempatAM';
import PendampingAM from './pages/AM/mahasiswa/PendampingAM/PendampingAM';
import DokumenAM from './pages/AM/mahasiswa/DokumenAM/DokumenAM';
import JurnalHarianAM from './pages/AM/mahasiswa/JurnalHarianAM/JurnalHarianAM';
import UnduhInstrumenAM from './pages/AM/mahasiswa/UnduhInstrumenAM/UnduhInstrumenAM';
import LinkViconAM from './pages/AM/mahasiswa/LinkViconAM/LinkViconAM';
import RuangKolaboratifAM from './pages/AM/mahasiswa/RuangKolaboratifAM/RuangKolaboratifAM';

// ======================================================
// HALAMAN UMUM MAHASISWA
// ======================================================

import PendaftaranProgram from './pages/PendaftaranProgram/PendaftaranProgram';
import Profil from './pages/Profil/Profiuser';

// ======================================================
// HALAMAN UMUM ADMIN
// ======================================================

import ProfilAdmin from './pages/ProfilAdmin/ProfilAdmin';

// ======================================================
// ADMIN - MASTER DATA
// ======================================================

import AdminMasterLayout from './components/layout/adminmaster/AdminMasterLayout';
import MasterMahasiswa from './pages/AdminMaster/Mahasiswa/MasterMahasiswa';
import MasterDosen from './pages/AdminMaster/Dosen/MasterDosen';
import MasterMentor from './pages/AdminMaster/Pendamping/Mentor';
import MasterKepalaDesa from './pages/AdminMaster/Pendamping/KepalaDesa';
import MasterGuru from './pages/AdminMaster/Pendamping/Guru';
import MasterFakultas from './pages/AdminMaster/Akademik/Fakultas';
import MasterJurusan from './pages/AdminMaster/Akademik/Jurusan';
import MasterProdi from './pages/AdminMaster/Akademik/Prodi';
import DataOperator from './pages/AdminMaster/Operator/DataOperator';

// ======================================================
// OPERATOR - MAGANG
// ======================================================

import DashboardAdminMagang from './pages/magang/OperatorMagang/Dashboard/Dashboard';
import PeriodeMagangAdmin from './pages/magang/OperatorMagang/PeriodeMagang/PeriodeMagang';
import TempatMagangAdmin from './pages/magang/OperatorMagang/TempatMagang/TempatMagang';
import PengumumanMagangAdmin from './pages/magang/OperatorMagang/Pengumuman/Pengumuman';
import SPDMagangAdmin from './pages/magang/OperatorMagang/SPDMagang/SPDMagang';
import ManajemenMagangAdmin from './pages/magang/OperatorMagang/ManajemenMagang/ManajemenMagang';
import SetMahasiswa from './pages/magang/OperatorMagang/ManajemenMagang/SetMahasiswa';
import PenilaianMagangAdmin from './pages/magang/OperatorMagang/PenilaianMagang/PenilaianMagang';

import Surat from './pages/magang/OperatorMagang/Surat/Surat';

import JurnalHarian from './pages/magang/OperatorMagang/JurnalHarian/JurnalHarian';
import DetailJurnal from './pages/magang/OperatorMagang/JurnalHarian/DetailJurnal';
import LogbookBimbingan from './pages/magang/OperatorMagang/LogbookBimbingan/LogbookBimbingan';
import DetailLogbookBimbingan from './pages/magang/OperatorMagang/LogbookBimbingan/DetailLogbookBimbingan';
import LogAktivitas from './pages/magang/OperatorMagang/LogAktivitas/LogAktivitas';

import Pengaturan from './pages/magang/OperatorMagang/Pengaturan/Pengaturan';

// ======================================================
// OPERATOR - KKN
// ======================================================

import Dashboard from './pages/KKN/OperatorKKN/Dashboard/Dashboard';
import Periode from './pages/KKN/OperatorKKN/Periode/Periode';
import TambahPeriode from './pages/KKN/OperatorKKN/Periode/TambahPeriode';
import DetailPeriode from './pages/KKN/OperatorKKN/Periode/DetailPeriode';
import PengumumanKKN from './pages/KKN/OperatorKKN/Pengumuman/Pengumuman';

import LayoutDesa from './pages/KKN/OperatorKKN/Periode/DetailDesa/LayoutDesa';
import DetailDesa from './pages/KKN/OperatorKKN/Periode/DetailDesa/DetailDesa';
import Pemetaanprodi from './pages/KKN/OperatorKKN/Periode/DetailDesa/Pemetaanprodi';
import Peserta from './pages/KKN/OperatorKKN/Periode/DetailDesa/Peserta';
import Blog from './pages/KKN/OperatorKKN/Periode/DetailDesa/Blog';
import DokumenKelompokDesa from './pages/KKN/OperatorKKN/Periode/DetailDesa/DokumenKelompok';
import BuktiKunjungan from './pages/KKN/OperatorKKN/Periode/DetailDesa/BuktiKunjungan';
import Nilai from './pages/KKN/OperatorKKN/Periode/DetailDesa/Nilai';

import type { DesaRouteContext } from './pages/KKN/OperatorKKN/Periode/DetailDesa/DesaContext';

import RunningText from './pages/KKN/OperatorKKN/RunningText/RunningText';
import Kabupaten from './pages/KKN/OperatorKKN/Lokasi/Kabupaten';
import Kecamatan from './pages/KKN/OperatorKKN/Lokasi/Kecamatan';
import DesaKelurahan from './pages/KKN/OperatorKKN/Lokasi/DesaKelurahan';
import SPDKKN from './pages/KKN/OperatorKKN/SPD/SPDKKN';

// ======================================================
// ADMIN - ASISTENSI MENGAJAR
// ======================================================

import DashboardAM from './pages/AM/OperatorAM/DashboardAM/Dashboard';

import Sekolah from './pages/AM/OperatorAM/DataSekolah/Sekolah';
import JenisAM from './pages/AM/OperatorAM/MasterAM/JenisAM';
import FlagAM from './pages/AM/OperatorAM/MasterAM/FlagAM';
import PrasyaratAM from './pages/AM/OperatorAM/PrasyaratAM/PrasyaratAM';
import JenisBerkas from './pages/AM/OperatorAM/JenisBerkas/JenisBerkas';
import SuratPerjalanan from './pages/AM/OperatorAM/SuratPerjalanan/SuratPerjalanan';
import PeriodeAM from './pages/AM/OperatorAM/Periode/PeriodeAM';
import DetailPeriodeAM from './pages/AM/OperatorAM/Periode/DetailPeriodeAM.tsx';
import PemetaanSekolah from './pages/AM/OperatorAM/PemetaanSekolah/PemetaanSekolah';
import PengaturanIndikator from './pages/AM/OperatorAM/PengaturanPenilaian/PengaturanIndikator';
import InstrumenPenilaianAM from './pages/AM/OperatorAM/PengaturanPenilaian/InstrumenPenilaian';
import PengumumanAM from './pages/AM/OperatorAM/PengumumanAM/PengumumanAM';
import LogActAM from './pages/AM/OperatorAM/LogActAM/LogActAM';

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
// LAYOUT ADMIN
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
        className={`fixed inset-y-0 left-0 z-30 w-[245px] shrink-0 overflow-hidden transition-transform duration-300 lg:relative lg:inset-auto lg:z-auto lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <SidebarAdmin isOpen={sidebarOpen} program={program} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

        <main className="hide-scrollbar flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-[1500px]">
            <Outlet />
          </div>
        </main>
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

// ======================================================
// KONTROL AKSES DAN ROUTING UTAMA
// ======================================================

function AppContent() {
  const location = useLocation();

  const userRole = sessionStorage.getItem('user-role');
  const operatorProgram =
    sessionStorage.getItem('operator-program') ||
    sessionStorage.getItem('admin-program');
  const path = location.pathname.toLowerCase();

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

  // ====================================================
  // LOGIN DAN HALAMAN AWAL
  // ====================================================

  if (path === '/' || path === '/login') {
    if (userRole === 'mahasiswa') {
      return <Navigate to="/pendaftaran-program" replace />;
    }

    if (userRole === 'admin') {
      return <Navigate to="/admin/master-data/operator" replace />;
    }

    if (userRole === 'operator') {
      return <Navigate to={operatorDashboard} replace />;
    }

    if (userRole === 'pic_magang' || userRole === 'kejur') {
      return <Navigate to="/magang/pic/dashboard" replace />;
    }

    if (userRole === 'dosen' || userRole === 'dosen_magang') {
      return <Navigate to="/magang/dosen/dashboard" replace />;
    }

    if (userRole === 'dosen_am') {
      return <Navigate to="/am/dosen/dashboard" replace />;
    }

    if (userRole === 'dosen_kkn') {
      return <Navigate to="/kkn/dosen/dashboard" replace />;
    }

    if (userRole === 'guru_am') {
      return <Navigate to="/am/guru/dashboard" replace />;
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
      <Navigate
        to={
          userRole === 'admin'
            ? '/admin/master-data/operator'
            : userRole === 'operator'
              ? operatorDashboard
              : userRole === 'pic_magang' || userRole === 'kejur'
                ? '/magang/pic/dashboard'
                : userRole === 'dosen' || userRole === 'dosen_magang'
                  ? '/magang/dosen/dashboard'
                  : userRole === 'dosen_am'
                    ? '/am/dosen/dashboard'
                    : userRole === 'dosen_kkn'
                      ? '/kkn/dosen/dashboard'
                      : userRole === 'guru_am'
                        ? '/am/guru/dashboard'
                        : '/login'
        }
        replace
      />
    );
  }

  // ====================================================
  // ROUTING ADMIN (MASTER DATA)
  // ====================================================

  if (path.startsWith('/admin/master-data') || path === '/admin' || path === '/admin/') {
    if (userRole !== 'admin') {
      return <Navigate to="/login" replace />;
    }

    return (
      <Routes>
        <Route path="/admin/master-data" element={<AdminMasterLayout />}>
          <Route
            index
            element={<Navigate to="/admin/master-data/operator" replace />}
          />
          <Route path="operator" element={<DataOperator />} />
          <Route path="data-operator" element={<DataOperator />} />
          <Route path="mahasiswa" element={<MasterMahasiswa />} />
          <Route path="dosen" element={<MasterDosen />} />
          <Route path="pendamping/mentor" element={<MasterMentor />} />
          <Route path="pendamping/kepala-desa" element={<MasterKepalaDesa />} />
          <Route path="pendamping/guru" element={<MasterGuru />} />
          <Route
            path="pendamping"
            element={<Navigate to="/admin/master-data/pendamping/mentor" replace />}
          />
          <Route
            path="pembimbing"
            element={<Navigate to="/admin/master-data/pendamping/mentor" replace />}
          />
          <Route path="mentor" element={<MasterMentor />} />
          <Route path="kepala-desa" element={<MasterKepalaDesa />} />
          <Route path="guru" element={<MasterGuru />} />
          <Route path="akademik/fakultas" element={<MasterFakultas />} />
          <Route path="akademik/jurusan" element={<MasterJurusan />} />
          <Route path="akademik/prodi" element={<MasterProdi />} />
          <Route path="fakultas" element={<MasterFakultas />} />
          <Route path="jurusan" element={<MasterJurusan />} />
          <Route path="prodi" element={<MasterProdi />} />
          <Route
            path="akademik"
            element={<Navigate to="/admin/master-data/fakultas" replace />}
          />
          <Route
            path="*"
            element={<Navigate to="/admin/master-data/operator" replace />}
          />
        </Route>
        <Route path="/admin" element={<AdminMasterLayout />}>
          <Route
            index
            element={<Navigate to="/admin/master-data/operator" replace />}
          />
          <Route
            path="master-data"
            element={<Navigate to="/admin/master-data/operator" replace />}
          />
          <Route path="data-operator" element={<DataOperator />} />
          <Route path="operator" element={<DataOperator />} />
        </Route>
        <Route
          path="*"
          element={<Navigate to="/admin/master-data/operator" replace />}
        />
      </Routes>
    );
  }

  // ====================================================
  // ROUTING OPERATOR (MAGANG, KKN, AM) & ALIASES
  // ====================================================

  if (path.startsWith('/operator') || path.startsWith('/admin')) {
    if (userRole !== 'operator' && userRole !== 'admin') {
      return <Navigate to="/login" replace />;
    }

    // Jika Admin Master Data mencoba mengakses halaman operator, arahkan ke master data
    if (userRole === 'admin') {
      return <Navigate to="/admin/master-data/operator" replace />;
    }

    if (!isOperatorProgramValid) {
      sessionStorage.removeItem('user-role');
      sessionStorage.removeItem('user-email');
      sessionStorage.removeItem('operator-program');
      sessionStorage.removeItem('admin-program');

      return <Navigate to="/login" replace />;
    }

    // Operator hanya boleh mengakses programnya sendiri.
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
        {/* ============================================== */}
        {/* OPERATOR MAGANG */}
        {/* ============================================== */}

        {/* Path /operator/magang */}
        <Route path="/operator/magang" element={<AdminMagangLayout />}>
          <Route
            index
            element={<Navigate to="/operator/magang/dashboard" replace />}
          />
          <Route path="dashboard" element={<DashboardAdminMagang />} />
          <Route path="profil" element={<ProfilAdmin />} />

          <Route path="periode" element={<PeriodeMagangAdmin program="magang" />} />
          <Route path="tempat-magang" element={<TempatMagangAdmin />} />
          <Route path="manajemen" element={<ManajemenMagangAdmin />} />
          <Route path="set-mahasiswa" element={<SetMahasiswa />} />

          <Route path="penilaian" element={<PenilaianMagangAdmin />} />
          <Route path="spd" element={<SPDMagangAdmin />} />
          <Route path="pengumuman" element={<PengumumanMagangAdmin />} />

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
            element={<Navigate to="/operator/magang/dashboard" replace />}
          />
        </Route>

        {/* Alias legacy /admin/magang */}
        <Route path="/admin/magang" element={<AdminMagangLayout />}>
          <Route
            index
            element={<Navigate to="/operator/magang/dashboard" replace />}
          />
          <Route path="dashboard" element={<DashboardAdminMagang />} />
          <Route path="profil" element={<ProfilAdmin />} />

          <Route path="periode" element={<PeriodeMagangAdmin program="magang" />} />
          <Route path="tempat-magang" element={<TempatMagangAdmin />} />
          <Route path="manajemen" element={<ManajemenMagangAdmin />} />
          <Route path="set-mahasiswa" element={<SetMahasiswa />} />

          <Route path="penilaian" element={<PenilaianMagangAdmin />} />
          <Route path="spd" element={<SPDMagangAdmin />} />
          <Route path="pengumuman" element={<PengumumanMagangAdmin />} />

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
            element={<Navigate to="/operator/magang/dashboard" replace />}
          />
        </Route>

        {/* ============================================== */}
        {/* OPERATOR KKN */}
        {/* ============================================== */}

        {/* Path /operator/kkn */}
        <Route path="/operator/kkn" element={<AdminKKNLayout />}>
          <Route
            index
            element={<Navigate to="/operator/kkn/dashboard" replace />}
          />
          <Route path="profil" element={<ProfilAdmin />} />

          <Route path="dashboard" element={<Dashboard />} />
          <Route path="periode" element={<Periode />} />
          <Route path="periode/tambah" element={<TambahPeriode />} />
          <Route path="periode/:id" element={<DetailPeriode />} />
          <Route path="spd" element={<SPDKKN />} />
          <Route path="surat-perjalanan-dinas" element={<SPDKKN />} />

          <Route path="pengumuman" element={<PengumumanKKN />} />
          <Route path="running-text" element={<RunningText />} />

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
            element={<Navigate to="/operator/kkn/dashboard" replace />}
          />
        </Route>

        {/* Alias legacy /admin/kkn */}
        <Route path="/admin/kkn" element={<AdminKKNLayout />}>
          <Route
            index
            element={<Navigate to="/operator/kkn/dashboard" replace />}
          />
          <Route path="profil" element={<ProfilAdmin />} />

          <Route path="dashboard" element={<Dashboard />} />
          <Route path="periode" element={<Periode />} />
          <Route path="periode/tambah" element={<TambahPeriode />} />
          <Route path="periode/:id" element={<DetailPeriode />} />
          <Route path="spd" element={<SPDKKN />} />
          <Route path="surat-perjalanan-dinas" element={<SPDKKN />} />

          <Route path="pengumuman" element={<PengumumanKKN />} />
          <Route path="running-text" element={<RunningText />} />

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
            element={<Navigate to="/operator/kkn/dashboard" replace />}
          />
        </Route>

        {/* ============================================== */}
        {/* OPERATOR ASISTENSI MENGAJAR */}
        {/* ============================================== */}

        {/* Path /operator/am */}
        <Route path="/operator/am" element={<AdminAMLayout />}>
          <Route
            index
            element={<Navigate to="/operator/am/dashboard" replace />}
          />
          <Route path="dashboard" element={<DashboardAM />} />
          <Route path="profil" element={<ProfilAdmin />} />

          {/* MASTER SEKOLAH */}
          <Route path="sekolah" element={<Sekolah />} />
          <Route path="master-sekolah" element={<Sekolah />} />

          {/* MASTER DATA */}
          <Route path="Jenis-Asistensi-Mengajar" element={<JenisAM />} />
          <Route path="Flag-Jenis-Asistensi-Mengajar" element={<FlagAM />} />
          <Route
            path="Prasyarat-Asistensi-Mengajar"
            element={<PrasyaratAM />}
          />
          <Route
            path="Jenis-Berkas-Asistensi-Mengajar"
            element={<JenisBerkas />}
          />
          <Route path="Surat-Perjalanan-Dinas" element={<SuratPerjalanan />} />
          <Route path="spd" element={<SuratPerjalanan />} />
          <Route path="surat-perjalanan-dinas" element={<SuratPerjalanan />} />
          <Route path="periode-asistensi-mengajar" element={<PeriodeAM />} />
          <Route
            path="periode-asistensi-mengajar/:id"
            element={<DetailPeriodeAM />}
          />
          <Route path="Pemetaan-Sekolah" element={<PemetaanSekolah />} />
          <Route
            path="pengaturan-penilaian/indikator"
            element={<PengaturanIndikator />}
          />
          <Route
            path="pengaturan-penilaian/instrumen"
            element={<InstrumenPenilaianAM />}
          />

          {/* PENGATURAN */}
          <Route
            path="pengumuman-asistensi-mengajar"
            element={<PengumumanAM />}
          />
          <Route path="log-activity" element={<LogActAM />} />

          <Route
            path="*"
            element={<Navigate to="/operator/am/dashboard" replace />}
          />
        </Route>

        {/* Alias legacy /admin/am */}
        <Route path="/admin/am" element={<AdminAMLayout />}>
          <Route
            index
            element={<Navigate to="/operator/am/dashboard" replace />}
          />
          <Route path="dashboard" element={<DashboardAM />} />
          <Route path="profil" element={<ProfilAdmin />} />

          {/* MASTER SEKOLAH */}
          <Route path="sekolah" element={<Sekolah />} />
          <Route path="master-sekolah" element={<Sekolah />} />

          <Route path="Jenis-Asistensi-Mengajar" element={<JenisAM />} />
          <Route path="Flag-Jenis-Asistensi-Mengajar" element={<FlagAM />} />
          <Route
            path="Prasyarat-Asistensi-Mengajar"
            element={<PrasyaratAM />}
          />
          <Route
            path="Jenis-Berkas-Asistensi-Mengajar"
            element={<JenisBerkas />}
          />
          <Route path="Surat-Perjalanan-Dinas" element={<SuratPerjalanan />} />
          <Route path="spd" element={<SuratPerjalanan />} />
          <Route path="surat-perjalanan-dinas" element={<SuratPerjalanan />} />
          <Route path="periode-asistensi-mengajar" element={<PeriodeAM />} />
          <Route
            path="periode-asistensi-mengajar/:id"
            element={<DetailPeriodeAM />}
          />
          <Route path="Pemetaan-Sekolah" element={<PemetaanSekolah />} />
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
          <Route path="log-activity" element={<LogActAM />} />

          <Route
            path="*"
            element={<Navigate to="/operator/am/dashboard" replace />}
          />
        </Route>

        {/* REDIRECT OPERATOR */}
        <Route
          path="/operator"
          element={<Navigate to={operatorDashboard} replace />}
        />
        <Route
          path="/operator/dashboard"
          element={<Navigate to={operatorDashboard} replace />}
        />
        <Route
          path="/admin"
          element={<Navigate to={operatorDashboard} replace />}
        />
        <Route
          path="/admin/dashboard"
          element={<Navigate to={operatorDashboard} replace />}
        />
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
      if (userRole === 'admin') {
        return <Navigate to="/admin/master-data/operator" replace />;
      }
      if (userRole === 'operator') {
        return <Navigate to={operatorDashboard} replace />;
      }
      if (userRole === 'dosen' || userRole === 'dosen_magang') {
        return <Navigate to="/magang/dosen/dashboard" replace />;
      }
      if (userRole === 'dosen_am') {
        return <Navigate to="/am/dosen/dashboard" replace />;
      }
      if (userRole === 'dosen_kkn') {
        return <Navigate to="/kkn/dosen/dashboard" replace />;
      }
      if (userRole === 'guru_am') {
        return <Navigate to="/am/guru/dashboard" replace />;
      }
      if (userRole === 'mahasiswa') {
        return <Navigate to="/magang/mahasiswa/dashboard" replace />;
      }
      return <Navigate to="/login" replace />;
    }

    // Redirect legacy /magang/kejur paths to /magang/pic/dashboard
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
          <Route path="data-mentor" element={<Mentor />} />
          <Route path="surat-perjalanan-dinas" element={<SPDPIC />} />
          <Route path="manajemen" element={<ManajemenMagangPIC />} />
          <Route path="manajemen-magang" element={<ManajemenMagangPIC />} />
          <Route path="penilaian" element={<PenilaianMagangPIC />} />
          <Route path="penilaian-magang" element={<PenilaianMagangPIC />} />
          <Route
            path="manajemen-penilaian"
            element={<PenilaianMagangPIC />}
          />
          <Route path="dokumen" element={<DokumenPIC />} />
          <Route path="jurnal-harian" element={<JurnalHarianPIC />} />
          <Route
            path="jurnal-harian/:nim"
            element={<DetailJurnalPIC />}
          />
          <Route
            path="logbook-bimbingan"
            element={<LogbookBimbinganPIC />}
          />
          <Route
            path="logbook-bimbingan/:nim"
            element={<DetailLogbookBimbinganPIC />}
          />
          <Route
            path="logbook"
            element={<LogbookBimbinganPIC />}
          />
          <Route
            path="logbook/:nim"
            element={<DetailLogbookBimbinganPIC />}
          />
          <Route
            path="bimbingan"
            element={<LogbookBimbinganPIC />}
          />
          <Route
            path="bimbingan/:nim"
            element={<DetailLogbookBimbinganPIC />}
          />
          <Route path="profile" element={<ProfilePIC />} />
          <Route path="profil" element={<ProfilePIC />} />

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
  // ROUTING DOSEN MAGANG (PEMBIMBING & PENGUJI)
  // ====================================================

  if (path.startsWith('/magang/dosen') || path.startsWith('/dosen')) {
    const isDosen = userRole === 'dosen' || userRole === 'dosen_magang';

    // 1. HALAMAN LOGIN DOSEN (LOGIN E-GANESHA)
    if (path === '/magang/dosen/login' || path === '/dosen/login') {
      if (isDosen) {
        return <Navigate to="/magang/dosen/dashboard" replace />;
      }
      return <Login />;
    }

    // 2. PROTEKSI AKSES: JIKA BELUM LOGIN, ARAHKAN KE LOGIN E-GANESHA
    if (!isDosen) {
      if (userRole === 'admin') {
        return <Navigate to="/admin/master-data/operator" replace />;
      }
      if (userRole === 'operator') {
        return <Navigate to={operatorDashboard} replace />;
      }
      if (userRole === 'pic_magang' || userRole === 'kejur') {
        return <Navigate to="/magang/pic/dashboard" replace />;
      }
      if (userRole === 'dosen_am') {
        return <Navigate to="/am/dosen/dashboard" replace />;
      }
      if (userRole === 'dosen_kkn') {
        return <Navigate to="/kkn/dosen/dashboard" replace />;
      }
      if (userRole === 'guru_am') {
        return <Navigate to="/am/guru/dashboard" replace />;
      }
      if (userRole === 'mahasiswa') {
        return <Navigate to="/magang/mahasiswa/dashboard" replace />;
      }
      return <Navigate to="/login" replace />;
    }

    // 3. ROUTE TERAUTENTIKASI DOSEN
    return (
      <Routes>
        <Route path="/magang/dosen" element={<DosenLayout />}>
          <Route
            index
            element={<Navigate to="/magang/dosen/dashboard" replace />}
          />
          <Route path="dashboard" element={<DashboardDosen />} />
          <Route path="surat-perjalanan-dinas" element={<SPDDosen />} />
          <Route path="penilaian" element={<PenilaianDosen />} />
          <Route path="dokumen" element={<DokumenDosen />} />
          <Route path="jurnal-harian" element={<JurnalHarianDosen />} />
          <Route path="jurnal-harian/:nim" element={<DetailJurnalDosen />} />
          <Route path="logbook" element={<LogbookDosen />} />
          <Route path="logbook/:nim" element={<DetailLogbookDosen />} />
          <Route path="bimbingan" element={<BimbinganDosen />} />
          <Route path="bimbingan/:nim" element={<DetailBimbinganDosen />} />
          <Route path="logbook-bimbingan" element={<LogbookBimbinganDosen />} />
          <Route path="logbook-bimbingan/:nim" element={<DetailLogbookBimbinganDosen />} />
          <Route path="profile" element={<ProfileDosen />} />
          <Route path="profil" element={<ProfileDosen />} />
          <Route
            path="*"
            element={<Navigate to="/magang/dosen/dashboard" replace />}
          />
        </Route>

        {/* Alias rute /dosen/* */}
        <Route path="/dosen" element={<DosenLayout />}>
          <Route
            index
            element={<Navigate to="/magang/dosen/dashboard" replace />}
          />
          <Route path="dashboard" element={<DashboardDosen />} />
          <Route path="surat-perjalanan-dinas" element={<SPDDosen />} />
          <Route path="penilaian" element={<PenilaianDosen />} />
          <Route path="dokumen" element={<DokumenDosen />} />
          <Route path="jurnal-harian" element={<JurnalHarianDosen />} />
          <Route path="jurnal-harian/:nim" element={<DetailJurnalDosen />} />
          <Route path="logbook" element={<LogbookDosen />} />
          <Route path="logbook/:nim" element={<DetailLogbookDosen />} />
          <Route path="bimbingan" element={<BimbinganDosen />} />
          <Route path="bimbingan/:nim" element={<DetailBimbinganDosen />} />
          <Route path="logbook-bimbingan" element={<LogbookBimbinganDosen />} />
          <Route path="logbook-bimbingan/:nim" element={<DetailLogbookBimbinganDosen />} />
          <Route path="profile" element={<ProfileDosen />} />
          <Route path="profil" element={<ProfileDosen />} />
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
  // ROUTING DOSEN ASISTENSI MENGAJAR (AM)
  // ====================================================

  if (path.startsWith('/am/dosen')) {
    if (userRole !== 'dosen_am') {
      if (userRole === 'admin') {
        return <Navigate to="/admin/master-data/operator" replace />;
      }
      if (userRole === 'operator') {
        return <Navigate to={operatorDashboard} replace />;
      }
      if (userRole === 'pic_magang' || userRole === 'kejur') {
        return <Navigate to="/magang/pic/dashboard" replace />;
      }
      if (userRole === 'dosen' || userRole === 'dosen_magang') {
        return <Navigate to="/magang/dosen/dashboard" replace />;
      }
      if (userRole === 'dosen_kkn') {
        return <Navigate to="/kkn/dosen/dashboard" replace />;
      }
      if (userRole === 'guru_am') {
        return <Navigate to="/am/guru/dashboard" replace />;
      }
      if (userRole === 'mahasiswa') {
        return <Navigate to="/magang/mahasiswa/dashboard" replace />;
      }
      return <Navigate to="/login" replace />;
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
            element={<AktivitasOrientasiObservasi />}
          />
          <Route
            path="aktivitas-pengembangan-implementasi"
            element={<AktivitasPengembanganImplementasi />}
          />
          <Route
            path="riwayat-bimbingan"
            element={<RiwayatBimbingan />}
          />
          <Route path="spd/booking" element={<BookingSPD />} />
          <Route path="spd/riwayat" element={<RiwayatSPD />} />
          <Route path="profile" element={<ProfileDosenAM />} />
          <Route path="profil" element={<ProfileDosenAM />} />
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
  // ROUTING GURU ASISTENSI MENGAJAR (GURU AM)
  // ====================================================

  if (path.startsWith('/am/guru')) {
    if (userRole !== 'guru_am') {
      if (userRole === 'admin') {
        return <Navigate to="/admin/master-data/operator" replace />;
      }
      if (userRole === 'operator') {
        return <Navigate to={operatorDashboard} replace />;
      }
      if (userRole === 'pic_magang' || userRole === 'kejur') {
        return <Navigate to="/magang/pic/dashboard" replace />;
      }
      if (userRole === 'dosen' || userRole === 'dosen_magang') {
        return <Navigate to="/magang/dosen/dashboard" replace />;
      }
      if (userRole === 'dosen_am') {
        return <Navigate to="/am/dosen/dashboard" replace />;
      }
      if (userRole === 'dosen_kkn') {
        return <Navigate to="/kkn/dosen/dashboard" replace />;
      }
      if (userRole === 'mahasiswa') {
        return <Navigate to="/magang/mahasiswa/dashboard" replace />;
      }
      return <Navigate to="/login" replace />;
    }

    return (
      <Routes>
        <Route path="/am/guru" element={<GuruAMLayout />}>
          <Route
            index
            element={<Navigate to="/am/guru/dashboard" replace />}
          />
          <Route path="dashboard" element={<DashboardGuruAM />} />
          <Route
            path="aktivitas-bimbingan"
            element={<AktivitasBimbinganGuru />}
          />
          <Route
            path="aktivitas-orientasi-observasi"
            element={<AktivitasOrientasiObservasiGuru />}
          />
          <Route
            path="aktivitas-pengembangan-implementasi"
            element={<AktivitasPengembanganImplementasiGuru />}
          />
          <Route
            path="riwayat-bimbingan"
            element={<RiwayatBimbinganGuru />}
          />
          <Route
            path="*"
            element={<Navigate to="/am/guru/dashboard" replace />}
          />
        </Route>

        <Route
          path="*"
          element={<Navigate to="/am/guru/dashboard" replace />}
        />
      </Routes>
    );
  }

  // ====================================================
  // ROUTING DOSEN KKN
  // ====================================================

  if (path.startsWith('/kkn/dosen')) {
    if (userRole !== 'dosen_kkn') {
      if (userRole === 'admin') {
        return <Navigate to="/admin/master-data/operator" replace />;
      }
      if (userRole === 'operator') {
        return <Navigate to={operatorDashboard} replace />;
      }
      if (userRole === 'pic_magang' || userRole === 'kejur') {
        return <Navigate to="/magang/pic/dashboard" replace />;
      }
      if (userRole === 'dosen' || userRole === 'dosen_magang') {
        return <Navigate to="/magang/dosen/dashboard" replace />;
      }
      if (userRole === 'dosen_am') {
        return <Navigate to="/am/dosen/dashboard" replace />;
      }
      if (userRole === 'guru_am') {
        return <Navigate to="/am/guru/dashboard" replace />;
      }
      if (userRole === 'mahasiswa') {
        return <Navigate to="/kkn/mahasiswa/dashboard" replace />;
      }
      return <Navigate to="/login" replace />;
    }

    return (
      <Routes>
        <Route path="/kkn/dosen" element={<DosenKKNLayout />}>
          <Route
            index
            element={<Navigate to="/kkn/dosen/dashboard" replace />}
          />
          <Route path="dashboard" element={<DashboardDosenKKN />} />
          <Route path="penempatan" element={<PenempatanKKN />} />
          <Route path="daftar-mahasiswa" element={<DaftarMahasiswaKKN />} />
          <Route path="bukti-kunjungan" element={<BuktiKunjunganKKN />} />
          <Route path="blog-kelompok" element={<BlogKelompokKKN />} />
          <Route path="spd" element={<SPDDosenKKN />} />
          <Route
            path="penilaian/bimbingan"
            element={<PenilaianKelompokBimbingan />}
          />
          <Route
            path="penilaian/ujian"
            element={<PenilaianKelompokUjian />}
          />
          <Route path="profile" element={<ProfileDosenKKN />} />
          <Route path="profil" element={<ProfileDosenKKN />} />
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
  // PIC MAGANG, DOSEN MAGANG, DOSEN AM, DOSEN KKN & GURU AM TIDAK BOLEH MENGAKSES HALAMAN ADMIN ATAU MAHASISWA
  // ====================================================

  if (userRole === 'pic_magang' || userRole === 'kejur') {
    return <Navigate to="/magang/pic/dashboard" replace />;
  }

  if (userRole === 'dosen' || userRole === 'dosen_magang') {
    return <Navigate to="/magang/dosen/dashboard" replace />;
  }

  if (userRole === 'dosen_am') {
    return <Navigate to="/am/dosen/dashboard" replace />;
  }

  if (userRole === 'dosen_kkn') {
    return <Navigate to="/kkn/dosen/dashboard" replace />;
  }

  if (userRole === 'guru_am') {
    return <Navigate to="/am/guru/dashboard" replace />;
  }

  // ====================================================
  // ADMIN & OPERATOR TIDAK BOLEH MENGAKSES HALAMAN MAHASISWA
  // ====================================================

  if (
    userRole === 'admin' &&
    (path.startsWith('/magang/') ||
      path.startsWith('/kkn/') ||
      path.startsWith('/am/') ||
      path === '/profil')
  ) {
    return <Navigate to="/admin/master-data/operator" replace />;
  }

  if (
    userRole === 'operator' &&
    (path.startsWith('/magang/') ||
      path.startsWith('/kkn/') ||
      path.startsWith('/am/') ||
      path === '/profil')
  ) {
    return <Navigate to={operatorDashboard} replace />;
  }

  if (userRole !== 'mahasiswa') {
    return <Navigate to="/login" replace />;
  }

  // ====================================================
  // LAYOUT DAN ROUTING MAHASISWA
  // ====================================================

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F8FAFC]">
      <Sidebar isOpen={false} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header onToggleSidebar={() => { }} />

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-[1500px]">
            <Routes>
              {/* ========================================== */}
              {/* MAHASISWA MAGANG */}
              {/* ========================================== */}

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

              <Route
                path="/magang/mahasiswa/jurnal"
                element={<JurnalMagang />}
              />

              {/* ========================================== */}
              {/* MAHASISWA KKN */}
              {/* ========================================== */}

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

              <Route
                path="/kkn/mahasiswa/dokumen-kkn"
                element={<DokumenKKN />}
              />

              <Route path="/kkn/mahasiswa/jurnal" element={<JurnalKKN />} />

              <Route path="/kkn/mahasiswa/blog" element={<BlogKKN />} />

              <Route
                path="/kkn/mahasiswa/penilaian"
                element={<PenilaianKKN />}
              />

              {/* ========================================== */}
              {/* MAHASISWA ASISTENSI MENGAJAR */}
              {/* ========================================== */}

              <Route
                path="/am/mahasiswa"
                element={<Navigate to="/am/mahasiswa/dashboard" replace />}
              />

              <Route
                path="/am/mahasiswa/dashboard"
                element={<DashboardAMMahasiswa />}
              />

              <Route path="/am/mahasiswa/tempat" element={<TempatAM />} />

              <Route
                path="/am/mahasiswa/pendamping"
                element={<PendampingAM />}
              />

              <Route path="/am/mahasiswa/dokumen" element={<DokumenAM />} />

              <Route
                path="/am/mahasiswa/unduh-instrumen"
                element={<UnduhInstrumenAM />}
              />

              <Route path="/am/mahasiswa/jurnal" element={<JurnalHarianAM />} />

              <Route
                path="/am/mahasiswa/link-vicon"
                element={<LinkViconAM />}
              />

              <Route
                path="/am/mahasiswa/ruang-kolaboratif"
                element={<RuangKolaboratifAM />}
              />

              {/* ========================================== */}
              {/* HALAMAN UMUM MAHASISWA */}
              {/* ========================================== */}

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
          </div>
        </main>
      </div>
    </div>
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
