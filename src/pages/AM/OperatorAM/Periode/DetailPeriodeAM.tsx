import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  ArrowLeft,
  Users,
  BookOpen,
  FileText,
  Newspaper,
  ClipboardList,
  FileBarChart,
  UserRound,
  ListChecks,
  CalendarRange,
  BriefcaseBusiness,
} from 'lucide-react';

import PrasyaratBerkas from './PrasyaratBerkas';
import DaftarPeserta from './DaftarPesertaAM';
import Pembimbing from './PembimbingAM';
import DataSekolah from './DataSekolahAM';
import DataNilai from './DataNilaiAM';
import DataMonev from './DataMonev';
import DataLaporan from './DataLaporan';
import LokasiInstrumen from './LokasiInstrumen';
import SettingJurnal from './SettingJurnal';
import SettingProker from './SettingProker';

const tabs = [
  {
    id: 'prasyarat-berkas',
    label: 'Prasyarat & Berkas',
    icon: BookOpen,
  },
  {
    id: 'daftar-peserta',
    label: 'Daftar Peserta',
    icon: Users,
  },
  {
    id: 'pembimbing',
    label: 'Pembimbing',
    icon: UserRound,
  },
  {
    id: 'data-sekolah',
    label: 'Data Sekolah',
    icon: Newspaper,
  },
  {
    id: 'data-nilai',
    label: 'Data Nilai',
    icon: FileText,
  },
  {
    id: 'data-monev',
    label: 'Data Monev',
    icon: ClipboardList,
  },
  {
    id: 'data-laporan',
    label: 'Data Laporan',
    icon: FileBarChart,
  },
  {
    id: 'lokasi-instrumen',
    label: 'Lokasi Instrumen',
    icon: ListChecks,
  },
  {
    id: 'setting-jurnal',
    label: 'Setting Jurnal',
    icon: CalendarRange,
  },
  {
    id: 'setting-proker',
    label: 'Setting Proker',
    icon: BriefcaseBusiness,
  },
];

export default function DetailPeriodeAM() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('prasyarat-berkas');

  return (
    <div className="min-h-screen bg-[#F4F7FC] p-4 sm:p-6">
      <div className="w-full">
        {/* HEADER DETAIL */}
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin/am/periode-asistensi-mengajar')}
              title="Kembali"
              className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
            >
              <ArrowLeft size={17} />
            </button>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943] text-[#263957]">
                  Detail Periode
                </h1>

                <span className="rounded-full bg-[#E5F7EC] px-3 py-1 text-[9px] font-semibold text-[#269653]">
                  Aktif
                </span>
              </div>

              <p className="mt-1 text-[11px] text-[#71819B]">
                2026/2027
                <span className="mx-1.5">·</span>
                Semester Ganjil
              </p>
            </div>
          </div>
        </div>

        {/* NAVIGASI TAB */}
        <div className="mb-5 overflow-x-auto border-b border-[#DCE5F1]">
          <div className="flex min-w-max items-center gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-[10px] font-semibold transition ${
                    active
                      ? 'border-[#3569F6] text-[#3569F6]'
                      : 'border-transparent text-[#8291A8] hover:text-[#3569F6]'
                  }`}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* KONTEN TAB */}
        <div>
          {activeTab === 'prasyarat-berkas' && <PrasyaratBerkas />}

          {activeTab === 'daftar-peserta' && <DaftarPeserta />}

          {activeTab === 'pembimbing' && <Pembimbing />}

          {activeTab === 'data-sekolah' && <DataSekolah />}

          {activeTab === 'data-nilai' && <DataNilai />}

          {activeTab === 'data-monev' && <DataMonev />}

          {activeTab === 'data-laporan' && <DataLaporan />}

          {activeTab === 'lokasi-instrumen' && <LokasiInstrumen />}

          {activeTab === 'setting-jurnal' && <SettingJurnal />}

          {activeTab === 'setting-proker' && <SettingProker />}

          {/* TAB LAINNYA */}
          {['pemonven', 'blog', 'spd', 'aksi'].includes(activeTab) && (
            <div className="rounded-xl border border-[#B8CCFF] bg-white p-8 text-center shadow-sm">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                {(() => {
                  const selected = tabs.find((tab) => tab.id === activeTab);
                  const Icon = selected?.icon ?? BookOpen;

                  return <Icon size={20} />;
                })()}
              </div>

              <h2 className="mt-3 text-[13px] font-bold text-[#263957]">
                {tabs.find((tab) => tab.id === activeTab)?.label}
              </h2>

              <p className="mx-auto mt-1 max-w-md text-[10px] leading-5 text-[#8291A8]">
                Konten menu ini akan dibuat pada tahap berikutnya.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
