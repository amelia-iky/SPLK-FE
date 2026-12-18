import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  GraduationCap,
  Hash,
  History,
  Mail,
  MessageSquare,
  Phone,
  Sparkles,
  User,
  UserRound,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  authService,
  jurnalService,
  pendaftaranService,
} from '../../../../services';
import { setDummyFallbackStatus } from '../../../../services/api';

export interface DosenProfileData {
  fullName: string;
  nip: string;
  nidn: string;
  faculty: string;
  studyProgram: string;
  email: string;
  phone: string;
  photo: string;
}

export interface DosenActivityItem {
  id: number;
  category: 'Jurnal Harian' | 'Logbook' | 'Bimbingan' | 'Penilaian';
  icon: LucideIcon;
  iconColor: string;
  description: string;
  detailText: string;
  actorName: string;
  actorNim: string;
  prodi: string;
  time: string;
}

const defaultDosenProfile: DosenProfileData = {
  fullName: 'Dr. I Gede Wirawan, S.Kom., M.T.',
  nip: '198205142008121002',
  nidn: '0814058201',
  faculty: 'Fakultas Teknik dan Kejuruan',
  studyProgram: 'S1 Sistem Informasi',
  email: 'wirawan@undiksha.ac.id',
  phone: '081238491029',
  photo: '',
};

// const defaultDosenActivities: DosenActivityItem[] = [
//   {
//     id: 1,
//     category: 'Jurnal Harian',
//     icon: BookOpen,
//     iconColor: '#3569F6',
//     description: 'Mengunggah Jurnal Harian Pelaksanaan Magang',
//     detailText: 'Melakukan deployment modul integrasi API sistem informasi mitra industri.',
//     actorName: 'Amelia Rizky Yuniar',
//     actorNim: '2215100001',
//     prodi: 'S1 Sistem Informasi',
//     time: '15 menit yang lalu',
//   },
//   {
//     id: 2,
//     category: 'Logbook',
//     icon: ClipboardCheck,
//     iconColor: '#059669',
//     description: 'Mengunggah Logbook Mingguan ke-4',
//     detailText: 'Laporan mingguan analisis performa database dan dokumentasi teknis sprint.',
//     actorName: 'Made Jyotisa Yogiswari',
//     actorNim: '2215100014',
//     prodi: 'S1 Sistem Informasi',
//     time: '1 jam yang lalu',
//   },
//   {
//     id: 3,
//     category: 'Bimbingan',
//     icon: MessageSquare,
//     iconColor: '#D97706',
//     description: 'Mengajukan Catatan Konsultasi Bimbingan',
//     detailText: 'Konsultasi persiapan draf laporan akhir magang dan revisi bab pembahasan.',
//     actorName: 'Komang Arya Putra',
//     actorNim: '2215100023',
//     prodi: 'S1 Sistem Informasi',
//     time: '3 jam yang lalu',
//   },
//   {
//     id: 4,
//     category: 'Penilaian',
//     icon: Award,
//     iconColor: '#7C3AED',
//     description: 'Mentor Lapangan Memvalidasi Nilai Magang',
//     detailText:
//       'Nilai kinerja magang telah diinput oleh mentor mitra industri dengan predikat sangat memuaskan.',
//     actorName: 'Ketut Bagus Dananjaya',
//     actorNim: '2215100031',
//     prodi: 'S1 Sistem Informasi',
//     time: 'Kemarin, 14:00 WITA',
//   },
//   {
//     id: 5,
//     category: 'Logbook',
//     icon: ClipboardCheck,
//     iconColor: '#059669',
//     description: 'Pembaruan Logbook Mingguan ke-3',
//     detailText:
//       'Validasi logbook pelaksanaan pengujian sistem bersama tim software quality assurance.',
//     actorName: 'Ni Putu Dian Maharani',
//     actorNim: '2215100040',
//     prodi: 'S1 Sistem Informasi',
//     time: 'Kemarin, 17:30 WITA',
//   },
// ];

export default function DashboardDosen() {
  const navigate = useNavigate();

  const getInitialDosenProfile = (): DosenProfileData => {
    try {
      const savedLocal = localStorage.getItem('dosen_magang_profile');
      if (savedLocal) {
        return { ...defaultDosenProfile, ...JSON.parse(savedLocal) };
      }
    } catch {
      // abaikan error localStorage
    }
    try {
      const savedSession =
        sessionStorage.getItem('dosen-magang-profile') ||
        sessionStorage.getItem('dosen-profile');
      if (savedSession) {
        return { ...defaultDosenProfile, ...JSON.parse(savedSession) };
      }
    } catch {
      // abaikan error sessionStorage
    }
    return defaultDosenProfile;
  };

  const [dosen, setDosen] = useState<DosenProfileData>(getInitialDosenProfile);
  const [activities, setActivities] = useState<DosenActivityItem[]>([]);

  useEffect(() => {
    setDummyFallbackStatus(false);
    void (async () => {
      try {
        const [me, daftarRes] = await Promise.all([
          authService.getMe().catch(() => null),
          pendaftaranService
            .list({ jenis_program: 'magang', limit: 20 })
            .catch(() => null),
        ]);
        if (me) {
          setDosen((prev) => ({
            ...prev,
            fullName: prev.fullName || me.username,
            email: prev.email || me.email,
          }));
        }
        if (daftarRes) {
          const collected: DosenActivityItem[] = [];
          await Promise.all(
            daftarRes.data.slice(0, 5).map(async (item) => {
              const jurnals = await jurnalService
                .list(item.id, { limit: 3 })
                .catch(() => null);
              jurnals?.data.forEach((j) => {
                collected.push({
                  id: j.id,
                  category: 'Jurnal Harian',
                  icon: BookOpen,
                  iconColor: '#3569F6',
                  description: j.judul,
                  detailText: j.isi,
                  actorName: item.nama_mahasiswa,
                  actorNim: item.nim_mahasiswa,
                  prodi: 'Magang',
                  time: j.tanggal.slice(0, 10),
                });
              });
            }),
          );
          setActivities(collected.slice(0, 5));
        }
      } catch {
        // tetap tampilkan kosong
      } finally {
        setDummyFallbackStatus(false);
      }
    })();
  }, []);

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
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <div className="w-full">
        <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
          <div className="w-full space-y-5">
            {/* ================================================================= */}
            {/* HEADER DASHBOARD                                                 */}
            {/* ================================================================= */}
            <div>
              <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
                Dashboard Dosen Magang
              </h1>
              <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
                Kelola dan pantau seluruh kegiatan bimbingan dan pengujian
                mahasiswa program magang dengan mudah.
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
                  <h2 className="text-sm font-bold text-[#172943]">
                    Biodata Dosen Pembimbing & Penguji Magang
                  </h2>
                  <p className="text-xs text-slate-400">
                    Data profil dan identitas akademik dosen pembimbing dan
                    penguji mahasiswa magang industri.
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                {/* Foto Profil Dosen */}
                <div className="mx-auto flex aspect-square h-40 w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-blue-300 bg-[#E2E8F0] sm:mx-0 md:h-44 md:w-44">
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
                      <span className="mt-1 wrap-break-word text-xs font-bold text-slate-800">
                        {item.value || '-'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ================================================================= */}
            {/* 2. AKSES CEPAT MODUL PEMBIMBINGAN MAGANG                         */}
            {/* ================================================================= */}
            <section className="rounded-xl border border-blue-300 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#172943]">
                    Akses Cepat Modul Pembimbingan Magang
                  </h3>
                  <p className="text-xs text-slate-400">
                    Pintasan cepat untuk mengakses jurnal harian, logbook
                    mingguan, konsultasi bimbingan, dan penilaian.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {/* Jurnal Harian */}
                <div
                  onClick={() => navigate('/magang/dosen/jurnal-harian')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate('/magang/dosen/jurnal-harian');
                    }
                  }}
                  className="group flex cursor-pointer items-center justify-between rounded-xl border border-blue-300 bg-white p-4 transition hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-[#3569F6] group-hover:text-white">
                      <BookOpen size={17} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600">
                        Jurnal Harian
                      </h4>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Verifikasi aktivitas harian
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    size={15}
                    className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
                  />
                </div>

                {/* Logbook Mingguan */}
                <div
                  onClick={() => navigate('/magang/dosen/logbook')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate('/magang/dosen/logbook');
                    }
                  }}
                  className="group flex cursor-pointer items-center justify-between rounded-xl border border-blue-300 bg-white p-4 transition hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-[#3569F6] group-hover:text-white">
                      <ClipboardCheck size={17} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600">
                        Logbook Mingguan
                      </h4>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Monitoring laporan berkala
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    size={15}
                    className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
                  />
                </div>

                {/* Bimbingan Magang */}
                <div
                  onClick={() => navigate('/magang/dosen/bimbingan')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate('/magang/dosen/bimbingan');
                    }
                  }}
                  className="group flex cursor-pointer items-center justify-between rounded-xl border border-blue-300 bg-white p-4 transition hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-[#3569F6] group-hover:text-white">
                      <MessageSquare size={17} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600">
                        Bimbingan Magang
                      </h4>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Catatan konsultasi & arahan
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    size={15}
                    className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
                  />
                </div>

                {/* Penilaian Magang */}
                <div
                  onClick={() => navigate('/magang/dosen/penilaian')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate('/magang/dosen/penilaian');
                    }
                  }}
                  className="group flex cursor-pointer items-center justify-between rounded-xl border border-blue-300 bg-white p-4 transition hover:border-blue-500 hover:bg-blue-50/40 hover:shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-[#3569F6] group-hover:text-white">
                      <Award size={17} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600">
                        Penilaian Magang
                      </h4>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Evaluasi pembimbing & penguji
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
            {/* 3. AKTIVITAS TERBARU MAHASISWA MAGANG (TANPA FILTER KATEGORI)     */}
            {/* ================================================================= */}
            <section className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-[#E1E9F5] px-5 py-4">
                <div>
                  <h2 className="text-sm font-bold text-[#172943]">
                    Aktivitas Terbaru
                  </h2>
                  <p className="mt-1 text-[11px] text-[#71819B]">
                    Riwayat pembaruan jurnal harian, logbook mingguan,
                    konsultasi bimbingan, serta aktivitas pengujian &amp;
                    penilaian.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/magang/dosen/jurnal-harian')}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                >
                  Lihat semua
                  <ArrowRight size={14} />
                </button>
              </div>

              {activities.length > 0 ? (
                <div className="divide-y divide-[#EDF1F7]">
                  {activities.map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.id}
                        className="flex items-start gap-3 px-5 py-4 transition hover:bg-[#FAFBFE]"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#3569F6]">
                          <Icon size={18} />
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="wrap-break-word text-xs font-semibold text-[#273750]">
                            {item.description}
                          </p>

                          <p className="mt-1 wrap-break-word text-[11px] leading-5 text-[#71819B]">
                            {item.detailText}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="inline-flex items-center gap-1 text-[10px] text-[#91A4BF]">
                              <UserRound size={12} />
                              {item.actorName} ({item.actorNim})
                            </span>

                            <span className="inline-flex items-center gap-1 text-[10px] text-[#91A4BF]">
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
                <div className="flex min-h-55 flex-col items-center justify-center px-5 py-10 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3F6FC] text-[#91A4BF]">
                    <History size={26} />
                  </span>

                  <p className="mt-4 text-sm font-semibold text-[#34445E]">
                    Belum ada aktivitas
                  </p>

                  <p className="mt-1 max-w-sm text-xs leading-5 text-[#91A4BF]">
                    Aktivitas mahasiswa bimbingan akan ditampilkan di sini
                    setelah tercatat dalam sistem.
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
