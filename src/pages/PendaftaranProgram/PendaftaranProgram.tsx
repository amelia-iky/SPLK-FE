import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, X } from 'lucide-react';

import ProgramTable from '../../components/pendaftaran/ProgramTable';
import type { Program } from '../../components/pendaftaran/ProgramTable';
import ProgramRegistrationModal from '../../components/pendaftaran/ProgramRegistrationModal';
import ProfileDropdown from '../../components/layout/profildropdown';
import { useProfile } from '../../context/useprofile';
import {
  ApiError,
  pendaftaranService,
  periodeService,
  tokenStorage,
} from '../../services';
import type { JenisProgram, Periode } from '../../types/api';

const PROGRAM_LABELS: Record<JenisProgram, string> = {
  magang: 'Magang',
  kkn: 'KKN',
  asistensi_mengajar: 'Asistensi Mengajar',
};

export default function PendaftaranProgram() {
  const navigate = useNavigate();
  const { profile } = useProfile();

  const [programs, setPrograms] = useState<Program[]>([]);
  const [modalPrograms, setModalPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activePeriods, setActivePeriods] = useState<Record<string, Periode>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState('');
  const [message, setMessage] = useState('');

  const loadPrograms = useCallback(async () => {
    setIsLoading(true);
    try {
      const [periodeRes, pendaftaranRes] = await Promise.all([
        periodeService.list({ status: 'aktif' }),
        pendaftaranService.list(),
      ]);

      const periodMap: Record<string, Periode> = {};
      periodeRes.data.forEach((p) => {
        const label = PROGRAM_LABELS[p.jenis_program];
        if (label) periodMap[label] = p;
      });
      setActivePeriods(periodMap);

      const order: JenisProgram[] = ['magang', 'kkn', 'asistensi_mengajar'];

      const isActiveStatus = (s: string) =>
        s === 'diajukan' || s === 'disetujui' || s === 'berjalan';

      // Tabel hanya menampilkan program yang memiliki riwayat atau sudah didaftarkan mahasiswa
      const mappedTable: Program[] = order
        .filter((jenis) =>
          pendaftaranRes.data.some(
            (item) => item.jenis_program === jenis && item.status !== 'ditolak',
          ),
        )
        .map((jenis, idx) => {
          const label = PROGRAM_LABELS[jenis];
          const periode = periodMap[label];
          const activeDaftar = pendaftaranRes.data.find(
            (item) =>
              item.jenis_program === jenis && isActiveStatus(item.status),
          );

          const status: Program['status'] = activeDaftar
            ? 'Sedang Berlangsung'
            : 'Riwayat';

          return {
            id: periode?.id ?? activeDaftar?.id ?? idx + 1,
            nama: label,
            periode:
              periode?.tahun_semester ||
              activeDaftar?.nama_periode ||
              '2025/2026 Genap',
            status,
          };
        });

      // Pilihan di Modal Daftar Program mencakup semua program periode aktif yang belum Sedang Berlangsung
      const mappedModal: Program[] = order
        .filter((jenis) => {
          const label = PROGRAM_LABELS[jenis];
          return Boolean(periodMap[label]);
        })
        .map((jenis, idx) => {
          const label = PROGRAM_LABELS[jenis];
          const periode = periodMap[label];
          const activeDaftar = pendaftaranRes.data.find(
            (item) =>
              item.jenis_program === jenis && isActiveStatus(item.status),
          );
          return {
            id: periode?.id ?? idx + 1,
            nama: label,
            periode: periode?.tahun_semester || '2025/2026 Genap',
            status: activeDaftar ? 'Sedang Berlangsung' : 'Riwayat',
          };
        });

      setPrograms(mappedTable);
      setModalPrograms(mappedModal);
    } catch (err) {
      setMessage(
        err instanceof ApiError
          ? err.message
          : 'Gagal memuat daftar program dari server.',
      );
      setPrograms([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPrograms();
  }, [loadPrograms]);

  const activeProgram = programs.find(
    (program) => program.status === 'Sedang Berlangsung',
  );

  function masukProgram(nama: string) {
    const selected = programs.find((program) => program.nama === nama);

    if (selected?.status !== 'Sedang Berlangsung') {
      setMessage('Kamu hanya bisa masuk ke program yang sedang berlangsung.');
      return;
    }

    if (nama === 'Magang') {
      localStorage.setItem('active-program', 'magang');
      sessionStorage.setItem('active-program', 'magang');
      localStorage.removeItem('program-readonly');
      sessionStorage.removeItem('program-readonly');
      navigate('/magang/mahasiswa/dashboard');
    } else if (nama === 'KKN') {
      localStorage.setItem('active-program', 'kkn');
      sessionStorage.setItem('active-program', 'kkn');
      localStorage.removeItem('program-readonly');
      sessionStorage.removeItem('program-readonly');
      navigate('/kkn/mahasiswa/dashboard');
    } else if (nama === 'Asistensi Mengajar') {
      localStorage.setItem('active-program', 'am');
      sessionStorage.setItem('active-program', 'am');
      localStorage.removeItem('program-readonly');
      sessionStorage.removeItem('program-readonly');
      navigate('/am/mahasiswa/dashboard');
    } else {
      setMessage(`Dashboard program ${nama} belum dihubungkan.`);
    }
  }

  function lihatProgram(nama: string) {
    if (nama === 'Magang') {
      localStorage.setItem('active-program', 'magang');
      sessionStorage.setItem('active-program', 'magang');
      localStorage.setItem('program-readonly', 'true');
      sessionStorage.setItem('program-readonly', 'true');
      navigate('/magang/mahasiswa/dashboard');
    } else if (nama === 'KKN') {
      localStorage.setItem('active-program', 'kkn');
      sessionStorage.setItem('active-program', 'kkn');
      localStorage.setItem('program-readonly', 'true');
      sessionStorage.setItem('program-readonly', 'true');
      navigate('/kkn/mahasiswa/dashboard');
    } else if (nama === 'Asistensi Mengajar') {
      localStorage.setItem('active-program', 'am');
      sessionStorage.setItem('active-program', 'am');
      localStorage.setItem('program-readonly', 'true');
      sessionStorage.setItem('program-readonly', 'true');
      navigate('/am/mahasiswa/dashboard');
    }
  }

  function bukaModal(nama = '') {
    if (activeProgram) {
      setMessage(
        `Kamu sedang mengikuti program ${activeProgram.nama}. Selesaikan program tersebut terlebih dahulu sebelum mendaftar program lain.`,
      );
      return;
    }

    setSelectedProgram(nama);
    setMessage('');
    setModalOpen(true);
  }

  function tutupModal() {
    setModalOpen(false);
    setSelectedProgram('');
  }

  async function daftarProgram() {
    if (activeProgram) {
      setMessage(
        `Pendaftaran ditolak. Kamu masih mengikuti program ${activeProgram.nama}.`,
      );
      tutupModal();
      return;
    }

    if (!selectedProgram) {
      setMessage('Silakan pilih program terlebih dahulu.');
      return;
    }

    const programDipilih = modalPrograms.find(
      (program) => program.nama === selectedProgram,
    );

    if (!programDipilih || programDipilih.status === 'Sedang Berlangsung') {
      setMessage('Program yang dipilih tidak tersedia untuk didaftarkan.');
      return;
    }

    const targetPeriode = activePeriods[selectedProgram];
    if (!targetPeriode) {
      setMessage(`Periode aktif untuk program ${selectedProgram} belum tersedia di server.`);
      tutupModal();
      return;
    }

    try {
      await pendaftaranService.create(targetPeriode.id);
      await loadPrograms();
      setMessage(
        `Pendaftaran ${selectedProgram} berhasil disimpan. Klik Masuk untuk membuka dashboard.`,
      );
    } catch (err) {
      setMessage(
        err instanceof ApiError
          ? err.message
          : 'Gagal menyimpan pendaftaran ke server.',
      );
    }

    tutupModal();
  }

  const displayName =
    profile.fullName || tokenStorage.getUser()?.username || 'Mahasiswa';

  return (
    <div className="min-h-screen bg-[#EEF1FA] font-sans text-[#111827]">
      <header className="flex min-h-[72px] items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-10 lg:px-14">
        <div className="flex items-center gap-3">
          <img
            src="/logo-undiksha.png"
            alt="Logo Undiksha"
            className="h-10 w-10 shrink-0 object-contain"
          />

          <span className="text-sm font-bold text-black sm:text-base">
            Sistem Pembelajaran Luar Kampus
          </span>
        </div>

        <ProfileDropdown name={displayName.toUpperCase()} />
      </header>

      <main className="flex min-h-[calc(100vh-104px)] items-center justify-center px-4 py-10 sm:px-8">
        <section className="w-full max-w-[900px] rounded-lg border border-[#8BA9FF] bg-white px-5 py-7 shadow-md sm:px-8 sm:py-8">
          <div className="mb-5">
            <h1 className="text-base font-bold text-black sm:text-lg">
              List Program Pembelajaran Luar Kampus
            </h1>

            <p className="mt-2 text-xs leading-5 text-[#6B7280] sm:text-sm">
              Pastikan Anda telah mengambil mata kuliah prasyarat sesuai dengan
              program yang dituju.
            </p>
          </div>

          <div className="mb-6">
            <button
              type="button"
              onClick={() => bukaModal()}
              disabled={Boolean(activeProgram)}
              title={
                activeProgram
                  ? `Kamu sedang mengikuti program ${activeProgram.nama}.`
                  : 'Daftar program'
              }
              className="inline-flex items-center gap-2 rounded-lg bg-[#2453E6] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2857E4] disabled:cursor-not-allowed disabled:bg-slate-300 sm:text-sm"
            >
              <ClipboardList size={16} />
              {activeProgram ? 'Program Sudah Terdaftar' : 'Daftar Program'}
            </button>

            {activeProgram && (
              <p className="mt-2 text-xs text-[#71819B]">
                Kamu sedang mengikuti {activeProgram.nama}. Program lain tidak
                dapat didaftarkan selama program ini berlangsung.
              </p>
            )}
          </div>

          {message && (
            <div
              role="status"
              className="mb-4 flex items-start justify-between gap-3 rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700"
            >
              <p>{message}</p>

              <button
                type="button"
                onClick={() => setMessage('')}
                aria-label="Tutup pesan"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="py-8 text-center text-xs text-slate-500">
              Memuat daftar program...
            </div>
          ) : (
            <ProgramTable
              programs={programs}
              onSelect={bukaModal}
              onEnter={masukProgram}
              onView={lihatProgram}
            />
          )}
        </section>
      </main>

      <footer className="flex min-h-8 items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 text-[9px] text-slate-500 sm:px-10">
        <span>
          © 2026 Universitas Pendidikan Ganesha — Sistem Pembelajaran Luar
          Kampus
        </span>

        <span className="shrink-0">
          Bantuan Teknis:{' '}
          <a
            href="mailto:helpdesk.mbkm@undiksha.ac.id"
            className="text-blue-600 hover:underline"
          >
            helpdesk.mbkm@undiksha.ac.id
          </a>
        </span>
      </footer>

      <ProgramRegistrationModal
        open={modalOpen}
        programs={modalPrograms}
        selectedProgram={selectedProgram}
        onSelectedChange={setSelectedProgram}
        onClose={tutupModal}
        onSubmit={daftarProgram}
      />
    </div>
  );
}
