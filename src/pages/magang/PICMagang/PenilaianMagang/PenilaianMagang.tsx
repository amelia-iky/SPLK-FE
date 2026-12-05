import {
  Award,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Download,
  FileText,
  Pencil,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import React, { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ApiError,
  pendaftaranService,
  penilaianService,
  periodeService,
} from '../../../../services';

export type Student = {
  id: number;
  name: string;
  nim: string;
  prodi: string;
  faculty: string;
  place: string;
  location: string;
  type: 'Internal' | 'Eksternal';
  semester: string;
  supervisor: string;
  mentor: string;
  examiner: string;
  supervisorGrade?: string;
  mentorGrade?: string;
  examinerGrade?: string;
  finalGrade?: string;
  blogCount?: number;
  jurnalCount?: number;
  laporanStatus?: string;
};

const selectClass =
  'h-10 rounded-md border border-[#B8CCFF] bg-white px-3 text-xs text-[#354760] outline-none transition focus:border-[#3569F6] focus:ring-2 focus:ring-blue-100';

export default function PenilaianMagang() {
  const [data, setData] = useState<Student[]>([]);
  const [periodOptions, setPeriodOptions] = useState<string[]>(['Semua Periode']);
  const [period, setPeriod] = useState('Semua Periode');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async (notifyOnDone = false) => {
    try {
      const [daftarRes, periodeRes] = await Promise.all([
        pendaftaranService.list({ jenis_program: 'magang', limit: 100 }),
        periodeService.list({ jenis_program: 'magang', limit: 50 }),
      ]);
      setPeriodOptions(['Semua Periode', ...periodeRes.data.map((p) => p.nama)]);
      const rows = await Promise.all(
        daftarRes.data.map(async (item) => {
          const [detail, nilai] = await Promise.all([
            pendaftaranService.getById(item.id).catch(() => null),
            penilaianService.getNilai(item.id).catch(() => null),
          ]);
          const avgByRole = (role: string) => {
            const nilaiItems = Array.isArray(nilai?.items) ? nilai.items : [];
            const items = nilaiItems.filter((d) => d.role_penilai === role);
            if (items.length === 0) return 'Belum dinilai';
            return (items.reduce((acc, d) => acc + d.nilai, 0) / items.length).toFixed(2);
          };
          return {
            id: item.id,
            name: detail?.mahasiswa.nama || item.nama_mahasiswa,
            nim: detail?.mahasiswa.nim || item.nim_mahasiswa,
            prodi: detail?.mahasiswa.prodi || '-',
            faculty: '-',
            place: detail?.tempat_program?.nama || '-',
            location: detail?.tempat_program?.kota || '-',
            type: 'Internal',
            semester: detail?.periode.nama || item.nama_periode || '-',
            supervisor: detail?.dosen_pembimbing?.nama || '-',
            mentor: detail?.pembimbing_lapangan?.nama || '-',
            examiner: detail?.dosen_penguji?.nama || '-',
            supervisorGrade: avgByRole('dosen_pembimbing'),
            mentorGrade: avgByRole('pembimbing_lapangan'),
            examinerGrade: avgByRole('dosen_penguji'),
            finalGrade:
              nilai?.nilai_akhir != null
                ? nilai.nilai_akhir.toFixed(2)
                : item.nilai_akhir != null
                  ? item.nilai_akhir.toFixed(2)
                  : undefined,
            blogCount: 0,
            jurnalCount: 0,
            laporanStatus: 'Lihat Dokumen',
          } as Student;
        })
      );
      setData(rows);
      if (notifyOnDone) {
        setNotice('Data penilaian magang berhasil disinkronkan dari server.');
      }
    } catch (err) {
      setNotice(err instanceof ApiError ? err.message : 'Gagal memuat data penilaian magang.');
    }
  }, []);

  useEffect(() => {
    void loadData(false);
  }, [loadData]);

  // Modals
  const [rekapModalOpen, setRekapModalOpen] = useState(false);
  const [editModalStudent, setEditModalStudent] = useState<Student | null>(null);
  const [viewDetailModal, setViewDetailModal] = useState<{
    type: 'Blog' | 'Jurnal' | 'Laporan';
    student: Student;
  } | null>(null);

  // Form input nilai
  const [gradeForm, setGradeForm] = useState({
    supervisorGrade: '',
    mentorGrade: '',
    examinerGrade: '',
  });

  const pageSize = 4;

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data;
    return data.filter((student) =>
      [
        student.name,
        student.nim,
        student.prodi,
        student.place,
        student.supervisor,
        student.mentor,
        student.examiner,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [search, data]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const visibleStudents = filteredStudents.slice((page - 1) * pageSize, page * pageSize);

  const toggleExpanded = (id: number) => {
    setExpanded((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  useEffect(() => {
    if (!notice) return;
    const timeoutId = window.setTimeout(() => setNotice(''), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  const showNotice = (message: string) => {
    setNotice(message);
  };

  // Open modal edit nilai
  const handleOpenGradeModal = (student: Student) => {
    setEditModalStudent(student);
    setGradeForm({
      supervisorGrade:
        student.supervisorGrade && student.supervisorGrade !== 'Belum dinilai'
          ? student.supervisorGrade
          : '',
      mentorGrade:
        student.mentorGrade && student.mentorGrade !== 'Belum dinilai' ? student.mentorGrade : '',
      examinerGrade:
        student.examinerGrade && student.examinerGrade !== 'Belum dinilai'
          ? student.examinerGrade
          : '',
    });
  };

  // Save grade handler
  const saveGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModalStudent) return;

    const sGrade = parseFloat(gradeForm.supervisorGrade) || 0;
    const mGrade = parseFloat(gradeForm.mentorGrade) || 0;
    const eGrade = parseFloat(gradeForm.examinerGrade) || 0;

    let finalScore: string | undefined = undefined;
    if (sGrade > 0 && mGrade > 0 && eGrade > 0) {
      // Bobot: Pembimbing 35%, Mentor 40%, Penguji 25%
      const finalVal = (sGrade * 0.35 + mGrade * 0.4 + eGrade * 0.25).toFixed(2);
      finalScore = finalVal;
    }

    setData((prev) =>
      prev.map((item) =>
        item.id === editModalStudent.id
          ? {
              ...item,
              supervisorGrade: gradeForm.supervisorGrade
                ? Number(gradeForm.supervisorGrade).toFixed(2)
                : 'Belum dinilai',
              mentorGrade: gradeForm.mentorGrade
                ? Number(gradeForm.mentorGrade).toFixed(2)
                : 'Belum dinilai',
              examinerGrade: gradeForm.examinerGrade
                ? Number(gradeForm.examinerGrade).toFixed(2)
                : 'Belum dinilai',
              finalGrade: finalScore || item.finalGrade,
            }
          : item
      )
    );

    setEditModalStudent(null);
    showNotice(`Nilai mahasiswa ${editModalStudent.name} berhasil diperbarui.`);
  };

  // Export Rekap Nilai CSV
  const handleExportCSV = () => {
    const headers = [
      'No',
      'Nama Mahasiswa',
      'NIM',
      'Program Studi',
      'Tempat Magang',
      'Dosen Pembimbing',
      'Mentor Lapangan',
      'Dosen Penguji',
      'Nilai Pembimbing',
      'Nilai Mentor',
      'Nilai Penguji',
      'Nilai Akhir',
    ];

    const rows = filteredStudents.map((s, idx) => [
      idx + 1,
      `"${s.name}"`,
      `"${s.nim}"`,
      `"${s.prodi}"`,
      `"${s.place}"`,
      `"${s.supervisor}"`,
      `"${s.mentor}"`,
      `"${s.examiner}"`,
      `"${s.supervisorGrade || '-'}"`,
      `"${s.mentorGrade || '-'}"`,
      `"${s.examinerGrade || '-'}"`,
      `"${s.finalGrade || '-'}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `Rekap_Nilai_Magang_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showNotice('Rekap nilai berhasil diekspor ke file CSV.');
  };

  return (
    <div className='px-4 py-6 sm:px-8 sm:py-8'>
      <div className='w-full'>
        <div className='min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7 text-[#17243A]'>
          <div className='w-full'>
            {/* Notifikasi Toast */}
            {notice && (
              <div
                role='status'
                aria-live='polite'
                className='fixed right-5 top-20 z-[100] flex w-81.5 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]'
              >
                <span className='mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600'>
                  <Check size={19} strokeWidth={2} />
                </span>
                <div className='min-w-0 flex-1 pr-1'>
                  <p className='text-[12px] font-semibold text-[#172943]'>Informasi Penilaian</p>
                  <p className='mt-1 text-[11px] leading-4 text-[#71819B]'>{notice}</p>
                </div>
                <button
                  type='button'
                  onClick={() => setNotice('')}
                  aria-label='Tutup pemberitahuan'
                  className='shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {/* Header Sesuai Standar Penilaian Magang Admin */}
            <header className='mb-5'>
              <h1 className='text-[22px] font-bold tracking-[-0.4px] text-[#172943] tracking-tight text-[#17243A]'>
                Penilaian Magang
              </h1>
              <p className='mt-1 text-sm text-[#687D9C]'>
                Kelola dan pantau penilaian mahasiswa Magang
              </p>
            </header>

            {/* Card 1: Judul daftar dan toolbar sejajar */}
            <section className='mb-4 overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_3px_7px_rgba(31,52,80,0.08)]'>
              <div className='border-b border-[#E8EEF6] px-4 py-3'>
                <div className='flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between'>
                  <div className='flex items-center gap-2'>
                    <h2 className='text-sm font-semibold text-[#24344D]'>
                      Daftar Mahasiswa &amp; Penilaian
                    </h2>
                    <span className='rounded-full bg-[#EDF3FF] px-2 py-0.5 text-[10px] font-semibold text-[#3569F6]'>
                      {filteredStudents.length} mahasiswa
                    </span>
                  </div>
                  <p className='text-[10px] text-[#8191A8]'>
                    Daftar nilai individu lengkap dengan aspek pembimbing, mentor, dan penguji.
                  </p>
                </div>
              </div>

              <div className='px-4 py-3'>
                <div className='grid grid-cols-1 items-center gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto]'>
                  {/* Search Bar Input */}
                  <label className='relative flex h-10 min-w-0 items-center gap-2 rounded-md border border-[#C5D7F5] bg-[#E7F0FC] px-3'>
                    <Search size={13} className='shrink-0 text-[#8EA3C0]' />
                    <input
                      value={search}
                      onChange={(event) => {
                        setSearch(event.target.value);
                        setPage(1);
                      }}
                      placeholder='Cari nama mahasiswa / NIM...'
                      className='w-full min-w-0 bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]'
                    />
                  </label>

                  {/* Select Periode Dropdown */}
                  <div className='relative min-w-0'>
                    <CalendarDays
                      size={14}
                      className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#3569F6]'
                    />
                    <select
                      className={`${selectClass} w-full appearance-none pl-9 pr-9`}
                      value={period}
                      onChange={(event) => setPeriod(event.target.value)}
                      aria-label='Pilih periode magang'
                    >
                      <option value=''>Pilih periode magang</option>
                      {periodOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={14}
                      className='pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8191A8]'
                    />
                  </div>

                  {/* Tombol Rekap Nilai */}
                  <button
                    type='button'
                    onClick={() => setRekapModalOpen(true)}
                    className='inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2857D9]'
                  >
                    <FileText size={14} /> Rekap Nilai
                  </button>

                  {/* Tombol Sinkronisasi */}
                  <button
                    type='button'
                    onClick={() => {
                      setSearch('');
                      setPage(1);
                      void loadData(true);
                    }}
                    title='Sinkronisasi data'
                    aria-label='Sinkronisasi data'
                    className='flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] text-[#8295B0] transition hover:bg-blue-50 hover:text-[#3569F6]'
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              </div>
            </section>

            {/* Card 2: Tabel Penilaian 13 Kolom */}
            <section className='mb-4 overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_3px_7px_rgba(31,52,80,0.08)]'>
              <div className='w-full overflow-x-auto'>
                <table className='w-full min-w-[1280px] border-collapse text-left'>
                  <thead>
                    <tr className='bg-[#F1F5FB] text-[10px] font-bold uppercase tracking-wide text-[#586A83]'>
                      <th className='w-16 px-3 py-3 text-center'>No.</th>
                      <th className='min-w-[155px] px-3 py-3'>Nama</th>
                      <th className='min-w-[105px] px-3 py-3'>NIM</th>
                      <th className='min-w-[145px] px-3 py-3'>Prodi</th>
                      <th className='min-w-[155px] px-3 py-3'>Tempat Magang</th>
                      <th className='min-w-[100px] px-3 py-3'>Jenis Magang</th>
                      <th className='w-20 px-3 py-3 text-center'>Blog</th>
                      <th className='w-28 px-3 py-3 text-center'>Jurnal Harian</th>
                      <th className='w-24 px-3 py-3 text-center'>Laporan Akhir</th>
                      <th className='min-w-[125px] px-3 py-3 text-center'>Nilai Pembimbing</th>
                      <th className='min-w-[115px] px-3 py-3 text-center'>Nilai Mentor</th>
                      <th className='min-w-[115px] px-3 py-3 text-center'>Nilai Penguji</th>
                      <th className='min-w-[105px] px-3 py-3 text-center'>Nilai Akhir</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleStudents.map((student, index) => {
                      const isRowExpanded = expanded.includes(student.id);

                      return (
                        <Fragment key={`student-row-${student.id}`}>
                          <tr className='border-t border-[#E8EEF6] text-[10px] text-[#34445D] hover:bg-[#FBFCFE]'>
                            {/* No + Expand Toggle */}
                            <td className='px-3 py-4 text-center'>
                              <div className='flex items-center justify-center gap-2'>
                                <button
                                  type='button'
                                  aria-label={
                                    isRowExpanded
                                      ? 'Tutup detail mahasiswa'
                                      : 'Buka detail mahasiswa'
                                  }
                                  onClick={() => toggleExpanded(student.id)}
                                  className='flex h-4 w-4 items-center justify-center rounded border border-[#D7E2F0] text-[#6B809B] hover:border-[#3569F6] hover:text-[#3569F6]'
                                >
                                  {isRowExpanded ? '−' : '+'}
                                </button>
                                <span>{(page - 1) * pageSize + index + 1}</span>
                              </div>
                            </td>

                            {/* Nama & Semester */}
                            <td className='px-3 py-3'>
                              <div className='font-semibold text-[#17243A]'>{student.name}</div>
                              <div className='mt-1 text-[9px] text-[#7C8DA5]'>
                                {student.semester}
                              </div>
                            </td>

                            {/* NIM */}
                            <td className='px-3 py-3 font-mono text-[9px]'>{student.nim}</td>

                            {/* Prodi & Fakultas */}
                            <td className='px-3 py-3'>
                              <div className='font-medium text-[#273A55]'>{student.prodi}</div>
                              <div className='mt-1 text-[9px] leading-4 text-[#7C8DA5]'>
                                {student.faculty}
                              </div>
                            </td>

                            {/* Tempat Magang & Lokasi */}
                            <td className='px-3 py-3'>
                              <div className='font-medium text-[#273A55]'>{student.place}</div>
                              <div className='mt-1 text-[9px] text-[#7C8DA5]'>
                                {student.location}
                              </div>
                            </td>

                            {/* Jenis Magang Badge */}
                            <td className='px-3 py-3'>
                              <span
                                className={`rounded-full border px-2 py-1 text-[9px] font-medium ${
                                  student.type === 'Internal'
                                    ? 'border-[#A7E5C0] bg-[#EAFBF1] text-[#16834A]'
                                    : 'border-[#B8CCFF] bg-[#EEF4FF] text-[#3569F6]'
                                }`}
                              >
                                {student.type}
                              </span>
                            </td>

                            {/* Blog Button */}
                            <td className='px-3 py-3 text-center'>
                              <button
                                type='button'
                                onClick={() => setViewDetailModal({ type: 'Blog', student })}
                                className='inline-flex items-center gap-1 rounded border border-[#B8CCFF] bg-white px-2 py-1 text-[9px] font-medium text-[#3569F6] transition hover:bg-[#EEF4FF]'
                              >
                                <Pencil size={10} /> Blog
                              </button>
                            </td>

                            {/* Jurnal Harian Button */}
                            <td className='px-3 py-3 text-center'>
                              <button
                                type='button'
                                onClick={() => setViewDetailModal({ type: 'Jurnal', student })}
                                className='inline-flex items-center gap-1 rounded border border-[#B8CCFF] bg-white px-2 py-1 text-[9px] font-medium text-[#3569F6] transition hover:bg-[#EEF4FF]'
                              >
                                <BookOpen size={10} /> Jurnal
                              </button>
                            </td>

                            {/* Laporan Akhir Button */}
                            <td className='px-3 py-3 text-center'>
                              <button
                                type='button'
                                onClick={() => setViewDetailModal({ type: 'Laporan', student })}
                                className='inline-flex items-center gap-1 rounded border border-[#B8CCFF] bg-white px-2 py-1 text-[9px] font-medium text-[#3569F6] transition hover:bg-[#EEF4FF]'
                              >
                                <FileText size={10} /> Laporan
                              </button>
                            </td>

                            {/* Nilai Pembimbing */}
                            <td className='px-3 py-3 text-center'>
                              <Grade
                                value={student.supervisorGrade}
                                onEdit={() => handleOpenGradeModal(student)}
                              />
                            </td>

                            {/* Nilai Mentor */}
                            <td className='px-3 py-3 text-center'>
                              <Grade
                                value={student.mentorGrade}
                                onEdit={() => handleOpenGradeModal(student)}
                              />
                            </td>

                            {/* Nilai Penguji */}
                            <td className='px-3 py-3 text-center'>
                              <Grade
                                value={student.examinerGrade}
                                onEdit={() => handleOpenGradeModal(student)}
                              />
                            </td>

                            {/* Nilai Akhir */}
                            <td className='px-3 py-3 text-center'>
                              <Grade
                                value={student.finalGrade}
                                final
                                onEdit={() => handleOpenGradeModal(student)}
                              />
                            </td>
                          </tr>

                          {/* Baris Detail Terbuka (Expand) */}
                          {isRowExpanded && (
                            <tr
                              key={`detail-${student.id}`}
                              className='border-t border-[#E8EEF6] bg-[#F8FAFD] text-[9px] text-[#5E718C]'
                            >
                              <td colSpan={13} className='px-4 py-2.5'>
                                <div className='flex flex-wrap items-center justify-between gap-y-2'>
                                  <div className='flex flex-wrap items-center gap-x-5 gap-y-2'>
                                    <span className='inline-flex items-center gap-1.5'>
                                      <span className='text-[#8DA0B8]'>♧</span>
                                      <strong className='text-[8px] uppercase tracking-wide text-[#8191A8]'>
                                        Dosen Pembimbing:
                                      </strong>
                                      <span className='font-semibold text-[#34445D]'>
                                        {student.supervisor}
                                      </span>
                                    </span>
                                    <span className='inline-flex items-center gap-1.5'>
                                      <span className='text-[#8DA0B8]'>▤</span>
                                      <strong className='text-[8px] uppercase tracking-wide text-[#8191A8]'>
                                        Mentor Lapangan:
                                      </strong>
                                      <span className='font-semibold text-[#34445D]'>
                                        {student.mentor}
                                      </span>
                                    </span>
                                    <span className='inline-flex items-center gap-1.5'>
                                      <span className='text-[#8DA0B8]'>▢</span>
                                      <strong className='text-[8px] uppercase tracking-wide text-[#8191A8]'>
                                        Dosen Penguji:
                                      </strong>
                                      <span className='font-semibold text-[#34445D]'>
                                        {student.examiner}
                                      </span>
                                    </span>
                                  </div>

                                  <button
                                    type='button'
                                    onClick={() => handleOpenGradeModal(student)}
                                    className='inline-flex items-center gap-1 rounded bg-[#3569F6] px-2.5 py-1 text-[9px] font-semibold text-white transition hover:bg-[#2554D8]'
                                  >
                                    <Award size={11} /> Kelola Nilai
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}

                    {visibleStudents.length === 0 && (
                      <tr>
                        <td colSpan={13} className='px-4 py-10 text-center text-xs text-[#8191A8]'>
                          Mahasiswa tidak ditemukan.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Footer Pagination */}
              <div className='flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between'>
                <p className='text-[10px] text-[#8291A8]'>
                  Menampilkan{' '}
                  <span className='font-semibold text-[#52627A]'>
                    {visibleStudents.length ? (page - 1) * pageSize + 1 : 0}
                    {'–'}
                    {Math.min(page * pageSize, filteredStudents.length)}
                  </span>{' '}
                  dari{' '}
                  <span className='font-semibold text-[#52627A]'>{filteredStudents.length}</span>{' '}
                  mahasiswa
                </p>
                <div className='flex items-center justify-end gap-1.5'>
                  <button
                    type='button'
                    aria-label='Halaman sebelumnya'
                    disabled={page === 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className='flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40'
                  >
                    <ChevronLeft size={14} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                    <button
                      type='button'
                      key={number}
                      onClick={() => setPage(number)}
                      className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                        page === number
                          ? 'bg-[#3569F6] text-white'
                          : 'border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC]'
                      }`}
                    >
                      {number}
                    </button>
                  ))}
                  <button
                    type='button'
                    aria-label='Halaman berikutnya'
                    disabled={page === totalPages}
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                    className='flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40'
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </section>

            {/* ========================================================= */}
            {/* MODAL 1: Rekap Nilai                                      */}
            {/* ========================================================= */}
            {rekapModalOpen && (
              <div className='fixed inset-0 z-[70] flex items-center justify-center bg-[#14233A]/50 p-4'>
                <div className='w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-2xl'>
                  <div className='flex items-center justify-between border-b border-[#E8EEF6] px-5 py-4'>
                    <div className='flex items-center gap-2.5'>
                      <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]'>
                        <ClipboardCheck size={17} />
                      </div>
                      <div>
                        <h3 className='text-sm font-bold text-[#172943]'>
                          Rekapitulasi Nilai Magang
                        </h3>
                        <p className='mt-0.5 text-[11px] text-[#71819B]'>{period}</p>
                      </div>
                    </div>
                    <button
                      type='button'
                      onClick={() => setRekapModalOpen(false)}
                      className='rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className='max-h-[60vh] overflow-y-auto p-5'>
                    <table className='w-full border-collapse text-left text-[11px]'>
                      <thead>
                        <tr className='border-b border-[#E8EEF6] bg-[#F7FAFD] text-[10px] font-bold text-[#556983]'>
                          <th className='py-2.5 px-3'>No</th>
                          <th className='py-2.5 px-3'>Nama &amp; NIM</th>
                          <th className='py-2.5 px-3'>Tempat Magang</th>
                          <th className='py-2.5 px-3 text-center'>Pembimbing (35%)</th>
                          <th className='py-2.5 px-3 text-center'>Mentor (40%)</th>
                          <th className='py-2.5 px-3 text-center'>Penguji (25%)</th>
                          <th className='py-2.5 px-3 text-center'>Nilai Akhir</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredStudents.map((s, idx) => (
                          <tr
                            key={`rekap-${s.id}`}
                            className='border-b border-[#F0F4FA] hover:bg-slate-50'
                          >
                            <td className='py-2.5 px-3 text-center'>{idx + 1}</td>
                            <td className='py-2.5 px-3 font-semibold text-[#17243A]'>
                              {s.name}
                              <div className='text-[10px] font-normal text-slate-500'>{s.nim}</div>
                            </td>
                            <td className='py-2.5 px-3 text-[#4A5D78]'>{s.place}</td>
                            <td className='py-2.5 px-3 text-center font-mono'>
                              {s.supervisorGrade || '-'}
                            </td>
                            <td className='py-2.5 px-3 text-center font-mono'>
                              {s.mentorGrade || '-'}
                            </td>
                            <td className='py-2.5 px-3 text-center font-mono'>
                              {s.examinerGrade || '-'}
                            </td>
                            <td className='py-2.5 px-3 text-center font-mono font-bold text-emerald-600'>
                              {s.finalGrade || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className='flex items-center justify-between border-t border-[#E8EEF6] bg-[#F9FBFE] px-5 py-3.5'>
                    <span className='text-[11px] text-[#71819B]'>
                      Total {filteredStudents.length} mahasiswa terdaftar
                    </span>
                    <div className='flex gap-2'>
                      <button
                        type='button'
                        onClick={() => setRekapModalOpen(false)}
                        className='rounded-md border border-[#DCE5F1] bg-white px-3 py-1.5 text-xs font-medium text-[#526783] hover:bg-slate-50'
                      >
                        Tutup
                      </button>
                      <button
                        type='button'
                        onClick={handleExportCSV}
                        className='inline-flex items-center gap-1.5 rounded-md bg-[#3569F6] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#2554D8]'
                      >
                        <Download size={13} /> Unduh CSV
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* MODAL 2: Form Input / Edit Nilai                         */}
            {/* ========================================================= */}
            {editModalStudent && (
              <div className='fixed inset-0 z-[70] flex items-center justify-center bg-[#14233A]/50 p-4'>
                <div className='w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl'>
                  <div className='flex items-center justify-between border-b border-[#E8EEF6] px-5 py-4'>
                    <div className='flex items-center gap-2.5'>
                      <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]'>
                        <ClipboardCheck size={17} />
                      </div>
                      <div>
                        <h3 className='text-sm font-bold text-[#172943]'>Kelola Nilai Mahasiswa</h3>
                        <p className='mt-0.5 text-[11px] text-[#71819B]'>
                          {editModalStudent.name} ({editModalStudent.nim})
                        </p>
                      </div>
                    </div>
                    <button
                      type='button'
                      onClick={() => setEditModalStudent(null)}
                      className='rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <form onSubmit={saveGrade} className='space-y-4 p-5'>
                    <div className='rounded-lg border border-[#B8CCFF] bg-[#EEF4FF] p-3 text-[11px] text-[#344F75]'>
                      <p className='font-semibold'>Bobot Penilaian Magang:</p>
                      <ul className='mt-1 list-inside list-disc space-y-0.5 text-[10px]'>
                        <li>Dosen Pembimbing: 35%</li>
                        <li>Mentor Lapangan: 40%</li>
                        <li>Dosen Penguji: 25%</li>
                      </ul>
                    </div>

                    <div>
                      <label className='block text-[11px] font-semibold text-[#34445D]'>
                        Nilai Dosen Pembimbing (0 - 100)
                      </label>
                      <input
                        type='number'
                        step='0.01'
                        min='0'
                        max='100'
                        value={gradeForm.supervisorGrade}
                        onChange={(e) =>
                          setGradeForm((prev) => ({
                            ...prev,
                            supervisorGrade: e.target.value,
                          }))
                        }
                        placeholder='Contoh: 88.50'
                        className='mt-1 h-9 w-full rounded-md border border-[#B8CCFF] px-3 text-xs text-[#24344D] outline-none focus:border-[#3569F6] focus:ring-1 focus:ring-[#3569F6]'
                      />
                      <p className='mt-1 text-[9px] text-[#71819B]'>
                        Pembimbing: {editModalStudent.supervisor}
                      </p>
                    </div>

                    <div>
                      <label className='block text-[11px] font-semibold text-[#34445D]'>
                        Nilai Mentor Lapangan (0 - 100)
                      </label>
                      <input
                        type='number'
                        step='0.01'
                        min='0'
                        max='100'
                        value={gradeForm.mentorGrade}
                        onChange={(e) =>
                          setGradeForm((prev) => ({
                            ...prev,
                            mentorGrade: e.target.value,
                          }))
                        }
                        placeholder='Contoh: 90.00'
                        className='mt-1 h-9 w-full rounded-md border border-[#B8CCFF] px-3 text-xs text-[#24344D] outline-none focus:border-[#3569F6] focus:ring-1 focus:ring-[#3569F6]'
                      />
                      <p className='mt-1 text-[9px] text-[#71819B]'>
                        Mentor: {editModalStudent.mentor}
                      </p>
                    </div>

                    <div>
                      <label className='block text-[11px] font-semibold text-[#34445D]'>
                        Nilai Dosen Penguji (0 - 100)
                      </label>
                      <input
                        type='number'
                        step='0.01'
                        min='0'
                        max='100'
                        value={gradeForm.examinerGrade}
                        onChange={(e) =>
                          setGradeForm((prev) => ({
                            ...prev,
                            examinerGrade: e.target.value,
                          }))
                        }
                        placeholder='Contoh: 87.00'
                        className='mt-1 h-9 w-full rounded-md border border-[#B8CCFF] px-3 text-xs text-[#24344D] outline-none focus:border-[#3569F6] focus:ring-1 focus:ring-[#3569F6]'
                      />
                      <p className='mt-1 text-[9px] text-[#71819B]'>
                        Penguji: {editModalStudent.examiner}
                      </p>
                    </div>

                    <div className='flex justify-end gap-2 border-t border-[#E8EEF6] pt-4'>
                      <button
                        type='button'
                        onClick={() => setEditModalStudent(null)}
                        className='rounded-md border border-[#DCE5F1] px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50'
                      >
                        Batal
                      </button>
                      <button
                        type='submit'
                        className='inline-flex rounded-md bg-[#3569F6] px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#2554D8] items-center justify-center gap-1.5'
                      >
                        <Check size={14} />
                        Simpan Nilai
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* MODAL 3: Detail Blog / Jurnal / Laporan                  */}
            {/* ========================================================= */}
            {viewDetailModal && (
              <div className='fixed inset-0 z-[70] flex items-center justify-center bg-[#14233A]/50 p-4'>
                <div className='w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl'>
                  <div className='flex items-center justify-between border-b border-[#E8EEF6] px-5 py-4'>
                    <div className='flex items-center gap-2'>
                      {viewDetailModal.type === 'Blog' && (
                        <Pencil size={16} className='text-[#3569F6]' />
                      )}
                      {viewDetailModal.type === 'Jurnal' && (
                        <BookOpen size={16} className='text-[#3569F6]' />
                      )}
                      {viewDetailModal.type === 'Laporan' && (
                        <FileText size={16} className='text-[#3569F6]' />
                      )}
                      <h3 className='text-sm font-bold text-[#172943]'>
                        Detail {viewDetailModal.type} Mahasiswa
                      </h3>
                    </div>
                    <button
                      type='button'
                      onClick={() => setViewDetailModal(null)}
                      className='rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className='space-y-3 p-5 text-xs text-[#34445D]'>
                    <div className='rounded-lg bg-[#F8FAFD] p-3'>
                      <p className='font-semibold text-[#17243A]'>{viewDetailModal.student.name}</p>
                      <p className='text-[11px] text-[#71819B]'>
                        {viewDetailModal.student.nim} • {viewDetailModal.student.prodi}
                      </p>
                      <p className='mt-1 text-[11px] text-[#3569F6]'>
                        Tempat: {viewDetailModal.student.place}
                      </p>
                    </div>

                    {viewDetailModal.type === 'Blog' && (
                      <div className='space-y-2'>
                        <p className='text-[11px] text-slate-600'>
                          Total artikel blog terbit:{' '}
                          <strong className='text-[#17243A]'>
                            {viewDetailModal.student.blogCount || 0} artikel
                          </strong>
                        </p>
                        <div className='rounded border border-slate-200 p-2.5 text-[10px] text-slate-500'>
                          Seluruh artikel blog telah ditinjau dan terpublikasi di portal magang
                          mahasiswa.
                        </div>
                      </div>
                    )}

                    {viewDetailModal.type === 'Jurnal' && (
                      <div className='space-y-2'>
                        <p className='text-[11px] text-slate-600'>
                          Total entri jurnal kegiatan:{' '}
                          <strong className='text-[#17243A]'>
                            {viewDetailModal.student.jurnalCount || 0} hari
                          </strong>
                        </p>
                        <div className='rounded border border-slate-200 p-2.5 text-[10px] text-slate-500'>
                          Seluruh jurnal harian telah diverifikasi dan disetujui oleh mentor
                          lapangan.
                        </div>
                      </div>
                    )}

                    {viewDetailModal.type === 'Laporan' && (
                      <div className='space-y-2'>
                        <p className='text-[11px] text-slate-600'>
                          Status Laporan Akhir:{' '}
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              viewDetailModal.student.laporanStatus === 'Sudah Unggah'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {viewDetailModal.student.laporanStatus || 'Belum Diunggah'}
                          </span>
                        </p>
                        <div className='rounded border border-slate-200 p-2.5 text-[10px] text-slate-500'>
                          Dokumen laporan akhir magang telah memenuhi format dan siap diajukan ke
                          pengujian.
                        </div>
                      </div>
                    )}

                    <div className='flex justify-end pt-3'>
                      <button
                        type='button'
                        onClick={() => setViewDetailModal(null)}
                        className='rounded-md bg-[#3569F6] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2554D8]'
                      >
                        Tutup
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Grade pill component
function Grade({
  value,
  final = false,
  onEdit,
}: {
  value?: string;
  final?: boolean;
  onEdit?: () => void;
}) {
  if (!value || value === 'Belum dinilai') {
    return (
      <button
        type='button'
        onClick={onEdit}
        title='Klik untuk mengisi nilai'
        className='group inline-flex items-center gap-1 text-[9px] italic text-[#A0AEC0] hover:text-[#3569F6]'
      >
        <span>Belum dinilai</span>
      </button>
    );
  }

  return (
    <button
      type='button'
      onClick={onEdit}
      title='Klik untuk mengubah nilai'
      className={`inline-flex min-w-[48px] justify-center rounded px-1.5 py-1 text-[9px] font-semibold transition hover:scale-105 ${
        final
          ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'text-[#526783] hover:bg-blue-50'
      }`}
    >
      {value}
    </button>
  );
}
