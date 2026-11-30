import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  UserCheck,
  Mail,
  Phone,
  BookOpen,
  Building,
  Hash,
  Pencil,
  Users,
  Building2,
  UserRoundCheck,
  ClipboardCheck,
  TrendingUp,
  Clock3,
  FileUp,
  RefreshCw,
  MessageSquareQuote,
  FileCheck,
  ArrowRight,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

// ============================================================================
// TYPES & DATA
// ============================================================================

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

const defaultActivities: ActivityItem[] = [
  {
    id: 1,
    icon: BookOpen,
    iconColor: '#3569F6',
    description: 'Mahasiswa mengunggah entri jurnal harian ke-18',
    actorName: 'Amelia Rizky Yuniar (Sistem Informasi)',
    actorRole: 'Mahasiswa Magang',
    time: '12 menit yang lalu',
  },
  {
    id: 2,
    icon: ClipboardCheck,
    iconColor: '#0D9488',
    description: 'Mentor mitra mengirimkan evaluasi tengah periode (Mid-term Evaluation)',
    actorName: 'Gede Arya Swastika, S.T. (UPA TIK Undiksha)',
    actorRole: 'Mentor Lapangan',
    time: '45 menit yang lalu',
  },
  {
    id: 3,
    icon: FileUp,
    iconColor: '#7C3AED',
    description: 'Mahasiswa mengunggah dokumen logbook mingguan ke-4 yang telah divalidasi',
    actorName: 'Made Jyotisa Yogiswari (Sistem Informasi)',
    actorRole: 'Mahasiswa Magang',
    time: '2 jam yang lalu',
  },
  {
    id: 4,
    icon: RefreshCw,
    iconColor: '#D97706',
    description: 'Pembaruan status mahasiswa magang dari Aktif ke Tahap Penyusunan Laporan',
    actorName: 'Luh Putu Amaragita Tiarni Wicaya',
    actorRole: 'Mahasiswa Magang',
    time: '4 jam yang lalu',
  },
  {
    id: 5,
    icon: MessageSquareQuote,
    iconColor: '#2563EB',
    description: 'Pengajuan sesi konsultasi bimbingan laporan akhir magang bab 3 & 4',
    actorName: 'Nazwa Kayla Saputra (Sistem Informasi)',
    actorRole: 'Mahasiswa Magang',
    time: 'Kemarin, 16:20',
  },
  {
    id: 6,
    icon: FileCheck,
    iconColor: '#059669',
    description: 'Pengumpulan draf laporan akhir magang lengkap beserta lampiran surat mitra',
    actorName: 'I Gusti Ayu Isyana Ariprabha (Sistem Informasi)',
    actorRole: 'Mahasiswa Magang',
    time: '2 hari yang lalu',
  },
];

// ============================================================================
// MAIN COMPONENT (SINGLE FILE PIC MAGANG DASHBOARD)
// ============================================================================

export default function Dashboard() {
  const pic = {
    fullName: 'Dr. I Gede Made Karma, S.Pd., M.Kom.',
    nipNidn: '198503122008121002 / 0012038501',
    faculty: 'Fakultas Teknik dan Kejuruan',
    studyProgram: 'Pendidikan Teknik Informatika (S1)',
    email: 'made.karma@undiksha.ac.id',
    phone: '081234567890',
    photo: null,
  };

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
      value: 128,
      description: 'Mahasiswa magang terdaftar',
      icon: Users,
      color: '#3569F6',
      badge: '+12% periode ini',
    },
    {
      title: 'Total Mentor Mitra',
      value: 34,
      description: 'Mentor dari 28 mitra instansi',
      icon: UserRoundCheck,
      color: '#0D9488',
      badge: '28 Mitra Aktif',
    },
    {
      title: 'Mahasiswa Aktif',
      value: 112,
      description: 'Sedang melaksanakan magang',
      icon: Building2,
      color: '#7C3AED',
      badge: 'Aktif Berjalan',
    },
    {
      title: 'Program Selesai',
      value: 16,
      description: 'Penilaian & laporan selesai',
      icon: ClipboardCheck,
      color: '#D97706',
      badge: 'Tuntas',
    },
  ];

  return (
    <div className="min-h-full bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1500px] space-y-6">
        {/* ================================================================= */}
        {/* 1. HEADER DASHBOARD                                              */}
        {/* ================================================================= */}
        <header>
          <div className="mb-2 flex items-center gap-2">
            <LayoutDashboard size={20} className="text-[#3569F6]" />
            <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943] sm:text-2xl">
              Dashboard PIC Magang
            </h1>
          </div>

          <p className="max-w-2xl text-xs leading-5 text-[#71819B] sm:text-[13px]">
            Kelola dan pantau seluruh data, progres pelaksanaan, dan aktivitas pengelolaan program magang.
          </p>
        </header>

        {/* ================================================================= */}
        {/* 2. BIODATA PIC MAGANG                                            */}
        {/* ================================================================= */}
        <section className="rounded-xl border border-[#B8CCFF] bg-white p-5 shadow-[0_2px_5px_rgba(31,52,80,0.03)] sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                <UserCheck size={18} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-[#172943]">
                  Biodata PIC Magang
                </h2>
                <p className="mt-0.5 text-xs text-[#71819B]">
                  Informasi profil dan identitas penanggung jawab program magang.
                </p>
              </div>
            </div>

            <Link
              to="/magang/pic/profile"
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#B8CCFF] bg-white px-3 py-1.5 text-xs font-semibold text-[#3569F6] transition hover:bg-blue-50 sm:self-auto"
            >
              <Pencil size={13} />
              Edit Profil
            </Link>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-stretch">
            {/* Kolom Foto Profil */}
            <div className="flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#B8CCFF] bg-[#EEF4FF] sm:h-auto sm:w-40 md:w-44">
              {pic.photo ? (
                <img
                  src={pic.photo}
                  alt="Foto PIC Magang"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center text-[#71819B]">
                  <User size={48} className="stroke-1 text-[#91A4BF]" />
                  <span className="mt-1 text-[11px] font-medium text-[#71819B]">
                    Foto PIC
                  </span>
                </div>
              )}
            </div>

            {/* Grid Field Informasi */}
            <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {infoFields.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col justify-center rounded-lg border border-[#B8CCFF] bg-white px-4 py-2.5 shadow-[0_1px_3px_rgba(31,52,80,0.02)]"
                >
                  <div className="flex items-center gap-1.5">
                    <item.icon size={13} className="text-[#3569F6]" />
                    <span className="text-[10px] font-bold tracking-wider text-[#71819B] uppercase">
                      {item.label}
                    </span>
                  </div>
                  <span className="mt-0.5 truncate text-xs font-bold text-[#172943]">
                    {item.value}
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
          <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="group min-w-0 rounded-xl border border-[#B8CCFF] bg-white p-4 text-left shadow-[0_2px_5px_rgba(31,52,80,0.03)] transition hover:-translate-y-0.5 hover:border-[#3569F6] hover:shadow-md sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium leading-5 text-[#71819B]">
                        {item.title}
                      </p>
                      <p className="mt-2 text-2xl font-bold tracking-tight text-[#172943] sm:text-3xl">
                        {item.value.toLocaleString('id-ID')}
                      </p>
                    </div>

                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: `${item.color}15`,
                        color: item.color,
                      }}
                    >
                      <Icon size={20} />
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EDF1F7] pt-3">
                    <span className="truncate text-[11px] leading-4 text-[#71819B]">
                      {item.description}
                    </span>
                    <span
                      className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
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
        <section className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.03)]">
          <div className="flex items-center justify-between gap-3 border-b border-[#E1E9F5] px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-[#172943]">
                Aktivitas Pengelolaan Magang
              </h2>
              <p className="mt-1 text-[11px] text-[#71819B]">
                Pantau riwayat aktivitas terbaru mahasiswa dan mentor mitra magang.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3569F6]">
              Aktivitas Terkini
              <ArrowRight size={14} />
            </div>
          </div>

          <div className="divide-y divide-[#EDF1F7]">
            {defaultActivities.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 p-4 transition hover:bg-[#FCFDFF] sm:flex-row sm:items-center sm:justify-between"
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
                      <p className="text-xs font-semibold text-[#172943]">
                        {item.description}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#71819B]">
                        <span className="inline-flex items-center gap-1 font-medium text-[#3569F6]">
                          <User size={12} />
                          {item.actorName}
                        </span>
                        <span className="text-[#D1D5DB]">•</span>
                        <span className="rounded-sm bg-[#EEF4FF] px-1.5 py-0.5 text-[10px] font-medium text-[#3569F6]">
                          {item.actorRole}
                        </span>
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
