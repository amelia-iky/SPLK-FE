import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  BookOpen,
  Building,
  Building2,
  ClipboardCheck,
  Clock3,
  GraduationCap,
  Hash,
  History,
  Mail,
  Phone,
  TrendingUp,
  User,
  UserRound,
  UserRoundCheck,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authService, dashboardService } from '../../../../services';
import type { DashboardAdminMagangResponse } from '../../../../types/api';

interface StatItem {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  color: string;
  badge: string;
}

interface ActivityItem {
  id: string | number;
  icon: LucideIcon;
  iconColor: string;
  description: string;
  actorName: string;
  actorRole: string;
  time: string;
}

export default function Dashboard() {
  const defaultPicProfile = {
    fullName: 'Dr. I Gede Made Karma, M.Kom.',
    nipNidn: '197804122005011002',
    faculty: 'Fakultas Teknik dan Kejuruan',
    studyProgram: 'S1 Sistem Informasi',
    email: 'pic.magang@undiksha.ac.id',
    phone: '081234567890',
    photo: null as string | null,
  };

  const getInitialPicProfile = () => {
    try {
      const savedLocal = localStorage.getItem('pic_magang_profile');
      if (savedLocal) return { ...defaultPicProfile, ...JSON.parse(savedLocal) };
    } catch {
      // ignore
    }
    try {
      const savedSession = sessionStorage.getItem('pic-profile');
      if (savedSession) return { ...defaultPicProfile, ...JSON.parse(savedSession) };
    } catch {
      // ignore
    }
    return defaultPicProfile;
  };

  const [pic, setPic] = useState(getInitialPicProfile);
  const [magangStats, setMagangStats] = useState<DashboardAdminMagangResponse | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const [me, mStats] = await Promise.all([
          authService.getMe().catch(() => null),
          dashboardService.getMagangStats().catch(() => null),
        ]);
        if (me) {
          setPic((prev: typeof defaultPicProfile) => ({
            ...prev,
            fullName: prev.fullName && prev.fullName !== '-' ? prev.fullName : me.username,
            email: prev.email && prev.email !== '-' ? prev.email : me.email,
          }));
        }
        if (mStats) {
          setMagangStats(mStats);
        }
      } catch {
        // tetap tampilkan kosong
      }
    })();
  }, []);

  const infoFields = [
    { label: 'NAMA LENGKAP', value: pic.fullName, icon: User },
    { label: 'NIP / NIDN', value: pic.nipNidn, icon: Hash },
    { label: 'PROGRAM STUDI', value: pic.studyProgram, icon: BookOpen },
    { label: 'FAKULTAS', value: pic.faculty, icon: Building },
    { label: 'EMAIL', value: pic.email, icon: Mail },
    { label: 'NO. TELEPON', value: pic.phone, icon: Phone },
  ];

  const stats: StatItem[] = [
    {
      title: 'Total Mahasiswa',
      value: magangStats?.total_mahasiswa ?? 0,
      description: 'Mahasiswa magang terdaftar',
      icon: Users,
      color: '#3569F6',
      badge: 'Terdaftar',
    },
    {
      title: 'Total Mentor Mitra',
      value: magangStats?.total_mentor ?? 0,
      description: `${magangStats?.tempat_aktif ?? 0} tempat aktif`,
      icon: UserRoundCheck,
      color: '#0D9488',
      badge: `${magangStats?.tempat_magang ?? 0} Tempat`,
    },
    {
      title: 'Mahasiswa Aktif',
      value: magangStats?.sedang_melaksanakan_magang ?? 0,
      description: 'Sedang melaksanakan magang',
      icon: Building2,
      color: '#7C3AED',
      badge: 'Aktif Berjalan',
    },
    {
      title: 'Program Selesai',
      value: magangStats?.penilaian_selesai ?? 0,
      description: `${magangStats?.penilaian_belum_selesai ?? 0} belum selesai`,
      icon: ClipboardCheck,
      color: '#D97706',
      badge: `${magangStats?.progres_penilaian_persen ?? '0%'}`,
    },
  ];

  const activities: ActivityItem[] = (magangStats?.aktivitas_terbaru ?? []).map((a) => ({
    id: a.id,
    icon: BookOpen,
    iconColor: '#3569F6',
    description: a.judul || a.deskripsi,
    actorName: a.pengguna,
    actorRole: a.aktivitas || 'Magang',
    time: new Date(a.waktu).toLocaleString('id-ID'),
  }));

  return (
    <div className='px-4 py-6 sm:px-8 sm:py-8'>
      <div className='w-full'>
        <div className='min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7'>
          <div className='w-full space-y-5'>
            {/* ================================================================= */}
            {/* 1. HEADER DASHBOARD                                              */}
            {/* ================================================================= */}
            <div>
              <h1 className='text-[22px] font-bold tracking-[-0.4px] text-[#172943]'>
                Dashboard PIC Magang
              </h1>
              <p className='mt-2 text-[12px] leading-5 text-[#71819B]'>
                Kelola dan pantau seluruh data, progres pelaksanaan, dan aktivitas pengelolaan
                program magang.
              </p>
            </div>

            {/* ================================================================= */}
            {/* 2. BIODATA PIC MAGANG                                            */}
            {/* ================================================================= */}
            <section className='rounded-xl border border-blue-300 bg-white p-6 shadow-sm'>
              <div className='mb-5 flex items-start gap-3'>
                <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600'>
                  <GraduationCap className='h-4 w-4' />
                </div>

                <div>
                  <h2 className='text-sm font-bold text-[#172943]'>Biodata PIC Magang</h2>
                  <p className='text-xs text-slate-400'>
                    Informasi profil dan identitas penanggung jawab program magang.
                  </p>
                </div>
              </div>

              <div className='flex flex-col gap-5 sm:flex-row sm:items-start'>
                {/* Kolom Foto Profil */}
                <div className='mx-auto flex aspect-square h-40 w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-blue-300 bg-[#E2E8F0] sm:mx-0 md:h-44 md:w-44'>
                  {pic.photo ? (
                    <img
                      src={pic.photo}
                      alt='Foto PIC Magang'
                      className='h-full w-full object-cover'
                    />
                  ) : (
                    <div className='flex flex-col items-center text-slate-400'>
                      <User className='h-14 w-14 stroke-1 text-slate-400/80' />
                      <span className='mt-1 text-[11px] font-medium text-slate-400'>Foto PIC</span>
                    </div>
                  )}
                </div>

                {/* Grid Field Informasi */}
                <div className='grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
                  {infoFields.map((item) => (
                    <div
                      key={item.label}
                      className='flex flex-col justify-center rounded-lg border border-blue-300 bg-white px-4 py-3'
                    >
                      <span className='text-[10px] font-bold uppercase tracking-wider text-slate-400'>
                        {item.label}
                      </span>
                      <span className='mt-1 wrap-break-word text-xs font-bold text-slate-800'>
                        {item.value || '-'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ================================================================= */}
            {/* 3. RINGKASAN INFORMASI STATISTIK MAGANG                           */}
            {/* ================================================================= */}
            <section>
              <div className='grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4'>
                {stats.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className='group min-w-0 rounded-xl border border-[#B8CCFF] bg-white p-4 text-left shadow-[0_2px_5px_rgba(31,52,80,0.03)] transition hover:-translate-y-0.5 hover:border-[#3569F6] hover:shadow-md sm:p-5'
                    >
                      <div className='flex items-start justify-between gap-3'>
                        <div className='min-w-0'>
                          <p className='text-xs font-medium leading-5 text-[#71819B]'>
                            {item.title}
                          </p>
                          <p className='mt-2 text-2xl font-bold tracking-tight text-[#172943] sm:text-3xl'>
                            {item.value.toLocaleString('id-ID')}
                          </p>
                        </div>

                        <span
                          className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl'
                          style={{
                            backgroundColor: `${item.color}15`,
                            color: item.color,
                          }}
                        >
                          <Icon size={20} />
                        </span>
                      </div>

                      <div className='mt-4 flex items-center justify-between gap-2 border-t border-[#EDF1F7] pt-3'>
                        <span className='truncate text-[11px] leading-4 text-[#71819B]'>
                          {item.description}
                        </span>
                        <span
                          className='inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold'
                          style={{
                            backgroundColor: `${item.color}12`,
                            color: item.color,
                          }}
                        >
                          <TrendingUp size={11} />
                          {item.badge}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* ================================================================= */}
            {/* 4. AKTIVITAS TERBARU PENGELOLAAN MAGANG                           */}
            {/* ================================================================= */}
            <section className='overflow-hidden rounded-xl border border-[#B8CCFF] bg-white'>
              <div className='flex items-center justify-between gap-3 border-b border-[#E1E9F5] px-5 py-4'>
                <div>
                  <h2 className='text-sm font-bold text-[#172943]'>Aktivitas Terbaru</h2>
                  <p className='mt-1 text-[11px] text-[#71819B]'>
                    Pantau riwayat aktivitas terbaru mahasiswa dan mentor mitra magang.
                  </p>
                </div>

                <Link
                  to='/magang/pic/log-aktivitas'
                  className='inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]'
                >
                  Lihat semua
                  <ArrowRight size={14} />
                </Link>
              </div>

              {activities.length > 0 ? (
                <div className='divide-y divide-[#EDF1F7]'>
                  {activities.map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.id}
                        className='flex items-start gap-3 px-5 py-4 transition hover:bg-[#FAFBFE]'
                      >
                        <span className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#3569F6]'>
                          <Icon size={18} />
                        </span>

                        <div className='min-w-0 flex-1'>
                          <p className='wrap-break-word text-xs font-semibold text-[#273750]'>
                            {item.description}
                          </p>

                          <div className='mt-2 flex flex-wrap items-center gap-x-3 gap-y-1'>
                            <span className='inline-flex items-center gap-1 text-[10px] text-[#91A4BF]'>
                              <UserRound size={12} />
                              {item.actorName} ({item.actorRole})
                            </span>

                            <span className='inline-flex items-center gap-1 text-[10px] text-[#91A4BF]'>
                              <Clock3 size={12} />
                              {item.time}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className='flex min-h-55 flex-col items-center justify-center px-5 py-10 text-center'>
                  <span className='flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3F6FC] text-[#91A4BF]'>
                    <History size={26} />
                  </span>

                  <p className='mt-4 text-sm font-semibold text-[#34445E]'>Belum ada aktivitas</p>

                  <p className='mt-1 max-w-sm text-xs leading-5 text-[#91A4BF]'>
                    Aktivitas pengelolaan magang akan ditampilkan di sini setelah tercatat dalam
                    sistem.
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
