import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Sparkles,
  MapPin,
  Camera,
  BookOpen,
  ClipboardCheck,
  ChevronRight,
  Clock3,
  User,
  Hash,
  Building,
  Mail,
  Phone,
  MessageSquare,
  Award,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  DEFAULT_DOSEN_KKN_PROFILE,
  type DosenKKNProfile,
} from '../components/dosenKKNData';

export interface DosenKKNActivityItem {
  id: number;
  category: 'Jurnal Harian' | 'Blog Kelompok' | 'Bukti Kunjungan' | 'Penilaian';
  icon: LucideIcon;
  iconColor: string;
  description: string;
  detailText: string;
  actorName: string;
  actorNim: string;
  prodi: string;
  time: string;
}

const defaultActivitiesKKN: DosenKKNActivityItem[] = [
  {
    id: 1,
    category: 'Jurnal Harian',
    icon: BookOpen,
    iconColor: '#3569F6',
    description: 'Mengunggah Jurnal Harian Pelaksanaan Program Kerja',
    detailText: 'Pendampingan digitalisasi katalog produk kuliner dan kerajinan warga desa.',
    actorName: 'Amelia Rizky Yuniar',
    actorNim: '2215101001',
    prodi: 'Sistem Informasi (S1)',
    time: '25 menit yang lalu',
  },
  {
    id: 2,
    category: 'Blog Kelompok',
    icon: MessageSquare,
    iconColor: '#059669',
    description: 'Mempublikasikan Artikel Blog Dokumentasi Lapangan',
    detailText: 'Artikel mengenai sosialisasi mitigasi dan sanitasi lingkungan Desa Bakas.',
    actorName: 'I Made Aditya Pratama',
    actorNim: '2215101012',
    prodi: 'Sistem Informasi (S1)',
    time: '2 jam yang lalu',
  },
  {
    id: 3,
    category: 'Bukti Kunjungan',
    icon: Camera,
    iconColor: '#D97706',
    description: 'Dosen Mengunggah Dokumentasi Monitoring Lapangan',
    detailText: 'Evaluasi program pojok literasi di SD Negeri Bakas, Banjarangkan.',
    actorName: 'Dr. I Gede Wirawan, S.Kom., M.T.',
    actorNim: '198205142008121002',
    prodi: 'Dosen Pembimbing KKN',
    time: 'Kemarin, 15:30 WITA',
  },
  {
    id: 4,
    category: 'Penilaian',
    icon: Award,
    iconColor: '#7C3AED',
    description: 'Dosen Menyelesaikan Penilaian Laporan Individu',
    detailText: 'Penilaian laporan individu mahasiswa Amelia Rizky Yuniar (Nilai: 91.8).',
    actorName: 'Dr. I Gede Wirawan, S.Kom., M.T.',
    actorNim: '198205142008121002',
    prodi: 'Dosen Pembimbing KKN',
    time: '2 hari yang lalu',
  },
  {
    id: 5,
    category: 'Jurnal Harian',
    icon: BookOpen,
    iconColor: '#3569F6',
    description: 'Pembaruan Logbook Harian Aktivitas Gotong Royong',
    detailText: 'Kerja bakti pembersihan saluran irigasi pertanian bersama masyarakat desa.',
    actorName: 'Mahasiswa Dummy 31249',
    actorNim: '2214101249',
    prodi: 'Hukum dan Kewarganegaraan (S1)',
    time: '2 hari yang lalu',
  },
];

export default function DashboardDosenKKN() {
  const navigate = useNavigate();

  // 1. Profil Dosen State (membaca dari localStorage/sessionStorage agar tersinkronisasi)
  const [dosen] = useState<DosenKKNProfile>(() => {
    try {
      const savedLocal = localStorage.getItem('dosen_kkn_profile');
      if (savedLocal) return { ...DEFAULT_DOSEN_KKN_PROFILE, ...JSON.parse(savedLocal) };
    } catch (e) {
      console.error('Gagal membaca data profil dosen KKN dari localStorage:', e);
    }
    try {
      const savedSession = sessionStorage.getItem('dosen-profile');
      if (savedSession) return { ...DEFAULT_DOSEN_KKN_PROFILE, ...JSON.parse(savedSession) };
    } catch (e) {
      console.error('Gagal membaca data profil dosen KKN dari sessionStorage:', e);
    }
    return DEFAULT_DOSEN_KKN_PROFILE;
  });

  // Info fields untuk kartu biodata dosen
  const infoFields = [
    { label: 'NAMA LENGKAP', value: dosen.fullName, icon: User },
    { label: 'NIP', value: dosen.nip, icon: Hash },
    { label: 'NIDN', value: dosen.nidn || '-', icon: Hash },
    { label: 'PROGRAM STUDI', value: dosen.studyProgram, icon: BookOpen },
    { label: 'FAKULTAS', value: dosen.faculty, icon: Building },
    { label: 'EMAIL', value: dosen.email, icon: Mail },
    { label: 'NO. TELEPON', value: dosen.phone, icon: Phone },
  ];

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1200px] space-y-5">
        {/* ================================================================= */}
        {/* HEADER DASHBOARD                                                 */}
        {/* ================================================================= */}
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Dashboard Dosen KKN
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola dan pantau seluruh kegiatan bimbingan KKN mahasiswa di desa penempatan dengan mudah.
          </p>
        </div>

        {/* ================================================================= */}
        {/* 1. BIODATA / IDENTITAS DOSEN (TANPA TOMBOL EDIT)                  */}
        {/* ================================================================= */}
        <section className="rounded-xl border border-blue-300 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <GraduationCap className="h-4 w-4" />
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Biodata Dosen Pembimbing KKN
              </h2>
              <p className="text-xs text-slate-400">
                Data profil dan identitas akademik dosen pembimbing Kuliah Kerja Nyata.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-stretch">
            {/* Foto Profil Dosen */}
            <div className="flex h-48 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-blue-300 bg-[#E2E8F0] sm:h-auto sm:w-40 md:w-44">
              {dosen.photo ? (
                <img
                  src={dosen.photo}
                  alt="Foto Dosen"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center text-slate-400">
                  <User className="h-14 w-14 stroke-1 text-slate-400/80" />
                  <span className="mt-1 text-[11px] font-medium text-slate-400">
                    Foto Dosen
                  </span>
                </div>
              )}
            </div>

            {/* Grid Informasi Dosen */}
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
        {/* 2. AKSES CEPAT MODUL PEMBIMBINGAN KKN                            */}
        {/* ================================================================= */}
        <section className="rounded-xl border border-blue-300 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Akses Cepat Modul Pembimbingan KKN
              </h3>
              <p className="text-xs text-slate-400">
                Pintasan cepat untuk mengakses informasi penempatan, logbook, bukti kunjungan, dan penilaian.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Info Penempatan */}
            <div
              onClick={() => navigate('/kkn/dosen/penempatan')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/kkn/dosen/penempatan');
                }
              }}
              className="group flex cursor-pointer items-center justify-between rounded-xl border border-blue-300 bg-white p-4 transition hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <MapPin size={17} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600">
                    Info Penempatan
                  </h4>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Desa & koordinator
                  </p>
                </div>
              </div>
              <ChevronRight size={15} className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
            </div>

            {/* Bukti Kunjungan */}
            <div
              onClick={() => navigate('/kkn/dosen/bukti-kunjungan')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/kkn/dosen/bukti-kunjungan');
                }
              }}
              className="group flex cursor-pointer items-center justify-between rounded-xl border border-blue-300 bg-white p-4 transition hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <Camera size={17} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600">
                    Bukti Kunjungan
                  </h4>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Dokumentasi supervisi
                  </p>
                </div>
              </div>
              <ChevronRight size={15} className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
            </div>

            {/* Blog Kelompok */}
            <div
              onClick={() => navigate('/kkn/dosen/blog-kelompok')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/kkn/dosen/blog-kelompok');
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
                    Blog Kelompok
                  </h4>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Publikasi berita desa
                  </p>
                </div>
              </div>
              <ChevronRight size={15} className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
            </div>

            {/* Penilaian KKN */}
            <div
              onClick={() => navigate('/kkn/dosen/penilaian/bimbingan')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate('/kkn/dosen/penilaian/bimbingan');
                }
              }}
              className="group flex cursor-pointer items-center justify-between rounded-xl border border-blue-300 bg-white p-4 transition hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <ClipboardCheck size={17} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600">
                    Penilaian KKN
                  </h4>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Bimbingan & ujian
                  </p>
                </div>
              </div>
              <ChevronRight size={15} className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 3. AKTIVITAS TERBARU MAHASISWA KKN DESA BAKAS (TANPA FILTER)      */}
        {/* ================================================================= */}
        <section className="rounded-xl border border-blue-300 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Clock3 className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                Aktivitas Terbaru Mahasiswa KKN Desa Bakas
              </h3>
              <p className="text-xs text-slate-400">
                Riwayat pembaruan jurnal harian, publikasi blog kegiatan, supervisi dosen, dan progres evaluasi.
              </p>
            </div>
          </div>

          <div className="divide-y divide-blue-100">
            {defaultActivitiesKKN.map((item) => {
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
}
