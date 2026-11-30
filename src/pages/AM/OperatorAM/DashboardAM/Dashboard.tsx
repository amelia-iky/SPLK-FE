import { useNavigate } from 'react-router-dom';
import type { ElementType } from 'react';
import {
  Users,
  School,
  GraduationCap,
  UserRound,
  UserCog,
  ClipboardList,
  CalendarDays,
  Bell,
  History,
  Clock3,
  ArrowRight,
  LayoutDashboard,
} from 'lucide-react';

type StatCardProps = {
  title: string;
  value: number;
  description: string;
  icon: ElementType;
  color: string;
  to: string;
};

type AktivitasAM = {
  id: number;
  judul: string;
  deskripsi: string;
  pengguna: string;
  waktu: string;
};

type PengumumanAM = {
  id: number;
  judul: string;
  status: 'Publikasi' | 'Draft';
  tanggal: string;
};

// DATA DUMMY PENGGUNA
const dataPengguna = [
  { id: 1, nama: 'Administrator', role: 'Admin' },
  { id: 2, nama: 'Admin AM', role: 'Admin' },
  { id: 3, nama: 'Amelia Rizky', role: 'Mahasiswa' },
  { id: 4, nama: 'Gede Arya', role: 'Mahasiswa' },
  { id: 5, nama: 'Ni Luh Putu', role: 'Dosen' },
  { id: 6, nama: 'I Made Arya', role: 'Dosen' },
  { id: 7, nama: 'I Made Sujana', role: 'Guru' },
  { id: 8, nama: 'I Ketut Suardika', role: 'Guru' },
];

// DATA DUMMY SEKOLAH
const dataSekolah = [
  { id: 1, nama: 'SMA Negeri 1 Singaraja', status: 'Aktif' },
  { id: 2, nama: 'SMA Negeri 2 Singaraja', status: 'Aktif' },
  { id: 3, nama: 'SMK Negeri 1 Sukasada', status: 'Aktif' },
  { id: 4, nama: 'SMP Negeri 1 Banjar', status: 'Nonaktif' },
  { id: 5, nama: 'SMA Negeri 1 Seririt', status: 'Aktif' },
];

// DATA DUMMY PERIODE
const dataPeriode = [
  {
    id: 1,
    nama: 'Asistensi Mengajar Semester Ganjil 2026/2027',
    status: 'Aktif',
  },
  {
    id: 2,
    nama: 'Asistensi Mengajar Semester Genap 2025/2026',
    status: 'Selesai',
  },
  {
    id: 3,
    nama: 'Asistensi Mengajar Semester Ganjil 2025/2026',
    status: 'Selesai',
  },
];

// DATA DUMMY INSTRUMEN
const dataInstrumen = [
  { id: 1, nama: 'Instrumen Penilaian Dosen Pembimbing' },
  { id: 2, nama: 'Instrumen Penilaian Guru Pamong' },
  { id: 3, nama: 'Instrumen Penilaian Pelaksanaan AM' },
];

// DATA DUMMY PENGUMUMAN
const dataPengumuman: PengumumanAM[] = [
  {
    id: 1,
    judul: 'Informasi Pelaksanaan Asistensi Mengajar',
    status: 'Publikasi',
    tanggal: '2026-11-10',
  },
  {
    id: 2,
    judul: 'Pengumpulan Laporan Kegiatan Asistensi Mengajar',
    status: 'Publikasi',
    tanggal: '2026-11-09',
  },
  {
    id: 3,
    judul: 'Jadwal Pembekalan Peserta Asistensi Mengajar',
    status: 'Draft',
    tanggal: '2026-11-08',
  },
];

// DATA DUMMY AKTIVITAS
const aktivitasAM: AktivitasAM[] = [
  {
    id: 1,
    judul: 'Pembaruan data sekolah',
    deskripsi: 'Data SMA Negeri 1 Singaraja berhasil diperbarui.',
    pengguna: 'Admin AM',
    waktu: '2026-11-11T09:30:00',
  },
  {
    id: 2,
    judul: 'Penambahan pengumuman',
    deskripsi:
      'Pengumuman informasi pelaksanaan Asistensi Mengajar ditambahkan.',
    pengguna: 'Admin AM',
    waktu: '2026-11-10T14:20:00',
  },
  {
    id: 3,
    judul: 'Pembaruan periode AM',
    deskripsi: 'Informasi periode Asistensi Mengajar berhasil diperbarui.',
    pengguna: 'Admin AM',
    waktu: '2026-11-10T10:15:00',
  },
  {
    id: 4,
    judul: 'Penambahan instrumen penilaian',
    deskripsi: 'Instrumen penilaian baru berhasil ditambahkan.',
    pengguna: 'Admin AM',
    waktu: '2026-11-09T13:00:00',
  },
  {
    id: 5,
    judul: 'Pembaruan data pengguna',
    deskripsi: 'Data pengguna berhasil diperbarui.',
    pengguna: 'Admin AM',
    waktu: '2026-11-08T08:45:00',
  },
];

// KOMPONEN KARTU STATISTIK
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
      className="group min-w-0 rounded-xl border border-[#B8CCFF] bg-white p-4 text-left shadow-[0_2px_5px_rgba(31,52,80,0.03)] transition hover:-translate-y-0.5 hover:border-[#3569F6] hover:shadow-md sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium leading-5 text-[#71819B]">
            {title}
          </p>

          <p className="mt-2 text-2xl font-bold tracking-tight text-[#172943] sm:text-3xl">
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

      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="text-[11px] leading-4 text-[#71819B]">
          {description}
        </span>

        <ArrowRight
          size={15}
          className="shrink-0 text-[#91A4BF] transition group-hover:translate-x-1 group-hover:text-[#3569F6]"
        />
      </div>
    </button>
  );
}

// FORMAT TANGGAL
function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Waktu tidak tersedia';
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatShortDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export default function Dashboard() {
  const navigate = useNavigate();

  // STATISTIK PENGGUNA
  const totalPengguna = dataPengguna.length;
  const totalAdmin = dataPengguna.filter(
    (item) => item.role === 'Admin',
  ).length;
  const totalMahasiswa = dataPengguna.filter(
    (item) => item.role === 'Mahasiswa',
  ).length;
  const totalDosen = dataPengguna.filter(
    (item) => item.role === 'Dosen',
  ).length;
  const totalGuru = dataPengguna.filter((item) => item.role === 'Guru').length;

  // STATISTIK SEKOLAH
  const totalSekolah = dataSekolah.length;
  const sekolahAktif = dataSekolah.filter(
    (item) => item.status === 'Aktif',
  ).length;

  // STATISTIK PERIODE
  const totalPeriode = dataPeriode.length;
  const periodeAktif = dataPeriode.filter(
    (item) => item.status === 'Aktif',
  ).length;

  // STATISTIK INSTRUMEN
  const totalInstrumen = dataInstrumen.length;

  // STATISTIK PENGUMUMAN
  const totalPublikasi = dataPengumuman.filter(
    (item) => item.status === 'Publikasi',
  ).length;

  const recentActivities = [...aktivitasAM]
    .sort((a, b) => new Date(b.waktu).getTime() - new Date(a.waktu).getTime())
    .slice(0, 5);

  const recentAnnouncements = [...dataPengumuman]
    .sort(
      (a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime(),
    )
    .slice(0, 3);

  return (
    <div className="min-h-full bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1500px] space-y-6">
        {/* HEADER */}
        <header>
          <div className="mb-2 flex items-center gap-2">
            <LayoutDashboard size={20} className="text-[#3569F6]" />

            <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943] sm:text-2xl">
              Dashboard Operator Asistensi Mengajar
            </h1>
          </div>

          <p className="max-w-2xl text-xs leading-5 text-[#71819B] sm:text-[13px]">
            Pantau seluruh data dan aktivitas sistem melalui dashboard ini.
          </p>
        </header>

        {/* STATISTIK UTAMA */}
        <section>
          <div className="mb-3">
            <h2 className="text-sm font-bold text-[#172943]">
              Ringkasan Statistik
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Ringkasan data utama pengelolaan Asistensi Mengajar.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Pengguna"
              value={totalPengguna}
              description={`${totalAdmin} admin, ${totalMahasiswa} mahasiswa`}
              icon={Users}
              color="#3569F6"
              to="/admin/am/user"
            />

            <StatCard
              title="Sekolah Terdaftar"
              value={totalSekolah}
              description={`${sekolahAktif} sekolah berstatus aktif`}
              icon={School}
              color="#7C3AED"
              to="/admin/am/sekolah"
            />

            <StatCard
              title="Periode Asistensi Mengajar"
              value={totalPeriode}
              description={`${periodeAktif} periode sedang aktif`}
              icon={CalendarDays}
              color="#0D9488"
              to="/admin/am/periode"
            />

            <StatCard
              title="Instrumen Penilaian"
              value={totalInstrumen}
              description="Instrumen penilaian terdaftar"
              icon={ClipboardList}
              color="#D97706"
              to="/admin/am/instrumen-penilaian"
            />
          </div>
        </section>

        {/* RINGKASAN PENGELOLAAN */}
        <section>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <button
              type="button"
              onClick={() => navigate('/admin/am/user')}
              className="flex items-center gap-3 rounded-xl border border-[#B8CCFF] bg-white p-4 text-left transition hover:border-[#3569F6] hover:shadow-sm"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <UserCog size={19} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[11px] text-[#71819B]">
                  Administrator
                </span>
                <span className="mt-1 block text-xl font-bold text-[#172943]">
                  {totalAdmin}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin/am/user')}
              className="flex items-center gap-3 rounded-xl border border-[#B8CCFF] bg-white p-4 text-left transition hover:border-[#3569F6] hover:shadow-sm"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <GraduationCap size={19} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[11px] text-[#71819B]">
                  Mahasiswa
                </span>
                <span className="mt-1 block text-xl font-bold text-[#172943]">
                  {totalMahasiswa}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin/am/user')}
              className="flex items-center gap-3 rounded-xl border border-[#B8CCFF] bg-white p-4 text-left transition hover:border-[#3569F6] hover:shadow-sm"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <UserRound size={19} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[11px] text-[#71819B]">Dosen</span>
                <span className="mt-1 block text-xl font-bold text-[#172943]">
                  {totalDosen}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin/am/user')}
              className="flex items-center gap-3 rounded-xl border border-[#B8CCFF] bg-white p-4 text-left transition hover:border-[#3569F6] hover:shadow-sm"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <School size={19} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-[11px] text-[#71819B]">Guru</span>
                <span className="mt-1 block text-xl font-bold text-[#172943]">
                  {totalGuru}
                </span>
              </span>
            </button>
          </div>
        </section>

        {/* RINGKASAN SEKOLAH */}
        <section className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E1E9F5] px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-[#172943]">
                Ringkasan Sekolah
              </h2>

              <p className="mt-1 text-[11px] text-[#71819B]">
                Daftar sekolah yang terdaftar dalam program Asistensi Mengajar.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/admin/am/sekolah')}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
            >
              Lihat semua
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E1E9F5] bg-[#EEF4FF]">
                  <th className="px-5 py-3 text-[10px] font-bold text-[#52627A]">
                    NO.
                  </th>
                  <th className="px-5 py-3 text-[10px] font-bold text-[#52627A]">
                    NAMA SEKOLAH
                  </th>
                  <th className="px-5 py-3 text-[10px] font-bold text-[#52627A]">
                    STATUS
                  </th>
                </tr>
              </thead>

              <tbody>
                {dataSekolah.slice(0, 4).map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#EDF1F7] last:border-b-0 transition hover:bg-[#FCFDFF]"
                  >
                    <td className="px-5 py-3 text-[11px] text-[#52627A]">
                      {index + 1}
                    </td>

                    <td className="px-5 py-3 text-[11px] font-medium text-[#273750]">
                      {item.nama}
                    </td>

                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-medium ${
                          item.status === 'Aktif'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-50 text-slate-500'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* PENGUMUMAN TERBARU */}
        <section className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E1E9F5] px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-[#172943]">
                Pengumuman Terbaru
              </h2>

              <p className="mt-1 text-[11px] text-[#71819B]">
                Informasi terbaru yang dikelola oleh administrator AM.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/admin/am/pengumuman')}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
            >
              Lihat semua
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="divide-y divide-[#EDF1F7]">
            {recentAnnouncements.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 px-5 py-4 transition hover:bg-[#FCFDFF]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#3569F6]">
                  <Bell size={18} />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="break-words text-xs font-semibold text-[#273750]">
                    {item.judul}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                        item.status === 'Publikasi'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {item.status}
                    </span>

                    <span className="text-[10px] text-[#91A4BF]">
                      {formatShortDate(item.tanggal)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E1E9F5] px-5 py-3">
            <p className="text-[10px] text-[#71819B]">
              {totalPublikasi} pengumuman berstatus publikasi.
            </p>
          </div>
        </section>

        {/* AKTIVITAS TERBARU */}
        <section className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E1E9F5] px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-[#172943]">
                Aktivitas Terbaru
              </h2>

              <p className="mt-1 text-[11px] text-[#71819B]">
                Pantau aktivitas pengelolaan sistem Asistensi Mengajar.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/admin/am/log-aktivitas')}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
            >
              Lihat semua
              <ArrowRight size={14} />
            </button>
          </div>

          {recentActivities.length > 0 ? (
            <div className="divide-y divide-[#EDF1F7]">
              {recentActivities.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 px-5 py-4 transition hover:bg-[#FCFDFF]"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#3569F6]">
                    <History size={18} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="break-words text-xs font-semibold text-[#273750]">
                      {item.judul}
                    </p>

                    <p className="mt-1 break-words text-[11px] leading-5 text-[#71819B]">
                      {item.deskripsi}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-1 text-[10px] text-[#91A4BF]">
                        <UserRound size={12} />
                        {item.pengguna}
                      </span>

                      <span className="inline-flex items-center gap-1 text-[10px] text-[#91A4BF]">
                        <Clock3 size={12} />
                        {formatDate(item.waktu)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex min-h-[180px] flex-col items-center justify-center px-5 py-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3F6FC] text-[#91A4BF]">
                <History size={26} />
              </span>

              <p className="mt-4 text-sm font-semibold text-[#34445E]">
                Belum ada aktivitas
              </p>

              <p className="mt-1 max-w-sm text-xs leading-5 text-[#91A4BF]">
                Aktivitas pengelolaan Asistensi Mengajar akan ditampilkan di
                sini setelah tercatat dalam sistem.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
