import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Sparkles,
  Compass,
  FileCheck,
  Award,
  BookOpen,
  ChevronRight,
  Clock3,
  User,
  Hash,
  Building,
  Mail,
  Phone,
  MessageSquare,
  School,
  CheckCircle2,
  AlertCircle,
  Eye,
  Briefcase,
  ArrowRight,
  Search,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { INITIAL_STUDENTS_GURU_AM } from '../components/guruAMData';

export interface GuruAMProfileData {
  fullName: string;
  nip: string;
  nuptk: string;
  school: string;
  subject: string;
  email: string;
  phone: string;
  photo: string;
}

export interface GuruAMActivityItem {
  id: number;
  category: 'Jurnal Harian' | 'Perangkat Ajar' | 'Diskusi Pembelajaran' | 'Penilaian';
  icon: LucideIcon;
  iconColor: string;
  description: string;
  detailText: string;
  actorName: string;
  actorNim: string;
  prodi: string;
  time: string;
}

const defaultGuruProfileAM: GuruAMProfileData = {
  fullName: 'Dra. Ni Ketut Sekarini, M.Pd.',
  nip: '197508122003122001',
  nuptk: '4845753655300022',
  school: 'SD Negeri 2 Kalibukbuk',
  subject: 'Guru Kelas / Tematik SD',
  email: 'sekarini.pamong@undiksha.ac.id',
  phone: '081238901234',
  photo: '',
};

const defaultActivitiesGuruAM: GuruAMActivityItem[] = [
  {
    id: 1,
    category: 'Jurnal Harian',
    icon: BookOpen,
    iconColor: '#3569F6',
    description: 'Mengunggah Jurnal Observasi Kultur & Tata Kelola Kelas',
    detailText: 'Mencatat pengamatan kultur kelas, interaksi siswa, dan pengelolaan sarana pembelajaran di SD Negeri 2 Kalibukbuk.',
    actorName: 'dummy40810',
    actorNim: '8100040810',
    prodi: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    time: '25 menit yang lalu',
  },
  {
    id: 2,
    category: 'Perangkat Ajar',
    icon: FileCheck,
    iconColor: '#059669',
    description: 'Mengajukan Draf Modul Ajar Tematik Kurikulum Merdeka',
    detailText: 'Pengajuan draf modul ajar dan media visual pembelajaran tematik muatan IPA & Bahasa Indonesia kelas IV.',
    actorName: 'dummy17965',
    actorNim: '8100017965',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    time: '1 jam yang lalu',
  },
  {
    id: 3,
    category: 'Diskusi Pembelajaran',
    icon: MessageSquare,
    iconColor: '#D97706',
    description: 'Konsultasi Praktik Mengajar Terbimbing',
    detailText: 'Diskusi persiapan alokasi waktu apersepsi dan pengelolaan dinamika kelompok belajar siswa inklusif.',
    actorName: 'dummy20286',
    actorNim: '8100020286',
    prodi: 'Pendidikan Sosiologi (S1)',
    time: '3 jam yang lalu',
  },
  {
    id: 4,
    category: 'Penilaian',
    icon: Award,
    iconColor: '#7C3AED',
    description: 'Guru Pamong Menyelesaikan Penilaian Tahap Observasi',
    detailText: 'Penilaian instrumen observasi awal telah diinput dengan skor 88 dan catatan keaktifan sangat baik.',
    actorName: 'dummy19357',
    actorNim: '8100019357',
    prodi: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    time: 'Kemarin, 14:15 WITA',
  },
  {
    id: 5,
    category: 'Jurnal Harian',
    icon: BookOpen,
    iconColor: '#3569F6',
    description: 'Pembaruan Logbook Harian Praktik Asistensi Mengajar',
    detailText: 'Mendampingi guru pamong dalam evaluasi formatif kuis harian dan penilaian portofolio siswa.',
    actorName: 'dummy16440',
    actorNim: '8100016440',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    time: 'Kemarin, 16:30 WITA',
  },
];

export const DashboardGuruAM: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  // 1. Profil Guru Pamong State (membaca dari localStorage/sessionStorage agar tersinkronisasi)
  const [guru] = useState<GuruAMProfileData>(() => {
    try {
      const savedLocal =
        localStorage.getItem('guru_am_profile') ||
        localStorage.getItem('guru_profile');
      if (savedLocal) return { ...defaultGuruProfileAM, ...JSON.parse(savedLocal) };
    } catch (e) {
      console.error('Gagal membaca data profil guru AM dari localStorage:', e);
    }
    try {
      const savedSession =
        sessionStorage.getItem('guru-profile') ||
        sessionStorage.getItem('user-profile');
      if (savedSession) return { ...defaultGuruProfileAM, ...JSON.parse(savedSession) };
    } catch (e) {
      console.error('Gagal membaca data profil guru AM dari sessionStorage:', e);
    }
    const sessionName = sessionStorage.getItem('user-name');
    if (sessionName) {
      return { ...defaultGuruProfileAM, fullName: sessionName };
    }
    return defaultGuruProfileAM;
  });

  // Info fields untuk kartu biodata guru pamong
  const infoFields = [
    { label: 'NAMA LENGKAP', value: guru.fullName, icon: User },
    { label: 'NIP', value: guru.nip, icon: Hash },
    { label: 'NUPTK', value: guru.nuptk || '-', icon: Hash },
    { label: 'SEKOLAH MITRA', value: guru.school, icon: Building },
    { label: 'MATA PELAJARAN', value: guru.subject, icon: BookOpen },
    { label: 'EMAIL', value: guru.email, icon: Mail },
    { label: 'NO. TELEPON', value: guru.phone, icon: Phone },
  ];

  // Statistik Bimbingan
  const totalMahasiswa = INITIAL_STUDENTS_GURU_AM.length;
  const totalSudahDinilai = INITIAL_STUDENTS_GURU_AM.filter(
    (s) => s.statusPenilaian === 'Sudah Dinilai'
  ).length;
  const totalTagihanLengkap = INITIAL_STUDENTS_GURU_AM.filter(
    (s) => s.statusTagihan === 'Lengkap'
  ).length;

  // Filter daftar mahasiswa
  const filteredStudents = INITIAL_STUDENTS_GURU_AM.filter(
    (s) =>
      s.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.nim.includes(searchTerm) ||
      s.prodi.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1200px] space-y-5">
        {/* ================================================================= */}
        {/* HEADER DASHBOARD                                                 */}
        {/* ================================================================= */}
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Dashboard Guru Asistensi Mengajar
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola dan pantau seluruh kegiatan bimbingan Asistensi Mengajar mahasiswa di satuan pendidikan mitra dengan mudah.
          </p>
        </div>

        {/* ================================================================= */}
        {/* 1. BIODATA / IDENTITAS GURU PAMONG (TANPA TOMBOL EDIT)            */}
        {/* ================================================================= */}
        <section className="rounded-xl border border-blue-300 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <GraduationCap className="h-4 w-4" />
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Biodata Guru Pamong AM
              </h2>
              <p className="text-xs text-slate-400">
                Data profil dan identitas guru pamong pembimbing Asistensi Mengajar di satuan pendidikan mitra.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-stretch">
            {/* Foto Profil Guru Pamong */}
            <div className="flex h-48 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-blue-300 bg-[#E2E8F0] sm:h-auto sm:w-40 md:w-44">
              {guru.photo ? (
                <img
                  src={guru.photo}
                  alt="Foto Guru Pamong"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center text-slate-400">
                  <User className="h-14 w-14 stroke-1 text-slate-400/80" />
                  <span className="mt-1 text-[11px] font-medium text-slate-400">
                    Foto Guru Pamong
                  </span>
                </div>
              )}
            </div>

            {/* Grid Informasi Guru Pamong */}
            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {infoFields.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col justify-center rounded-lg border border-blue-300 bg-white px-4 py-3"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {item.label}
                  </span>
                  <span className="mt-1 break-words text-xs font-bold text-slate-800">
                    {item.value || '-'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 2. AKSES CEPAT MODUL PEMBIMBINGAN GURU PAMONG                    */}
        {/* ================================================================= */}
        <section className="rounded-xl border border-blue-300 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Akses Cepat Modul Pembimbingan Guru Pamong
              </h3>
              <p className="text-xs text-slate-400">
                Pintasan cepat untuk mengakses aktivitas observasi, pengembangan perangkat ajar, riwayat, dan penilaian pamong.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Orientasi & Observasi */}
            <div
              onClick={() => navigate('/am/guru/aktivitas-orientasi-observasi')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/am/guru/aktivitas-orientasi-observasi');
                }
              }}
              className="group flex cursor-pointer items-center justify-between rounded-xl border border-blue-300 bg-white p-4 transition hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <Compass size={17} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600">
                    Orientasi & Observasi
                  </h4>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Review jurnal & observasi kelas
                  </p>
                </div>
              </div>
              <ChevronRight
                size={15}
                className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
            </div>

            {/* Pengembangan & Implementasi */}
            <div
              onClick={() =>
                navigate('/am/guru/aktivitas-pengembangan-implementasi')
              }
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/am/guru/aktivitas-pengembangan-implementasi');
                }
              }}
              className="group flex cursor-pointer items-center justify-between rounded-xl border border-blue-300 bg-white p-4 transition hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <FileCheck size={17} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600">
                    Pengembangan & Implementasi
                  </h4>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Bimbingan modul ajar & proker
                  </p>
                </div>
              </div>
              <ChevronRight
                size={15}
                className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
            </div>

            {/* Riwayat Bimbingan */}
            <div
              onClick={() => navigate('/am/guru/riwayat-bimbingan')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/am/guru/riwayat-bimbingan');
                }
              }}
              className="group flex cursor-pointer items-center justify-between rounded-xl border border-blue-300 bg-white p-4 transition hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <Award size={17} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600">
                    Riwayat & Penilaian
                  </h4>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Input nilai pamong (50%) & tagihan
                  </p>
                </div>
              </div>
              <ChevronRight
                size={15}
                className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
            </div>

            {/* Modul Aktivitas Bimbingan */}
            <div
              onClick={() => navigate('/am/guru/aktivitas-bimbingan')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/am/guru/aktivitas-bimbingan');
                }
              }}
              className="group flex cursor-pointer items-center justify-between rounded-xl border border-blue-300 bg-white p-4 transition hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <BookOpen size={17} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600">
                    Aktivitas Bimbingan
                  </h4>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Rekap bimbingan mahasiswa
                  </p>
                </div>
              </div>
              <ChevronRight
                size={15}
                className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 3. RINGKASAN STATISTIK INFORMASI BIMBINGAN GURU PAMONG            */}
        {/* ================================================================= */}
        <section className="rounded-xl border border-blue-300 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <School className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Ringkasan Statistik & Status Bimbingan
              </h3>
              <p className="text-xs text-slate-400">
                Ringkasan progres mahasiswa bimbingan Asistensi Mengajar di {guru.school}.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
            {/* Stat 1: Total Mahasiswa Bimbingan */}
            <div
              onClick={() => navigate('/am/guru/aktivitas-orientasi-observasi')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/am/guru/aktivitas-orientasi-observasi');
                }
              }}
              className="group flex cursor-pointer flex-col justify-between rounded-xl border border-blue-200 bg-slate-50/60 p-4 transition hover:border-blue-500 hover:bg-blue-50/30 hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-medium text-slate-500">
                    Mahasiswa Bimbingan
                  </span>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-slate-800">
                    {totalMahasiswa}
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <GraduationCap size={18} />
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>{totalMahasiswa} aktif di {guru.school}</span>
                <ArrowRight size={13} className="transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
              </div>
            </div>

            {/* Stat 2: Tahap Orientasi & Observasi */}
            <div
              onClick={() => navigate('/am/guru/aktivitas-orientasi-observasi')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/am/guru/aktivitas-orientasi-observasi');
                }
              }}
              className="group flex cursor-pointer flex-col justify-between rounded-xl border border-blue-200 bg-slate-50/60 p-4 transition hover:border-blue-500 hover:bg-blue-50/30 hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-medium text-slate-500">
                    Orientasi & Observasi
                  </span>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-slate-800">
                    {totalMahasiswa} Selesai
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-600 transition group-hover:bg-purple-600 group-hover:text-white">
                  <Eye size={18} />
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>Observasi kultur & tata kelola</span>
                <ArrowRight size={13} className="transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
              </div>
            </div>

            {/* Stat 3: Pengembangan & Implementasi */}
            <div
              onClick={() =>
                navigate('/am/guru/aktivitas-pengembangan-implementasi')
              }
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/am/guru/aktivitas-pengembangan-implementasi');
                }
              }}
              className="group flex cursor-pointer flex-col justify-between rounded-xl border border-blue-200 bg-slate-50/60 p-4 transition hover:border-blue-500 hover:bg-blue-50/30 hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-medium text-slate-500">
                    Proker & Modul Ajar
                  </span>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-slate-800">
                    4 Disetujui
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
                  <Briefcase size={18} />
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>Perangkat ajar kelas aktif</span>
                <ArrowRight size={13} className="transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
              </div>
            </div>

            {/* Stat 4: Penilaian Pamong Selesai */}
            <div
              onClick={() => navigate('/am/guru/riwayat-bimbingan')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/am/guru/riwayat-bimbingan');
                }
              }}
              className="group flex cursor-pointer flex-col justify-between rounded-xl border border-blue-200 bg-slate-50/60 p-4 transition hover:border-blue-500 hover:bg-blue-50/30 hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-medium text-slate-500">
                    Penilaian Pamong (50%)
                  </span>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-slate-800">
                    {totalSudahDinilai} / {totalMahasiswa}
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600 transition group-hover:bg-amber-600 group-hover:text-white">
                  <CheckCircle2 size={18} />
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>{totalTagihanLengkap} tagihan tuntas lengkap</span>
                <ArrowRight size={13} className="transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 4. DAFTAR MAHASISWA BIMBINGAN ASISTENSI MENGAJAR                  */}
        {/* ================================================================= */}
        <section className="rounded-xl border border-blue-300 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Daftar Mahasiswa Bimbingan di Sekolah Mitra
                </h3>
                <p className="text-xs text-slate-400">
                  Data mahasiswa Asistensi Mengajar yang dibimbing di {guru.school} beserta status penilaian dan tagihan.
                </p>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Cari nama atau NIM..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-blue-200 bg-slate-50/60 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-blue-200">
            <table className="w-full min-w-[700px] border-collapse text-left">
              <thead>
                <tr className="border-b border-blue-200 bg-blue-50/70">
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    NO.
                  </th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    NIM & NAMA MAHASISWA
                  </th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    PROGRAM STUDI
                  </th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    DOSEN PEMBIMBING
                  </th>
                  <th className="px-4 py-3 text-center text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    STATUS PENILAIAN
                  </th>
                  <th className="px-4 py-3 text-center text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    TAGIHAN
                  </th>
                  <th className="px-4 py-3 text-center text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    AKSI
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((item, index) => (
                    <tr
                      key={item.nim}
                      className="transition hover:bg-blue-50/20"
                    >
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {index + 1}
                      </td>

                      <td className="px-4 py-3">
                        <span className="block text-xs font-bold text-slate-800">
                          {item.nama}
                        </span>
                        <span className="block text-[11px] font-medium text-blue-600">
                          NIM: {item.nim}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-xs text-slate-600">
                        {item.prodi}
                      </td>

                      <td className="px-4 py-3 text-xs text-slate-600">
                        {item.pembimbing}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            item.statusPenilaian === 'Sudah Dinilai'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {item.statusPenilaian}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            item.statusTagihan === 'Lengkap'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {item.statusTagihan}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            navigate('/am/guru/aktivitas-orientasi-observasi')
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-blue-600 transition hover:bg-blue-50 hover:border-blue-400"
                        >
                          Bimbing
                          <ChevronRight size={12} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-xs text-slate-400"
                    >
                      Tidak ada mahasiswa bimbingan yang sesuai dengan pencarian.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 5. AKTIVITAS TERBARU MAHASISWA AM                                */}
        {/* ================================================================= */}
        <section className="rounded-xl border border-blue-300 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Clock3 className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Aktivitas Terbaru Mahasiswa Asistensi Mengajar
              </h3>
              <p className="text-xs text-slate-400">
                Riwayat pembaruan jurnal observasi, modul ajar, konsultasi bimbingan, dan evaluasi mahasiswa di sekolah mitra.
              </p>
            </div>
          </div>

          <div className="divide-y divide-blue-100">
            {defaultActivitiesGuruAM.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 p-4 transition hover:bg-[#FCFDFF] sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: `${item.iconColor}15`,
                        color: item.iconColor,
                      }}
                    >
                      <Icon size={18} />
                    </span>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold text-[#172943]">
                          {item.description}
                        </p>
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                          style={{
                            backgroundColor: `${item.iconColor}15`,
                            color: item.iconColor,
                          }}
                        >
                          {item.category}
                        </span>
                      </div>

                      <p className="mt-1 text-[11px] text-[#71819B]">
                        {item.detailText}
                      </p>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[#71819B]">
                        <span className="inline-flex items-center gap-1 font-medium text-[#3569F6]">
                          <User size={12} />
                          {item.actorName} ({item.actorNim})
                        </span>
                        <span className="text-[#D1D5DB]">•</span>
                        <span>{item.prodi}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 self-start text-[11px] text-[#71819B] sm:self-center">
                    <Clock3 size={13} className="text-[#91A4BF]" />
                    <span>{item.time}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default DashboardGuruAM;
