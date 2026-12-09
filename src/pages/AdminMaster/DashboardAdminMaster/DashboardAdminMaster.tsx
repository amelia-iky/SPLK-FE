import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  GraduationCap,
  History,
  MapPin,
  School,
  ShieldCheck,
  UserRound,
  UserRoundCheck,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState, type ElementType } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardService } from '../../../services';
import type { DashboardStatsResponse } from '../../../types/api';

type StatCardProps = {
  title: string;
  value: number;
  description: string;
  icon: ElementType;
  color: string;
  to: string;
};

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
  to,
}: StatCardProps) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate(to)}
      className="group min-w-0 cursor-pointer rounded-[10px] border border-[#B8CCFF] bg-white p-4 text-left shadow-[0_2px_5px_rgba(31,52,80,0.06)] transition hover:-translate-y-0.5 hover:border-[#3569F6] hover:shadow-md sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium leading-5 text-[#71819B]">
            {title}
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#172943] sm:text-3xl">
            {value.toLocaleString('id-ID')}
          </p>
        </div>

        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{
            backgroundColor: `${color}15`,
            color,
          }}
        >
          <Icon size={20} />
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EDF1F7] pt-2.5">
        <span className="text-[11px] leading-4 text-[#71819B]">
          {description}
        </span>
        <ArrowRight
          size={14}
          className="shrink-0 text-[#91A4BF] transition group-hover:translate-x-1 group-hover:text-[#3569F6]"
        />
      </div>
    </button>
  );
}

const RECENT_ACTIVITIES = [
  {
    id: 1,
    judul: 'Memperbarui Data Operator Program',
    deskripsi:
      'Mengaktifkan akun Operator KKN dan menyesuaikan penugasan program.',
    pengguna: 'Administrator Master Data',
    waktu: '06 Des 2026, 18:40',
    to: '/admin/master-data/operator',
  },
  {
    id: 2,
    judul: 'Sinkronisasi Data Mahasiswa Baru',
    deskripsi:
      'Menambahkan data mahasiswa peserta Asistensi Mengajar, KKN, dan Magang semester ganjil.',
    pengguna: 'Administrator Master Data',
    waktu: '05 Des 2026, 14:20',
    to: '/admin/master-data/mahasiswa',
  },
  {
    id: 3,
    judul: 'Pembaruan Data Fakultas & Prodi',
    deskripsi:
      'Memperbarui daftar program studi aktif pada Fakultas Teknik dan Kejuruan.',
    pengguna: 'Administrator Master Data',
    waktu: '04 Des 2026, 09:15',
    to: '/admin/master-data/prodi',
  },
  {
    id: 4,
    judul: 'Verifikasi Data Dosen Pembimbing',
    deskripsi:
      'Memeriksa kelengkapan NIP dan penugasan pembimbingan akademik mahasiswa.',
    pengguna: 'Administrator Master Data',
    waktu: '03 Des 2026, 16:05',
    to: '/admin/master-data/dosen',
  },
  {
    id: 5,
    judul: 'Penambahan Lokasi Mitra Sekolah & Desa',
    deskripsi:
      'Menambahkan sekolah sasaran Asistensi Mengajar dan lokasi KKN baru.',
    pengguna: 'Administrator Master Data',
    waktu: '02 Des 2026, 11:30',
    to: '/admin/master-data/pendamping/guru',
  },
];

export default function DashboardAdminMaster() {
  const navigate = useNavigate();
  const [limit, setLimit] = useState<number | 'all'>(3);
  const [currentPage, setCurrentPage] = useState(1);
  const [stats, setStats] = useState<DashboardStatsResponse | null>(null);

  useEffect(() => {
    let active = true;
    dashboardService
      .getStats()
      .then((res) => {
        if (active) setStats(res);
      })
      .catch(() => {
        // Pertahankan tampilan jika gagal memuat
      });
    return () => {
      active = false;
    };
  }, []);

  const totalPages =
    limit === 'all'
      ? 1
      : Math.max(1, Math.ceil(RECENT_ACTIVITIES.length / (limit as number)));

  const paginatedActivities = useMemo(() => {
    if (limit === 'all') return RECENT_ACTIVITIES;
    const start = (currentPage - 1) * (limit as number);
    return RECENT_ACTIVITIES.slice(start, start + (limit as number));
  }, [currentPage, limit]);

  const progressCardClass =
    'flex cursor-pointer items-center gap-3 rounded-[10px] border border-[#B8CCFF] bg-white p-4 text-left shadow-[0_2px_5px_rgba(31,52,80,0.06)] transition hover:border-[#3569F6] hover:shadow-md';

  return (
    <div className="min-h-screen bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full space-y-5 p-7">
        {/* Header */}
        <header>
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Dashboard Admin Master
          </h1>
          <p className="mt-2 max-w-2xl text-[12px] leading-5 text-[#71819B]">
            Pantau ringkasan data master, sebaran pendamping, unit akademik, dan
            aktivitas pengelolaan dalam satu halaman.
          </p>
        </header>

        {/* Statistik Utama */}
        <section>
          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Operator"
              value={
                stats?.ringkasan_pengguna
                  ? stats.ringkasan_pengguna.total_admin +
                    stats.ringkasan_pengguna.total_pegawai
                  : 12
              }
              description="Operator AM, KKN & Magang"
              icon={ShieldCheck}
              color="#3569F6"
              to="/admin/master-data/operator"
            />

            <StatCard
              title="Total Mahasiswa"
              value={stats?.ringkasan_pengguna?.total_mahasiswa ?? 1248}
              description="Mahasiswa terdaftar aktif"
              icon={GraduationCap}
              color="#7C3AED"
              to="/admin/master-data/mahasiswa"
            />

            <StatCard
              title="Total Dosen"
              value={stats?.ringkasan_pengguna?.total_dosen ?? 142}
              description="Dosen pembimbing terdaftar"
              icon={Users}
              color="#0D9488"
              to="/admin/master-data/dosen"
            />

            <StatCard
              title="Total Pendamping"
              value={stats?.ringkasan_pengguna?.total_pembimbing_lapangan ?? 86}
              description="Mentor, Kepala Desa & Guru"
              icon={UserRoundCheck}
              color="#D97706"
              to="/admin/master-data/pendamping/mentor"
            />
          </div>
        </section>

        {/* Ringkasan Pendamping & Unit Akademik */}
        <section>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <button
              type="button"
              onClick={() => navigate('/admin/master-data/pendamping/mentor')}
              className={progressCardClass}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <BriefcaseBusiness size={19} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[11px] leading-5 text-[#71819B]">
                  Mentor (Magang)
                </span>
                <span className="mt-0.5 block text-xl font-bold text-[#172943]">
                  34
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                navigate('/admin/master-data/pendamping/kepala-desa')
              }
              className={progressCardClass}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <MapPin size={19} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[11px] leading-5 text-[#71819B]">
                  Kepala Desa (KKN)
                </span>
                <span className="mt-0.5 block text-xl font-bold text-[#172943]">
                  24
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin/master-data/pendamping/guru')}
              className={progressCardClass}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <School size={19} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[11px] leading-5 text-[#71819B]">
                  Guru Pamong (AM)
                </span>
                <span className="mt-0.5 block text-xl font-bold text-[#172943]">
                  28
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin/master-data/fakultas')}
              className={progressCardClass}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Building2 size={19} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[11px] leading-5 text-[#71819B]">
                  Fakultas / Jurusan / Prodi
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-xl font-bold text-[#172943]">
                  <span>8 / 22 / 54</span>
                  <BookOpen size={15} className="text-emerald-600" />
                </span>
              </span>
            </button>
          </div>
        </section>

        {/* Aktivitas Terbaru */}
        <section className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex flex-col gap-3 border-b border-[#DCE7F8] bg-[#EEF4FF]/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-[13px] font-bold text-[#172943]">
                Aktivitas Terbaru
              </h2>
              <p className="mt-0.5 text-[11px] text-[#71819B]">
                Pantau perubahan dan aktivitas pengelolaan data master sistem.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-[11px] text-[#71819B]">
                <span>Tampilkan:</span>
                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(
                      e.target.value === 'all' ? 'all' : Number(e.target.value),
                    );
                    setCurrentPage(1);
                  }}
                  className="h-8 rounded-md border border-[#B8CCFF] bg-white px-2.5 text-[11px] font-medium text-[#34445E] outline-none"
                >
                  <option value={3}>3</option>
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value="all">Semua</option>
                </select>
                <span>data</span>
              </div>

              <button
                type="button"
                onClick={() => navigate('/admin/master-data/operator')}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#B8CCFF] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
              >
                Lihat semua
                <ArrowRight size={13} />
              </button>
            </div>
          </div>

          <div className="divide-y divide-[#DCE7F8]">
            {paginatedActivities.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate(item.to)}
                className="flex cursor-pointer items-start gap-3 px-5 py-4 transition hover:bg-[#FAFBFF]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E7F0FC] text-[#3569F6]">
                  <History size={18} />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="wrap-break-word text-xs font-semibold text-[#172943]">
                    {item.judul}
                  </p>

                  <p className="mt-1 wrap-break-word text-[11px] leading-5 text-[#71819B]">
                    {item.deskripsi}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="inline-flex items-center gap-1 text-[10px] text-[#91A4BF]">
                      <UserRound size={12} />
                      {item.pengguna}
                    </span>

                    <span className="inline-flex items-center gap-1 text-[10px] text-[#91A4BF]">
                      <Clock3 size={12} />
                      {item.waktu}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Bar */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#DCE7F8] px-4 py-3 text-[11px] text-[#71819B] sm:flex-row">
            <div>
              Menampilkan{' '}
              <span className="font-semibold text-[#172943]">
                {RECENT_ACTIVITIES.length === 0
                  ? 0
                  : (currentPage - 1) *
                      (limit === 'all' ? RECENT_ACTIVITIES.length : limit) +
                    1}
              </span>{' '}
              sampai{' '}
              <span className="font-semibold text-[#172943]">
                {limit === 'all'
                  ? RECENT_ACTIVITIES.length
                  : Math.min(
                      currentPage * (limit as number),
                      RECENT_ACTIVITIES.length,
                    )}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#172943]">
                {RECENT_ACTIVITIES.length}
              </span>{' '}
              data
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] text-[#52627A] transition hover:bg-[#EEF4FF] disabled:opacity-40"
              >
                <ChevronLeft size={13} />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentPage(i + 1)}
                  className={`flex h-7 w-7 items-center justify-center rounded-md text-[11px] font-semibold transition ${
                    currentPage === i + 1
                      ? 'bg-[#3569F6] text-white'
                      : 'border border-[#B8CCFF] text-[#52627A] hover:bg-[#EEF4FF]'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] text-[#52627A] transition hover:bg-[#EEF4FF] disabled:opacity-40"
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
