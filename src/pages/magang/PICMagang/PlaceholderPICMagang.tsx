import {
  GraduationCap,
  UserCheck,
  FileText,
  ClipboardCheck,
  Folder,
  BookOpen,
  ClipboardList,
  MessageSquareQuote,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface PlaceholderViewProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  description: string;
}

function PlaceholderPICMagangView({
  title,
  subtitle,
  icon: Icon,
  description,
}: PlaceholderViewProps) {
  return (
    <div className="min-h-full bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1500px] space-y-6">
        {/* Header Sesuai Standar Admin Magang */}
        <header>
          <div className="mb-2 flex items-center gap-2">
            <Icon size={20} className="text-[#3569F6]" />
            <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943] sm:text-2xl">
              {title}
            </h1>
          </div>

          <p className="max-w-2xl text-xs leading-5 text-[#71819B] sm:text-[13px]">
            {subtitle}
          </p>
        </header>

        {/* Card Placeholder Sesuai Standar Admin Magang */}
        <div className="rounded-xl border border-[#B8CCFF] bg-white p-6 shadow-[0_2px_5px_rgba(31,52,80,0.03)] sm:p-8">
          <div className="mx-auto flex max-w-md flex-col items-center py-8 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[#EEF4FF] text-[#3569F6] ring-8 ring-[#EEF4FF]/50">
              <Icon size={26} />
            </div>

            <h3 className="text-base font-bold text-[#172943]">{title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#71819B] sm:text-[13px]">
              {description}
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#B8CCFF] bg-[#EEF4FF] px-4 py-1.5 text-xs font-semibold text-[#3569F6]">
              <span className="h-2 w-2 rounded-full bg-[#3569F6]" />
              Modul sedang dalam tahap pengembangan
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DataMahasiswaPICMagang() {
  return (
    <PlaceholderPICMagangView
      title="Data Mahasiswa Magang"
      subtitle="Kelola dan pantau seluruh data mahasiswa peserta program magang."
      icon={GraduationCap}
      description="Halaman ini akan menampilkan daftar seluruh mahasiswa magang, instansi penempatan, dosen pembimbing, serta progres pelaksanaan magang."
    />
  );
}

export function DataMentorPICMagang() {
  return (
    <PlaceholderPICMagangView
      title="Data Mentor Mitra"
      subtitle="Kelola dan pantau data mentor lapangan dari instansi mitra magang."
      icon={UserCheck}
      description="Halaman ini memuat direktori kontak mentor lapangan, instansi mitra, dan daftar mahasiswa yang didampingi di tempat magang."
    />
  );
}

export function SuratPerjalananDinasPICMagang() {
  return (
    <PlaceholderPICMagangView
      title="Surat Perjalanan Dinas"
      subtitle="Pengelolaan dan pengajuan Surat Perjalanan Dinas (SPD) monitoring magang."
      icon={FileText}
      description="Halaman ini memfasilitasi pengajuan, validasi, dan pencetakan dokumen SPD untuk kunjungan monitoring dan evaluasi ke mitra magang."
    />
  );
}

export function ManajemenPenilaianPICMagang() {
  return (
    <PlaceholderPICMagangView
      title="Manajemen Penilaian Magang"
      subtitle="Rekapitulasi dan verifikasi nilai mahasiswa dari pembimbing dan mentor."
      icon={ClipboardCheck}
      description="Halaman ini memuat instrumen penilaian, rekap evaluasi berkala, serta persetujuan nilai akhir mahasiswa peserta magang."
    />
  );
}

export function DokumenPICMagang() {
  return (
    <PlaceholderPICMagangView
      title="Dokumen Program Magang"
      subtitle="Arsip, template, dan berkas administrasi program magang."
      icon={Folder}
      description="Halaman ini digunakan untuk mengunduh template berkas resmi magang serta meninjau dokumen yang diunggah mahasiswa dan mitra."
    />
  );
}

export function JurnalHarianPICMagang() {
  return (
    <PlaceholderPICMagangView
      title="Jurnal Harian Mahasiswa"
      subtitle="Monitoring dan peninjauan pengisian jurnal kegiatan harian magang."
      icon={BookOpen}
      description="Halaman ini menampilkan log pengisian aktivitas harian seluruh mahasiswa magang untuk memastikan kegiatan berjalan sesuai rencana."
    />
  );
}

export function LogbookPICMagang() {
  return (
    <PlaceholderPICMagangView
      title="Logbook Mahasiswa"
      subtitle="Pantau catatan logbook kegiatan teknis mahasiswa di mitra magang."
      icon={ClipboardList}
      description="Halaman ini memfasilitasi peninjauan catatan logbook mingguan, capaian kompetensi, dan verifikasi berkala tugas magang."
    />
  );
}

export function BimbinganPICMagang() {
  return (
    <PlaceholderPICMagangView
      title="Bimbingan Mahasiswa"
      subtitle="Aktivitas bimbingan, konsultasi, dan arahan pelaksanaan magang."
      icon={MessageSquareQuote}
      description="Halaman ini digunakan untuk mengelola riwayat bimbingan, catatan evaluasi, serta jadwal konsultasi penyusunan laporan magang."
    />
  );
}
