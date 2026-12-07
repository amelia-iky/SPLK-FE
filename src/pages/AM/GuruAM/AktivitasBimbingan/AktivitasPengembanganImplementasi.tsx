import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  FileCheck,
  MessageCircle,
  Minus,
  Plus,
  Receipt,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { jurnalService, pendaftaranService } from '../../../../services';
import {
  INITIAL_STUDENTS_GURU_AM,
  type MahasiswaGuruAM,
} from '../components/guruAMData';
import ModalDiskusiGuru from '../components/ModalDiskusiGuru';
import ModalJurnalGuru from '../components/ModalJurnalGuru';
import ModalKonfirmasiTagihanGuru from '../components/ModalKonfirmasiTagihanGuru';
import ModalProkerGuru from '../components/ModalProkerGuru';

export default function AktivitasPengembanganImplementasi() {
  const [students, setStudents] = useState<MahasiswaGuruAM[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await pendaftaranService.list({
          jenis_program: 'asistensi_mengajar',
          limit: 100,
        });
        const rows = await Promise.all(
          res.data.map(async (item) => {
            const [detail] = await Promise.all([
              pendaftaranService.getById(item.id).catch(() => null),
              jurnalService.list(item.id, { limit: 50 }).catch(() => null),
            ]);
            return {
              nim: detail?.mahasiswa.nim || item.nim_mahasiswa,
              nama: detail?.mahasiswa.nama || item.nama_mahasiswa,
              prodi: detail?.mahasiswa.prodi || '-',
              sekolah: detail?.tempat_program?.nama || '-',
              kelompok: 'Kelompok 34',
              pembimbing: detail?.dosen_pembimbing?.nama || '-',
              guruPamong:
                detail?.pembimbing_lapangan?.nama ||
                'Dra. Ni Ketut Sekarini, M.Pd.',
              kontak: '-',
              statusTagihan: 'Belum Lengkap',
              statusPenilaian: 'Belum Dinilai',
            } as MahasiswaGuruAM;
          }),
        );
        if (!active) return;
        const existingNims = new Set(rows.map((r) => r.nim));
        setStudents([
          ...rows,
          ...INITIAL_STUDENTS_GURU_AM.filter((s) => !existingNims.has(s.nim)),
        ]);
      } catch {
        if (!active) return;
        setStudents(INITIAL_STUDENTS_GURU_AM);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const [limit, setLimit] = useState<number | 'all'>(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

  // Modal states
  const [activeStudent, setActiveStudent] = useState<MahasiswaGuruAM | null>(
    null,
  );
  const [isJurnalOpen, setIsJurnalOpen] = useState(false);
  const [isProkerOpen, setIsProkerOpen] = useState(false);
  const [isDiskusiOpen, setIsDiskusiOpen] = useState(false);
  const [isTagihanOpen, setIsTagihanOpen] = useState(false);
  const [isPrasyaratOpen, setIsPrasyaratOpen] = useState(false);
  const [isPenilaianOpen, setIsPenilaianOpen] = useState(false);
  const [nilaiInput, setNilaiInput] = useState('0');

  const toggleRow = (nim: string) => {
    setExpandedRows((prev) => ({
      ...prev,
      [nim]: !prev[nim],
    }));
  };

  const filteredStudents = useMemo(() => {
    return students.filter(
      (s) =>
        s.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.nim.includes(searchTerm) ||
        s.prodi.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.sekolah.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [students, searchTerm]);

  const totalPages =
    limit === 'all'
      ? 1
      : Math.max(1, Math.ceil(filteredStudents.length / (limit as number)));

  const paginatedStudents = useMemo(() => {
    if (limit === 'all') return filteredStudents;
    const start = (currentPage - 1) * (limit as number);
    return filteredStudents.slice(start, start + (limit as number));
  }, [filteredStudents, currentPage, limit]);

  const handleUpdateTagihan = (
    nim: string,
    status: 'Lengkap' | 'Belum Lengkap',
  ) => {
    setStudents((prev) =>
      prev.map((s) => (s.nim === nim ? { ...s, statusTagihan: status } : s)),
    );
  };

  const handleSimpanPenilaian = () => {
    if (!activeStudent) return;
    const parsedNilai = Number(nilaiInput);
    const validNilai = Number.isNaN(parsedNilai)
      ? activeStudent.nilaiPamong
      : Math.max(0, Math.min(100, parsedNilai));

    setStudents((prev) =>
      prev.map((s) =>
        s.nim === activeStudent.nim
          ? {
              ...s,
              nilaiPamong: validNilai,
              nilaiAkhir:
                validNilai != null
                  ? Number(
                      (validNilai * 0.5 + (s.nilaiDosen || 0) * 0.5).toFixed(1),
                    )
                  : s.nilaiAkhir,
              statusPenilaian: 'Sudah Dinilai',
            }
          : s,
      ),
    );
    setIsPenilaianOpen(false);
    setActiveStudent(null);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN (Di Luar Card) */}
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
              Aktivitas Pengembangan dan Implementasi
            </h1>
          </div>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Pengelolaan aktivitas pembimbingan pengembangan dan implementasi
            program strategis mahasiswa Asistensi Mengajar oleh Guru Pamong.
          </p>
        </div>

        {/* CARD PENCARIAN DAN SUBJUDUL */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Pencarian Mahasiswa Bimbingan
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan filter data mahasiswa berdasarkan NIM, nama, atau program
              studi di sekolah sasaran.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex h-9 w-full max-w-130 min-w-0 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari NIM, nama mahasiswa, atau prodi..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#71819B] sm:ml-auto">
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
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value="all">Semua</option>
              </select>
              <span>data</span>
            </div>
          </div>
        </div>

        {/* CARD TABEL */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-250 border-collapse text-left">
              <thead>
                <tr className="border-b border-[#DCE7F8] bg-[#EEF4FF] text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                  <th className="w-12 px-3 py-3 text-center">Detail</th>
                  <th className="w-12 px-3 py-3 text-center">No</th>
                  <th className="w-28 px-4 py-3">NIM</th>
                  <th className="w-48 px-4 py-3">Nama Mahasiswa</th>
                  <th className="px-4 py-3">Program Studi</th>
                  <th className="px-4 py-3">Sekolah Mitra</th>
                  <th className="w-52 px-4 py-3 text-center">Aksi Pamong</th>
                </tr>
              </thead>
              <tbody>
                {paginatedStudents.length > 0 ? (
                  paginatedStudents.map((student, idx) => {
                    const isExpanded = !!expandedRows[student.nim];
                    const rowNumber =
                      limit === 'all'
                        ? idx + 1
                        : (currentPage - 1) * (limit as number) + idx + 1;

                    return (
                      <React.Fragment key={student.nim}>
                        <tr className="border-t border-[#DCE7F8] text-[10px] text-[#465670] transition hover:bg-[#FAFBFF]">
                          <td className="px-3 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => toggleRow(student.nim)}
                              className={`inline-flex h-6 w-6 items-center justify-center rounded-md border text-[11px] font-bold transition ${
                                isExpanded
                                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                                  : 'border-[#B8CCFF] bg-[#E7F0FC] text-[#3569F6] hover:bg-blue-100'
                              }`}
                              title={
                                isExpanded ? 'Tutup rincian' : 'Buka rincian'
                              }
                            >
                              {isExpanded ? (
                                <Minus size={13} />
                              ) : (
                                <Plus size={13} />
                              )}
                            </button>
                          </td>
                          <td className="px-3 py-3 text-center font-medium text-[#71819B]">
                            {rowNumber}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#3569F6]">
                            {student.nim}
                          </td>
                          <td className="px-4 py-3 font-semibold text-[#172943]">
                            {student.nama}
                          </td>
                          <td className="px-4 py-3 text-[#71819B]">
                            {student.prodi}
                          </td>
                          <td className="px-4 py-3 text-[#172943]">
                            {student.sekolah}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* 1. Jurnal */}
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveStudent(student);
                                  setIsJurnalOpen(true);
                                }}
                                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] bg-[#E7F0FC] text-[#3569F6] transition hover:bg-blue-100"
                                title="Lihat Jurnal Harian"
                              >
                                <BookOpen size={14} />
                              </button>

                              {/* 2. Proker */}
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveStudent(student);
                                  setIsProkerOpen(true);
                                }}
                                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] bg-[#E7F0FC] text-indigo-600 transition hover:bg-indigo-100"
                                title="Program Kerja"
                              >
                                <ClipboardList size={14} />
                              </button>

                              {/* 3. Diskusi Daring */}
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveStudent(student);
                                  setIsDiskusiOpen(true);
                                }}
                                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] bg-[#E7F0FC] text-emerald-600 transition hover:bg-emerald-100"
                                title="Diskusi Daring"
                              >
                                <MessageCircle size={14} />
                              </button>

                              {/* 4. Konfirmasi Tagihan */}
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveStudent(student);
                                  setIsTagihanOpen(true);
                                }}
                                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] bg-[#E7F0FC] text-amber-600 transition hover:bg-amber-100"
                                title="Konfirmasi Tagihan Luaran"
                              >
                                <Receipt size={14} />
                              </button>

                              {/* 5. Berkas / Prasyarat */}
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveStudent(student);
                                  setIsPrasyaratOpen(true);
                                }}
                                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] bg-[#E7F0FC] text-purple-600 transition hover:bg-purple-100"
                                title="Berkas & Prasyarat"
                              >
                                <FileCheck size={14} />
                              </button>

                              {/* 6. Penilaian */}
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveStudent(student);
                                  setNilaiInput(
                                    String(student.nilaiPamong ?? 0),
                                  );
                                  setIsPenilaianOpen(true);
                                }}
                                className="flex h-7 w-7 items-center justify-center rounded-md bg-[#3569F6] text-white transition hover:bg-[#2857E4] shadow-sm"
                                title="Input atau Ubah Nilai Guru Pamong"
                              >
                                <ClipboardCheck size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Expandable Detail Sub-Row */}
                        {isExpanded && (
                          <tr className="border-t border-[#DCE7F8] bg-[#F8FAFD]">
                            <td colSpan={7} className="px-5 py-4">
                              <div className="rounded-md border border-[#B8CCFF] bg-white p-4 shadow-sm">
                                <div className="mb-2.5 flex items-center justify-between border-b border-[#DCE7F8] pb-2">
                                  <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#172943]">
                                    <UserCheck
                                      size={14}
                                      className="text-[#3569F6]"
                                    />
                                    Rincian Mahasiswa & Penugasan
                                  </span>
                                  <span className="text-[10px] text-[#71819B]">
                                    Kelompok Bimbingan AM
                                  </span>
                                </div>
                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 text-[11px]">
                                  <div>
                                    <span className="block text-[10px] text-[#71819B]">
                                      NIM:
                                    </span>
                                    <span className="font-semibold text-[#172943]">
                                      {student.nim}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="block text-[10px] text-[#71819B]">
                                      Nama Mahasiswa:
                                    </span>
                                    <span className="font-semibold text-[#172943]">
                                      {student.nama}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="block text-[10px] text-[#71819B]">
                                      Program Studi:
                                    </span>
                                    <span className="text-[#465670]">
                                      {student.prodi}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="block text-[10px] text-[#71819B]">
                                      Sekolah Mitra:
                                    </span>
                                    <span className="text-[#465670]">
                                      {student.sekolah}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="block text-[10px] text-[#71819B]">
                                      Kelompok:
                                    </span>
                                    <span className="font-semibold text-[#3569F6]">
                                      {student.kelompok}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="block text-[10px] text-[#71819B]">
                                      Dosen Pembimbing AM:
                                    </span>
                                    <span className="text-[#465670]">
                                      {student.pembimbing}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="block text-[10px] text-[#71819B]">
                                      Guru Pamong Sekolah:
                                    </span>
                                    <span className="text-[#465670]">
                                      {student.guruPamong}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-12 text-center text-[11px] text-[#71819B]"
                    >
                      Tidak ada data mahasiswa ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Bar */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#DCE7F8] px-4 py-3 sm:flex-row text-[11px] text-[#71819B]">
            <div>
              Menampilkan{' '}
              <span className="font-semibold text-[#172943]">
                {filteredStudents.length === 0
                  ? 0
                  : (currentPage - 1) *
                      (limit === 'all' ? filteredStudents.length : limit) +
                    1}
              </span>{' '}
              sampai{' '}
              <span className="font-semibold text-[#172943]">
                {limit === 'all'
                  ? filteredStudents.length
                  : Math.min(
                      currentPage * (limit as number),
                      filteredStudents.length,
                    )}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#172943]">
                {filteredStudents.length}
              </span>{' '}
              data
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] text-[#52627A] disabled:opacity-40 hover:bg-[#EEF4FF] transition"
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
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] text-[#52627A] disabled:opacity-40 hover:bg-[#EEF4FF] transition"
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ModalJurnalGuru
        isOpen={isJurnalOpen}
        onClose={() => {
          setIsJurnalOpen(false);
          setActiveStudent(null);
        }}
        student={activeStudent}
        activityTitle="Aktivitas Pengembangan dan Implementasi"
      />

      <ModalProkerGuru
        isOpen={isProkerOpen}
        onClose={() => {
          setIsProkerOpen(false);
          setActiveStudent(null);
        }}
        student={activeStudent}
        activityTitle="Aktivitas Pengembangan dan Implementasi"
      />

      <ModalDiskusiGuru
        isOpen={isDiskusiOpen}
        onClose={() => {
          setIsDiskusiOpen(false);
          setActiveStudent(null);
        }}
        student={activeStudent}
        activityTitle="Aktivitas Pengembangan dan Implementasi"
      />

      <ModalKonfirmasiTagihanGuru
        isOpen={isTagihanOpen}
        onClose={() => {
          setIsTagihanOpen(false);
          setActiveStudent(null);
        }}
        student={activeStudent}
        activityTitle="Aktivitas Pengembangan dan Implementasi"
        onUpdateStatus={handleUpdateTagihan}
      />

      {isPrasyaratOpen && activeStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#DCE7F8] bg-[#EEF4FF] px-5 py-3.5">
              <div>
                <h3 className="text-[13px] font-bold text-[#172943]">
                  Berkas & Prasyarat Mahasiswa
                </h3>
                <p className="text-[11px] text-[#71819B]">
                  {activeStudent.nama} ({activeStudent.nim})
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsPrasyaratOpen(false);
                  setActiveStudent(null);
                }}
                className="rounded-md p-1 text-[#52627A] hover:bg-white/70"
              >
                <X size={16} />
              </button>
            </div>
            <div className="space-y-3 p-5 text-[11px] text-[#465670]">
              <div className="rounded-md border border-[#DCE7F8] bg-[#F8FAFD] p-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#172943]">
                    Rencana & Implementasi Program Sekolah
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                    Terverifikasi
                  </span>
                </div>
                <p className="mt-1 text-[10px] text-[#71819B]">
                  Sekolah Mitra: {activeStudent.sekolah}
                </p>
              </div>
              <div className="rounded-md border border-[#DCE7F8] bg-[#F8FAFD] p-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#172943]">
                    Berkas Pendukung Implementasi
                  </span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-[#3569F6]">
                    {activeStudent.statusTagihan}
                  </span>
                </div>
                <p className="mt-1 text-[10px] text-[#71819B]">
                  Guru Pamong: {activeStudent.guruPamong}
                </p>
              </div>
            </div>
            <div className="flex justify-end border-t border-[#DCE7F8] px-5 py-3">
              <button
                type="button"
                onClick={() => {
                  setIsPrasyaratOpen(false);
                  setActiveStudent(null);
                }}
                className="rounded-md bg-[#3569F6] px-4 py-1.5 text-[11px] font-semibold text-white hover:bg-[#2857E4]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {isPenilaianOpen && activeStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#DCE7F8] bg-[#EEF4FF] px-5 py-3.5">
              <div>
                <h3 className="text-[13px] font-bold text-[#172943]">
                  Penilaian Guru Pamong
                </h3>
                <p className="text-[11px] text-[#71819B]">
                  {activeStudent.nama} ({activeStudent.nim})
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsPenilaianOpen(false);
                  setActiveStudent(null);
                }}
                className="rounded-md p-1 text-[#52627A] hover:bg-white/70"
              >
                <X size={16} />
              </button>
            </div>
            <div className="space-y-3 p-5 text-[11px]">
              <div>
                <label className="mb-1.5 block font-semibold text-[#172943]">
                  Nilai Implementasi (0 - 100)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={nilaiInput}
                  onChange={(e) => setNilaiInput(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#B8CCFF] px-3 text-[12px] text-[#172943] outline-none focus:border-[#3569F6]"
                />
              </div>
              <p className="text-[10px] text-[#71819B]">
                Status saat ini:{' '}
                <span className="font-semibold text-[#172943]">
                  {activeStudent.statusPenilaian}
                </span>
              </p>
            </div>
            <div className="flex justify-end gap-2 border-t border-[#DCE7F8] px-5 py-3">
              <button
                type="button"
                onClick={() => {
                  setIsPenilaianOpen(false);
                  setActiveStudent(null);
                }}
                className="rounded-md border border-[#B8CCFF] px-3.5 py-1.5 text-[11px] font-semibold text-[#52627A] hover:bg-[#F8FAFD]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSimpanPenilaian}
                className="inline-flex items-center gap-1 rounded-md bg-[#3569F6] px-4 py-1.5 text-[11px] font-semibold text-white hover:bg-[#2857E4]"
              >
                <Check size={13} />
                Simpan Nilai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
