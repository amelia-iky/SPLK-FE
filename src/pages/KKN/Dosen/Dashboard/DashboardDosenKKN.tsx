import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  BookOpen,
  Building,
  Camera,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  GraduationCap,
  Hash,
  History,
  Mail,
  MapPin,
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

export default function DashboardDosenKKN() {
  const navigate = useNavigate();

  const getInitialDosenKKNProfile = (): DosenKKNProfile => {
    try {
      const savedLocal = localStorage.getItem('dosen_kkn_profile');
      if (savedLocal) {
        return { ...DEFAULT_DOSEN_KKN_PROFILE, ...JSON.parse(savedLocal) };
      }
    } catch {
      // abaikan error localStorage
    }
    try {
      const savedSession =
        sessionStorage.getItem('dosen-kkn-profile') ||
        sessionStorage.getItem('dosen-profile');
      if (savedSession) {
        return { ...DEFAULT_DOSEN_KKN_PROFILE, ...JSON.parse(savedSession) };
      }
    } catch {
      // abaikan error sessionStorage
    }
    return DEFAULT_DOSEN_KKN_PROFILE;
  };

  const [dosen, setDosen] = useState<DosenKKNProfile>(
    getInitialDosenKKNProfile,
  );
  const [activities, setActivities] = useState<DosenKKNActivityItem[]>([]);

  useEffect(() => {
    void (async () => {
      try {
        const [me, daftarRes] = await Promise.all([
          authService.getMe().catch(() => null),
          pendaftaranService
            .list({ jenis_program: 'kkn', limit: 20 })
            .catch(() => null),
        ]);
        if (me) {
          setDosen((prev) => ({
            ...prev,
            fullName:
              prev.fullName && prev.fullName !== '-'
                ? prev.fullName
                : me.username,
            email: prev.email && prev.email !== '-' ? prev.email : me.email,
          }));
        }
        if (daftarRes) {
          const collected: DosenKKNActivityItem[] = [];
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
                  prodi: 'KKN',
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
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full space-y-5">
        {/* ================================================================= */}
        {/* HEADER DASHBOARD                                                 */}
        {/* ================================================================= */}
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Dashboard Dosen KKN
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola dan pantau seluruh kegiatan bimbingan KKN mahasiswa di desa
            penempatan dengan mudah.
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
                Biodata Dosen Pembimbing KKN
              </h2>
              <p className="text-xs text-slate-400">
                Data profil dan identitas akademik dosen pembimbing Kuliah Kerja
                Nyata.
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
        {/* 2. AKSES CEPAT MODUL PEMBIMBINGAN KKN                            */}
        {/* ================================================================= */}
        <section className="rounded-xl border border-blue-300 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#172943]">
                Akses Cepat Modul Pembimbingan KKN
              </h3>
              <p className="text-xs text-slate-400">
                Pintasan cepat untuk mengakses informasi penempatan, logbook,
                bukti kunjungan, dan penilaian.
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
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-[#3569F6] group-hover:text-white">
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
              <ChevronRight
                size={15}
                className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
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
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-[#3569F6] group-hover:text-white">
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
              <ChevronRight
                size={15}
                className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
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
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-[#3569F6] group-hover:text-white">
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
              <ChevronRight
                size={15}
                className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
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
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-[#3569F6] group-hover:text-white">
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
              <ChevronRight
                size={15}
                className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600"
              />
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 3. AKTIVITAS TERBARU MAHASISWA KKN DESA BAKAS (TANPA FILTER)      */}
        {/* ================================================================= */}
        <section className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-[#E1E9F5] px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-[#172943]">
                Aktivitas Terbaru
              </h2>
              <p className="mt-1 text-[11px] text-[#71819B]">
                Riwayat pembaruan jurnal harian, publikasi blog kegiatan,
                supervisi dosen, dan progres evaluasi KKN.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/kkn/dosen/bukti-kunjungan')}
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
                Aktivitas mahasiswa bimbingan KKN akan ditampilkan di sini
                setelah tercatat dalam sistem.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
