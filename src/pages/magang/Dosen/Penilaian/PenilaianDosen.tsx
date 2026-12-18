import {
  Award,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  ClipboardCheck,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Info,
  Pencil,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ApiError,
  authService,
  pendaftaranService,
  penilaianService,
  periodeService,
} from '../../../../services';

export type PenilaianPembimbingData = {
  status: 'Sudah Input' | 'Belum Input';
  skorPembimbingan: number | '';
  skorBlog: number | '';
  skorDokumen: number | '';
  skorUjianLaporan: number | '';
  nilaiAkhir: string;
  catatan: string;
};

export type PenilaianPengujiData = {
  status: 'Sudah Input' | 'Belum Input';
  keputusan: 'Lulus' | 'Tidak Lulus' | '';
  catatan: string;
};

export type StudentGradeItem = {
  id: number;
  name: string;
  nim: string;
  prodi: string;
  faculty: string;
  place: string;
  location: string;
  type: 'Studi Independen' | 'Reguler' | 'Mandiri';
  semester: string;
  supervisor: string;
  mentor: string;
  examiner: string;
  mentorGrade?: string;
  blogCount?: number;
  jurnalCount?: number;
  laporanStatus?: string;
  penilaianPembimbing: PenilaianPembimbingData;
  penilaianPenguji: PenilaianPengujiData;
};

const selectClass =
  'h-10 rounded-md border border-[#B8CCFF] bg-white px-3 text-xs text-[#354760] outline-none transition focus:border-[#3569F6] focus:ring-2 focus:ring-blue-100';

export default function PenilaianDosen() {
  const [data, setData] = useState<StudentGradeItem[]>([]);
  const [periodOptions, setPeriodOptions] = useState<string[]>([
    'Semua Periode',
  ]);
  const [period, setPeriod] = useState('Semua Periode');
  const [jenisMagang, setJenisMagang] = useState('');
  const [expanded, setExpanded] = useState<number[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async (notifyOnDone = false) => {
    try {
      const [me, daftarRes, periodeRes] = await Promise.all([
        authService.getMe().catch(() => null),
        pendaftaranService.list({ jenis_program: 'magang', limit: 100 }),
        periodeService.list({ jenis_program: 'magang', limit: 50 }),
      ]);
      setPeriodOptions([
        'Semua Periode',
        ...periodeRes.data.map((p) => p.nama),
      ]);
      const idDosen = me?.profiles?.id_dosen;
      const listData = daftarRes.data ?? [];
      const allRows = await Promise.all(
        listData.map(async (item) => {
          const [detail, nilai, verif] = await Promise.all([
            pendaftaranService.getById(item.id).catch(() => null),
            penilaianService.getNilai(item.id).catch(() => null),
            penilaianService.getVerifikasiPenguji(item.id).catch(() => null),
          ]);
          const rawItem = item as typeof item & {
            prodi?: string;
            nama_prodi?: string;
            tempat?: string;
            nama_tempat?: string;
          };
          const nilaiItems = Array.isArray(nilai?.items) ? nilai.items : [];
          const pembimbingItems = nilaiItems.filter(
            (n) => n.role_penilai === 'dosen_pembimbing',
          );
          const mentorItems = nilaiItems.filter(
            (n) => n.role_penilai === 'pembimbing_lapangan',
          );
          const mentorAvg =
            mentorItems.length > 0
              ? (
                  mentorItems.reduce((acc, n) => acc + n.nilai, 0) /
                  mentorItems.length
                ).toFixed(2)
              : 'Belum dinilai';
          const pembimbingAvg =
            pembimbingItems.length > 0
              ? (
                  pembimbingItems.reduce((acc, n) => acc + n.nilai, 0) /
                  pembimbingItems.length
                ).toFixed(2)
              : '';
          const verifDecision =
            verif?.status_kelulusan === 'Lulus' ||
            verif?.status_kelulusan === 'Tidak Lulus'
              ? verif.status_kelulusan
              : '';
          return {
            id: item.id,
            name: detail?.mahasiswa.nama || item.nama_mahasiswa,
            nim: detail?.mahasiswa.nim || item.nim_mahasiswa,
            prodi:
              detail?.mahasiswa.prodi ||
              rawItem.prodi ||
              rawItem.nama_prodi ||
              '-',
            faculty: '-',
            place:
              detail?.tempat_program?.nama ||
              rawItem.tempat ||
              rawItem.nama_tempat ||
              '-',
            location: detail?.tempat_program?.kota || '-',
            type: (() => {
              const pName = (
                detail?.periode.nama ||
                item.nama_periode ||
                ''
              ).toLowerCase();
              if (pName.includes('studi independen')) return 'Studi Independen';
              if (pName.includes('mandiri')) return 'Mandiri';
              return 'Reguler';
            })(),
            semester: detail?.periode.nama || item.nama_periode || '-',
            supervisor: detail?.dosen_pembimbing?.nama || '-',
            mentor: detail?.pembimbing_lapangan?.nama || '-',
            examiner: detail?.dosen_penguji?.nama || '-',
            mentorGrade: mentorAvg,
            blogCount: 0,
            jurnalCount: 0,
            laporanStatus: 'Lihat Dokumen',
            penilaianPembimbing: {
              status:
                pembimbingItems.length > 0 ? 'Sudah Input' : 'Belum Input',
              skorPembimbingan: pembimbingItems[0]?.nilai ?? '',
              skorBlog: pembimbingItems[1]?.nilai ?? '',
              skorDokumen: pembimbingItems[2]?.nilai ?? '',
              skorUjianLaporan: pembimbingItems[3]?.nilai ?? '',
              nilaiAkhir:
                nilai?.nilai_akhir != null
                  ? nilai.nilai_akhir.toFixed(2)
                  : pembimbingAvg,
              catatan: pembimbingItems[0]?.catatan || '',
            },
            penilaianPenguji: {
              status: verifDecision ? 'Sudah Input' : 'Belum Input',
              keputusan: verifDecision,
              catatan: verif?.catatan || '',
            },
          } as StudentGradeItem;
        }),
      );
      const assignedRows = idDosen
        ? allRows.filter((_, idx) => {
            const dId = listData[idx]?.id;
            return Boolean(dId);
          })
        : allRows;
      setData(assignedRows.length > 0 ? assignedRows : allRows);
      if (notifyOnDone) {
        setNotice(
          'Data penilaian mahasiswa berhasil disinkronkan dari server.',
        );
      }
    } catch (err) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : 'Gagal memuat data penilaian mahasiswa.',
      );
    }
  }, []);

  const didInitialLoadRef = useRef(false);

  useEffect(() => {
    if (didInitialLoadRef.current) return;
    didInitialLoadRef.current = true;
    void loadData(false);
  }, [loadData]);

  // Modals state
  const [rekapModalOpen, setRekapModalOpen] = useState(false);
  const [viewDetailModal, setViewDetailModal] = useState<{
    type: 'Blog' | 'Jurnal' | 'Laporan';
    student: StudentGradeItem;
  } | null>(null);

  // Modal 1: Penilaian Pembimbing
  const [modalPembimbingStudent, setModalPembimbingStudent] =
    useState<StudentGradeItem | null>(null);
  const [formPembimbing, setFormPembimbing] = useState({
    skorPembimbingan: '',
    skorBlog: '',
    skorDokumen: '',
    skorUjianLaporan: '',
    catatan: '',
  });

  // Modal 2: Penilaian Penguji
  const [modalPengujiStudent, setModalPengujiStudent] =
    useState<StudentGradeItem | null>(null);
  const [formPenguji, setFormPenguji] = useState<{
    keputusan: 'Lulus' | 'Tidak Lulus' | '';
    catatan: string;
  }>({
    keputusan: '',
    catatan: '',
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
        .includes(q),
    );
  }, [search, data]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const visibleStudents = filteredStudents.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  useEffect(() => {
    if (!notice) return;
    const timeoutId = window.setTimeout(() => setNotice(''), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  const showNotice = (message: string) => {
    setNotice(message);
  };

  // Open modal Penilaian Pembimbing
  const handleOpenPembimbingModal = (student: StudentGradeItem) => {
    setModalPembimbingStudent(student);
    setFormPembimbing({
      skorPembimbingan:
        student.penilaianPembimbing.skorPembimbingan !== ''
          ? String(student.penilaianPembimbing.skorPembimbingan)
          : '',
      skorBlog:
        student.penilaianPembimbing.skorBlog !== ''
          ? String(student.penilaianPembimbing.skorBlog)
          : '',
      skorDokumen:
        student.penilaianPembimbing.skorDokumen !== ''
          ? String(student.penilaianPembimbing.skorDokumen)
          : '',
      skorUjianLaporan:
        student.penilaianPembimbing.skorUjianLaporan !== ''
          ? String(student.penilaianPembimbing.skorUjianLaporan)
          : '',
      catatan: student.penilaianPembimbing.catatan || '',
    });
  };

  // Calculate live Nilai Akhir Pembimbing
  const liveNilaiAkhirPembimbing = useMemo(() => {
    const p = parseFloat(formPembimbing.skorPembimbingan) || 0;
    const b = parseFloat(formPembimbing.skorBlog) || 0;
    const d = parseFloat(formPembimbing.skorDokumen) || 0;
    const u = parseFloat(formPembimbing.skorUjianLaporan) || 0;

    if (
      formPembimbing.skorPembimbingan === '' &&
      formPembimbing.skorBlog === '' &&
      formPembimbing.skorDokumen === '' &&
      formPembimbing.skorUjianLaporan === ''
    ) {
      return '';
    }

    const total = p * 0.2 + b * 0.4 + d * 0.15 + u * 0.25;
    return total.toFixed(2);
  }, [formPembimbing]);

  // Save Penilaian Pembimbing
  const handleSavePembimbing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalPembimbingStudent) return;

    const p = parseFloat(formPembimbing.skorPembimbingan);
    const b = parseFloat(formPembimbing.skorBlog);
    const d = parseFloat(formPembimbing.skorDokumen);
    const u = parseFloat(formPembimbing.skorUjianLaporan);

    if (isNaN(p) || isNaN(b) || isNaN(d) || isNaN(u)) {
      showNotice(
        'Harap isi seluruh skor aspek penilaian pembimbing (skala 0 - 100).',
      );
      return;
    }

    if (
      p < 0 ||
      p > 100 ||
      b < 0 ||
      b > 100 ||
      d < 0 ||
      d > 100 ||
      u < 0 ||
      u > 100
    ) {
      showNotice('Skor setiap aspek harus berada dalam rentang 0 sampai 100.');
      return;
    }

    const calculatedTotal = (p * 0.2 + b * 0.4 + d * 0.15 + u * 0.25).toFixed(
      2,
    );
    const scores = [p, b, d, u];

    try {
      const formRes = await penilaianService.getFormPenilaian(
        modalPembimbingStudent.id,
      );
      if (formRes.items.length === 0) {
        showNotice(
          'Instrumen penilaian pembimbing belum dikonfigurasi di backend.',
        );
        return;
      }
      const pembimbingInstrumen = formRes.items.filter(
        (inst) => inst.role_penilai === 'dosen_pembimbing',
      );
      const targetInstrumen =
        pembimbingInstrumen.length > 0 ? pembimbingInstrumen : formRes.items;
      const items = targetInstrumen.map((inst, idx) => ({
        id_instrumen: inst.id_instrumen,
        nilai: scores[idx] ?? Number(calculatedTotal),
        catatan: formPembimbing.catatan.trim() || undefined,
      }));
      await penilaianService.submitPenilaian(modalPembimbingStudent.id, items);
      await loadData(false);
      setModalPembimbingStudent(null);
      showNotice(
        `Penilaian Pembimbing untuk ${modalPembimbingStudent.name} berhasil disimpan (Nilai Akhir: ${calculatedTotal}).`,
      );
    } catch (err) {
      showNotice(
        err instanceof ApiError
          ? err.message
          : 'Gagal menyimpan penilaian pembimbing.',
      );
    }
  };

  // Open modal Penilaian Penguji
  const handleOpenPengujiModal = (student: StudentGradeItem) => {
    setModalPengujiStudent(student);
    setFormPenguji({
      keputusan: student.penilaianPenguji.keputusan || '',
      catatan: student.penilaianPenguji.catatan || '',
    });
  };

  // Save Penilaian Penguji
  const handleSavePenguji = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalPengujiStudent) return;

    if (!formPenguji.keputusan) {
      showNotice(
        'Harap pilih keputusan kelulusan penguji (Lulus atau Tidak Lulus).',
      );
      return;
    }

    try {
      await penilaianService.submitVerifikasiPenguji(modalPengujiStudent.id, {
        status_kelulusan: formPenguji.keputusan,
        catatan: formPenguji.catatan.trim() || undefined,
      });
      await loadData(false);
      setModalPengujiStudent(null);
      showNotice(
        `Penilaian Penguji untuk ${modalPengujiStudent.name} berhasil disimpan (${formPenguji.keputusan}).`,
      );
    } catch (err) {
      showNotice(
        err instanceof ApiError
          ? err.message
          : 'Gagal menyimpan verifikasi penguji.',
      );
    }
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
      'Status Nilai Pembimbing',
      'Skor Pembimbingan (20%)',
      'Skor Blog (40%)',
      'Skor Dokumen (15%)',
      'Skor Ujian Laporan (25%)',
      'Nilai Akhir Pembimbing',
      'Catatan Pembimbing',
      'Dosen Penguji',
      'Status Nilai Penguji',
      'Keputusan Penguji (Lulus/Tidak Lulus)',
      'Catatan Penguji',
    ];

    const rows = filteredStudents.map((s, idx) => [
      idx + 1,
      `"${s.name}"`,
      `"${s.nim}"`,
      `"${s.prodi}"`,
      `"${s.place}"`,
      `"${s.supervisor}"`,
      `"${s.penilaianPembimbing.status}"`,
      `"${s.penilaianPembimbing.skorPembimbingan !== '' ? s.penilaianPembimbing.skorPembimbingan : '-'}"`,
      `"${s.penilaianPembimbing.skorBlog !== '' ? s.penilaianPembimbing.skorBlog : '-'}"`,
      `"${s.penilaianPembimbing.skorDokumen !== '' ? s.penilaianPembimbing.skorDokumen : '-'}"`,
      `"${s.penilaianPembimbing.skorUjianLaporan !== '' ? s.penilaianPembimbing.skorUjianLaporan : '-'}"`,
      `"${s.penilaianPembimbing.nilaiAkhir || '-'}"`,
      `"${s.penilaianPembimbing.catatan.replace(/"/g, '""')}"`,
      `"${s.examiner}"`,
      `"${s.penilaianPenguji.status}"`,
      `"${s.penilaianPenguji.keputusan || '-'}"`,
      `"${s.penilaianPenguji.catatan.replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `Rekap_Penilaian_Dosen_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showNotice('Rekap penilaian berhasil diekspor ke file CSV.');
  };

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <div className="w-full">
        <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 text-[#17243A] sm:p-6 lg:p-7">
          <div className="w-full">
            {/* Notifikasi Toast */}
            {notice && (
              <div
                role="status"
                aria-live="polite"
                className="fixed right-5 top-20 z-100 flex w-85 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Check size={19} strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1 pr-1">
                  <p className="text-[12px] font-semibold text-[#172943]">
                    Informasi Penilaian Dosen
                  </p>
                  <p className="mt-1 text-[11px] leading-4 text-[#71819B]">
                    {notice}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotice('')}
                  aria-label="Tutup pemberitahuan"
                  className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            <header className="mb-5">
              <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
                Penilaian Magang
              </h1>
              <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
                Kelola penilaian mahasiswa magang sebagai Dosen Pembimbing (skor
                berbobot) dan Dosen Penguji (kelulusan).
              </p>
            </header>

            {/* Card 1: Toolbar Filter, Pencarian, Rekap, dan Sinkronisasi */}
            <section className="mb-5 overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="border-b border-[#E8EEF6] px-4 py-3">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-[#24344D]">
                      Daftar Mahasiswa &amp; Penilaian
                    </h2>
                    <span className="rounded-full bg-[#EDF3FF] px-2 py-0.5 text-[10px] font-semibold text-[#3569F6]">
                      {filteredStudents.length} mahasiswa
                    </span>
                  </div>
                  <p className="text-[10px] text-[#8191A8]">
                    Setiap mahasiswa memiliki aksi penilaian mandiri sebagai
                    Pembimbing dan Penguji.
                  </p>
                </div>
              </div>

              <div className="px-4 py-3">
                <div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,200px)_minmax(0,1fr)_auto_auto]">
                  {/* Input Pencarian */}
                  <label className="relative flex h-10 min-w-0 items-center gap-2 rounded-md border border-[#C5D7F5] bg-[#E7F0FC] px-3">
                    <Search size={13} className="shrink-0 text-[#8EA3C0]" />
                    <input
                      value={search}
                      onChange={(event) => {
                        setSearch(event.target.value);
                        setPage(1);
                      }}
                      placeholder="Cari nama mahasiswa / NIM..."
                      className="w-full min-w-0 bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
                    />
                  </label>

                  {/* Filter Jenis Magang */}
                  <div className="relative min-w-0">
                    <select
                      className={`${selectClass} w-full appearance-none pl-3 pr-9`}
                      value={jenisMagang}
                      onChange={(event) => {
                        setJenisMagang(event.target.value);
                        setPage(1);
                      }}
                      aria-label="Filter jenis magang"
                    >
                      <option value="">Semua Jenis Magang</option>
                      <option value="Studi Independen">Studi Independen</option>
                      <option value="Reguler">Reguler</option>
                      <option value="Mandiri">Mandiri</option>
                    </select>
                    <ChevronDown
                      size={14}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8191A8]"
                    />
                  </div>

                  {/* Pilihan Periode Magang */}
                  <div className="relative min-w-0">
                    <CalendarDays
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#3569F6]"
                    />
                    <select
                      className={`${selectClass} w-full appearance-none pl-9 pr-9`}
                      value={period}
                      onChange={(event) => setPeriod(event.target.value)}
                      aria-label="Pilih periode magang"
                    >
                      {periodOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={14}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8191A8]"
                    />
                  </div>

                  {/* Tombol Rekap Nilai */}
                  <button
                    type="button"
                    onClick={() => setRekapModalOpen(true)}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2857D9]"
                  >
                    <FileText size={14} /> Rekap Nilai
                  </button>

                  {/* Tombol Sinkronisasi Data */}
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setPage(1);
                      void loadData(true);
                    }}
                    title="Sinkronisasi data"
                    aria-label="Sinkronisasi data"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] text-[#8295B0] transition hover:bg-blue-50 hover:text-[#3569F6]"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              </div>
            </section>

            {/* Card 2: Tabel Penilaian Utama */}
            <section className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-325 border-collapse text-left">
                  <thead>
                    <tr className="bg-[#F1F5FB] text-[10px] font-bold uppercase tracking-wide text-[#586A83]">
                      <th className="w-14 px-3 py-3 text-center">No.</th>
                      <th className="min-w-38.75 px-3 py-3">Nama</th>
                      <th className="min-w-25 px-3 py-3">NIM</th>
                      <th className="min-w-35 px-3 py-3">Prodi</th>
                      <th className="min-w-37.5 px-3 py-3">Tempat Magang</th>
                      <th className="min-w-23.75 px-3 py-3">Jenis</th>
                      <th className="w-20 px-3 py-3 text-center">Blog</th>
                      <th className="w-24 px-3 py-3 text-center">Jurnal</th>
                      <th className="w-24 px-3 py-3 text-center">Laporan</th>
                      <th className="min-w-33.75 px-3 py-3 text-center">
                        Nilai Pembimbing
                      </th>
                      <th className="min-w-31.25 px-3 py-3 text-center">
                        Nilai Penguji
                      </th>
                      <th className="min-w-72.5 px-3 py-3 text-center">
                        Aksi Penilaian Dosen
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleStudents.map((student, index) => {
                      const isPembimbingDone =
                        student.penilaianPembimbing.status === 'Sudah Input';
                      const isPengujiDone =
                        student.penilaianPenguji.status === 'Sudah Input';

                      const isExpanded = expanded.includes(student.id);
                      return (
                        <Fragment key={`student-row-${student.id}`}>
                          <tr className="border-t border-[#E8EEF6] text-[10px] text-[#34445D] hover:bg-[#FBFCFE]">
                            {/* No */}
                            <td className="px-3 py-4 text-center font-medium text-[#586A83]">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  type="button"
                                  aria-label={
                                    isExpanded
                                      ? 'Tutup detail mahasiswa'
                                      : 'Buka detail mahasiswa'
                                  }
                                  onClick={() =>
                                    setExpanded((curr) =>
                                      curr.includes(student.id)
                                        ? curr.filter((x) => x !== student.id)
                                        : [...curr, student.id],
                                    )
                                  }
                                  className="flex h-4 w-4 items-center justify-center rounded border border-[#D7E2F0] text-[#6B809B] hover:border-[#3569F6] hover:text-[#3569F6]"
                                >
                                  {isExpanded ? '−' : '+'}
                                </button>
                                <span>{(page - 1) * pageSize + index + 1}</span>
                              </div>
                            </td>

                            {/* Nama & Semester */}
                            <td className="px-3 py-3">
                              <div className="font-semibold text-[#17243A]">
                                {student.name}
                              </div>
                              <div className="mt-1 text-[9px] text-[#7C8DA5]">
                                {student.semester}
                              </div>
                            </td>

                            {/* NIM */}
                            <td className="px-3 py-3 font-mono text-[9px]">
                              {student.nim}
                            </td>

                            {/* Prodi & Fakultas */}
                            <td className="px-3 py-3">
                              <div className="font-medium text-[#273A55]">
                                {student.prodi}
                              </div>
                              <div className="mt-1 text-[9px] leading-4 text-[#7C8DA5]">
                                {student.faculty}
                              </div>
                            </td>

                            {/* Tempat Magang & Lokasi */}
                            <td className="px-3 py-3">
                              <div className="font-medium text-[#273A55]">
                                {student.place}
                              </div>
                              <div className="mt-1 text-[9px] text-[#7C8DA5]">
                                {student.location}
                              </div>
                            </td>

                            {/* Jenis Magang Badge */}
                            <td className="px-3 py-3">
                              <span className="rounded-full border border-[#B8CCFF] bg-[#EEF4FF] px-2 py-1 text-[9px] font-medium text-[#3569F6]">
                                {student.type}
                              </span>
                            </td>

                            {/* Blog Button */}
                            <td className="px-3 py-3 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  setViewDetailModal({ type: 'Blog', student })
                                }
                                className="inline-flex items-center gap-1 rounded border border-[#B8CCFF] bg-white px-2 py-1 text-[9px] font-medium text-[#3569F6] transition hover:bg-[#EEF4FF]"
                              >
                                <Pencil size={10} /> Blog
                              </button>
                            </td>

                            {/* Jurnal Harian Button */}
                            <td className="px-3 py-3 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  setViewDetailModal({
                                    type: 'Jurnal',
                                    student,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded border border-[#B8CCFF] bg-white px-2 py-1 text-[9px] font-medium text-[#3569F6] transition hover:bg-[#EEF4FF]"
                              >
                                <BookOpen size={10} /> Jurnal
                              </button>
                            </td>

                            {/* Laporan Akhir Button */}
                            <td className="px-3 py-3 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  setViewDetailModal({
                                    type: 'Laporan',
                                    student,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded border border-[#B8CCFF] bg-white px-2 py-1 text-[9px] font-medium text-[#3569F6] transition hover:bg-[#EEF4FF]"
                              >
                                <FileText size={10} /> Laporan
                              </button>
                            </td>

                            {/* Kolom Status/Skor Nilai Pembimbing */}
                            <td className="px-3 py-3 text-center">
                              {isPembimbingDone ? (
                                <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                                  <CheckCircle2 size={11} />
                                  {student.penilaianPembimbing.nilaiAkhir}
                                </span>
                              ) : (
                                <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[9px] font-medium text-amber-700">
                                  Belum Input
                                </span>
                              )}
                            </td>

                            {/* Kolom Status/Keputusan Nilai Penguji */}
                            <td className="px-3 py-3 text-center">
                              {isPengujiDone ? (
                                student.penilaianPenguji.keputusan ===
                                'Lulus' ? (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                                    <CircleCheck size={11} /> Lulus
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700">
                                    <CircleX size={11} /> Tidak Lulus
                                  </span>
                                )
                              ) : (
                                <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[9px] font-medium text-slate-500">
                                  Belum Input
                                </span>
                              )}
                            </td>

                            {/* Kolom Aksi Penilaian: DUA AKSI TERPISAH */}
                            <td className="px-3 py-3 text-center">
                              <div className="flex items-center justify-center gap-2">
                                {/* Aksi 1: Nilai sebagai Dosen Pembimbing */}
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenPembimbingModal(student)
                                  }
                                  title={
                                    isPembimbingDone
                                      ? 'Pembimbing: Sudah Dinilai (klik untuk ubah)'
                                      : 'Buka form penilaian sebagai Dosen Pembimbing'
                                  }
                                  className={`inline-flex h-8 min-w-33 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-[10px] font-semibold transition ${
                                    isPembimbingDone
                                      ? 'border border-emerald-500 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                      : 'bg-[#3569F6] text-white hover:bg-[#2554D8]'
                                  }`}
                                >
                                  {isPembimbingDone ? (
                                    <Check size={12} />
                                  ) : (
                                    <Award size={12} />
                                  )}
                                  {isPembimbingDone
                                    ? 'Pembimbing · Dinilai'
                                    : 'Nilai Pembimbing'}
                                </button>

                                {/* Aksi 2: Nilai sebagai Dosen Penguji */}
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleOpenPengujiModal(student)
                                  }
                                  title={
                                    isPengujiDone
                                      ? 'Penguji: Sudah Dinilai (klik untuk ubah)'
                                      : 'Buka form penilaian sebagai Dosen Penguji'
                                  }
                                  className={`inline-flex h-8 min-w-33 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-[10px] font-semibold transition ${
                                    isPengujiDone
                                      ? 'border border-emerald-500 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                      : 'border border-[#B8CCFF] bg-white text-[#3569F6] hover:bg-[#EEF4FF]'
                                  }`}
                                >
                                  {isPengujiDone ? (
                                    <Check size={12} />
                                  ) : (
                                    <ShieldCheck size={12} />
                                  )}
                                  {isPengujiDone
                                    ? 'Penguji · Dinilai'
                                    : 'Nilai Penguji'}
                                </button>
                              </div>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr className="border-t border-[#E8EEF6] bg-[#F8FAFD] text-[9px] text-[#5E718C]">
                              <td colSpan={12} className="px-4 py-2.5">
                                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                                  <span className="inline-flex items-center gap-1.5">
                                    <strong className="text-[8px] uppercase tracking-wide text-[#8191A8]">
                                      Dosen Pembimbing:
                                    </strong>
                                    <span className="font-semibold text-[#34445D]">
                                      {student.supervisor}
                                    </span>
                                  </span>
                                  <span className="inline-flex items-center gap-1.5">
                                    <strong className="text-[8px] uppercase tracking-wide text-[#8191A8]">
                                      Mentor Lapangan:
                                    </strong>
                                    <span className="font-semibold text-[#34445D]">
                                      {student.mentor}
                                    </span>
                                  </span>
                                  <span className="inline-flex items-center gap-1.5">
                                    <strong className="text-[8px] uppercase tracking-wide text-[#8191A8]">
                                      Dosen Penguji:
                                    </strong>
                                    <span className="font-semibold text-[#34445D]">
                                      {student.examiner}
                                    </span>
                                  </span>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}

                    {visibleStudents.length === 0 && (
                      <tr>
                        <td
                          colSpan={12}
                          className="px-4 py-10 text-center text-xs text-[#8191A8]"
                        >
                          Mahasiswa tidak ditemukan.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Footer Paginasi */}
              <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[10px] text-[#8291A8]">
                  Menampilkan{' '}
                  <span className="font-semibold text-[#52627A]">
                    {visibleStudents.length ? (page - 1) * pageSize + 1 : 0}
                    {'–'}
                    {Math.min(page * pageSize, filteredStudents.length)}
                  </span>{' '}
                  dari{' '}
                  <span className="font-semibold text-[#52627A]">
                    {filteredStudents.length}
                  </span>{' '}
                  mahasiswa
                </p>
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    aria-label="Halaman sebelumnya"
                    disabled={page === 1}
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (number) => (
                      <button
                        type="button"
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
                    ),
                  )}
                  <button
                    type="button"
                    aria-label="Halaman berikutnya"
                    disabled={page === totalPages}
                    onClick={() =>
                      setPage((current) => Math.min(totalPages, current + 1))
                    }
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </section>

            {/* ==================================================================== */}
            {/* MODAL 1: FORM NILAI SEBAGAI DOSEN PEMBIMBING (SKOR BERBOBOT) */}
            {/* ==================================================================== */}
            {modalPembimbingStudent && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 sm:p-5"
                onMouseDown={(e) => {
                  if (e.target === e.currentTarget)
                    setModalPembimbingStudent(null);
                }}
              >
                <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
                  {/* Header Modal */}
                  <div className="flex items-center justify-between border-b border-[#E8EEF6] bg-[#EEF4FF] px-6 py-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3569F6] text-white">
                        <Award size={18} />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-[#172943]">
                          Form Penilaian Dosen Pembimbing
                        </h3>
                        <p className="text-[11px] text-[#687D9C]">
                          Penilaian kegiatan magang mahasiswa berbasis sistem
                          skor dan pembobotan resmi.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setModalPembimbingStudent(null)}
                      className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-600"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Form Content */}
                  <form
                    onSubmit={handleSavePembimbing}
                    className="flex flex-1 flex-col overflow-y-auto p-6"
                  >
                    {/* Informasi Mahasiswa & Blog */}
                    <div className="mb-5 rounded-lg border border-[#B8CCFF] bg-[#F8FAFD] p-4 text-xs">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <span className="block text-[10px] font-medium text-[#8191A8] uppercase tracking-wider">
                            Nama Mahasiswa
                          </span>
                          <p className="mt-0.5 font-bold text-[#17243A]">
                            {modalPembimbingStudent.name}
                          </p>
                          <p className="text-[11px] font-mono text-[#5D718C]">
                            {modalPembimbingStudent.nim}
                          </p>
                        </div>

                        <div>
                          <span className="block text-[10px] font-medium text-[#8191A8] uppercase tracking-wider">
                            Nama Prodi
                          </span>
                          <p className="mt-0.5 font-semibold text-[#17243A]">
                            {modalPembimbingStudent.prodi}
                          </p>
                          <p className="text-[11px] text-[#5D718C]">
                            {modalPembimbingStudent.faculty}
                          </p>
                        </div>

                        <div>
                          <span className="block text-[10px] font-medium text-[#8191A8] uppercase tracking-wider">
                            Blog Mahasiswa
                          </span>
                          <div className="mt-0.5 flex items-center gap-1.5">
                            <span className="font-semibold text-[#3569F6]">
                              {modalPembimbingStudent.blogCount || 0} Postingan
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setViewDetailModal({
                                  type: 'Blog',
                                  student: modalPembimbingStudent,
                                })
                              }
                              className="inline-flex items-center gap-0.5 text-[10px] text-[#3569F6] underline hover:text-[#2554D8]"
                            >
                              (Buka Blog)
                            </button>
                          </div>
                          <p className="text-[10px] text-[#8191A8]">
                            Wajib dinilai pada aspek blog
                          </p>
                        </div>

                        <div>
                          <span className="block text-[10px] font-medium text-[#8191A8] uppercase tracking-wider">
                            Status Penilaian
                          </span>
                          <div className="mt-1">
                            {modalPembimbingStudent.penilaianPembimbing
                              .status === 'Sudah Input' ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-700">
                                <CircleCheck size={11} /> Sudah Input (
                                {
                                  modalPembimbingStudent.penilaianPembimbing
                                    .nilaiAkhir
                                }
                                )
                              </span>
                            ) : (
                              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-medium text-amber-700">
                                Belum Input
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Tabel Penilaian Pembimbing */}
                    <div className="mb-5 overflow-hidden rounded-lg border border-[#B8CCFF]">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#D9E5F7] bg-[#EEF4FF] text-[10px] font-bold uppercase text-[#52627A]">
                            <th className="w-12 px-3 py-3 text-center">No</th>
                            <th className="px-4 py-3">Aspek Penilaian</th>
                            <th className="w-24 px-3 py-3 text-center">
                              Bobot
                            </th>
                            <th className="w-48 px-4 py-3 text-center">
                              Input Skor (0-100)
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8EEF6]">
                          {/* Aspek 1: Pembimbingan (20%) */}
                          <tr className="hover:bg-slate-50/60">
                            <td className="px-3 py-4 text-center font-bold text-slate-500">
                              1
                            </td>
                            <td className="px-4 py-4">
                              <p className="text-xs font-bold text-[#17243A]">
                                Pembimbingan
                              </p>
                              <div className="mt-1.5 rounded-md border border-slate-200/80 bg-slate-50 p-2 text-[10px] leading-relaxed text-[#5A6D87]">
                                <span className="font-semibold text-[#34445E]">
                                  Subaspek Penilaian:
                                </span>
                                <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5">
                                  <span>• Kedisiplinan</span>
                                  <span>• Kreativitas</span>
                                  <span>• Kerjasama</span>
                                  <span>• Kejujuran</span>
                                  <span>• Kesopanan (Tata Krama)</span>
                                  <span>• Semangat Kerja</span>
                                  <span>• Keuletan (Ketekunan)</span>
                                  <span>• Tanggung Jawab</span>
                                  <span>• Kemampuan Berkomunikasi</span>
                                  <span>• Kualitas Pekerjaan</span>
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-4 text-center font-bold text-[#3569F6]">
                              20%
                            </td>
                            <td className="px-4 py-4 text-center align-top">
                              <div className="flex flex-col items-center">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.01"
                                  required
                                  value={formPembimbing.skorPembimbingan}
                                  onChange={(e) =>
                                    setFormPembimbing((prev) => ({
                                      ...prev,
                                      skorPembimbingan: e.target.value,
                                    }))
                                  }
                                  placeholder="0 - 100"
                                  className="w-32 rounded-md border border-[#B8CCFF] px-3 py-2 text-center text-xs font-bold text-[#17243A] outline-none focus:border-[#3569F6] focus:ring-2 focus:ring-blue-100"
                                />
                                {formPembimbing.skorPembimbingan !== '' && (
                                  <span className="mt-1 text-[10px] font-medium text-slate-500">
                                    Kontribusi:{' '}
                                    {(
                                      (parseFloat(
                                        formPembimbing.skorPembimbingan,
                                      ) || 0) * 0.2
                                    ).toFixed(2)}
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>

                          {/* Aspek 2: Blog (40%) */}
                          <tr className="hover:bg-slate-50/60">
                            <td className="px-3 py-4 text-center font-bold text-slate-500">
                              2
                            </td>
                            <td className="px-4 py-4">
                              <p className="text-xs font-bold text-[#17243A]">
                                Blog
                              </p>
                              <p className="mt-1 text-[11px] text-[#6A7E99]">
                                Konsistensi publikasi, refleksi kegiatan,
                                kualitas dokumentasi artikel mingguan di blog
                                mahasiswa.
                              </p>
                            </td>
                            <td className="px-3 py-4 text-center font-bold text-[#3569F6]">
                              40%
                            </td>
                            <td className="px-4 py-4 text-center align-middle">
                              <div className="flex flex-col items-center">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.01"
                                  required
                                  value={formPembimbing.skorBlog}
                                  onChange={(e) =>
                                    setFormPembimbing((prev) => ({
                                      ...prev,
                                      skorBlog: e.target.value,
                                    }))
                                  }
                                  placeholder="0 - 100"
                                  className="w-32 rounded-md border border-[#B8CCFF] px-3 py-2 text-center text-xs font-bold text-[#17243A] outline-none focus:border-[#3569F6] focus:ring-2 focus:ring-blue-100"
                                />
                                {formPembimbing.skorBlog !== '' && (
                                  <span className="mt-1 text-[10px] font-medium text-slate-500">
                                    Kontribusi:{' '}
                                    {(
                                      (parseFloat(formPembimbing.skorBlog) ||
                                        0) * 0.4
                                    ).toFixed(2)}
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>

                          {/* Aspek 3: Kelengkapan Dokumen di Sistem (15%) */}
                          <tr className="hover:bg-slate-50/60">
                            <td className="px-3 py-4 text-center font-bold text-slate-500">
                              3
                            </td>
                            <td className="px-4 py-4">
                              <p className="text-xs font-bold text-[#17243A]">
                                Kelengkapan Dokumen di Sistem (Surat Ijin Orang
                                Tua, MoU/MoA/PKS, Proposal/Laporan Akhir, dan
                                Sertifikat Magang)
                              </p>
                              <p className="mt-1 text-[11px] text-[#6A7E99]">
                                Kelengkapan berkas administrasi dan legalitas
                                magang yang telah diunggah di sistem.
                              </p>
                            </td>
                            <td className="px-3 py-4 text-center font-bold text-[#3569F6]">
                              15%
                            </td>
                            <td className="px-4 py-4 text-center align-middle">
                              <div className="flex flex-col items-center">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.01"
                                  required
                                  value={formPembimbing.skorDokumen}
                                  onChange={(e) =>
                                    setFormPembimbing((prev) => ({
                                      ...prev,
                                      skorDokumen: e.target.value,
                                    }))
                                  }
                                  placeholder="0 - 100"
                                  className="w-32 rounded-md border border-[#B8CCFF] px-3 py-2 text-center text-xs font-bold text-[#17243A] outline-none focus:border-[#3569F6] focus:ring-2 focus:ring-blue-100"
                                />
                                {formPembimbing.skorDokumen !== '' && (
                                  <span className="mt-1 text-[10px] font-medium text-slate-500">
                                    Kontribusi:{' '}
                                    {(
                                      (parseFloat(formPembimbing.skorDokumen) ||
                                        0) * 0.15
                                    ).toFixed(2)}
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>

                          {/* Aspek 4: Ujian dan Laporan Akhir (25%) */}
                          <tr className="hover:bg-slate-50/60">
                            <td className="px-3 py-4 text-center font-bold text-slate-500">
                              4
                            </td>
                            <td className="px-4 py-4">
                              <p className="text-xs font-bold text-[#17243A]">
                                Ujian dan Laporan Akhir
                              </p>
                              <div className="mt-1.5 rounded-md border border-slate-200/80 bg-slate-50 p-2 text-[10px] leading-relaxed text-[#5A6D87]">
                                <span className="font-semibold text-[#34445E]">
                                  Subaspek Penilaian:
                                </span>
                                <div className="mt-1 space-y-0.5">
                                  <p>• Sistematika penyajian</p>
                                  <p>• Penggunaan alat bantu yang efisien</p>
                                  <p>
                                    • Penggunaan bahasa lisan yang baik, benar
                                    dan efektif
                                  </p>
                                  <p>
                                    • Ketepatan jawaban dan originalitas tulisan
                                  </p>
                                  <p>• Kemampuan mempertahankan argumentasi</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-4 text-center font-bold text-[#3569F6]">
                              25%
                            </td>
                            <td className="px-4 py-4 text-center align-top">
                              <div className="flex flex-col items-center">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.01"
                                  required
                                  value={formPembimbing.skorUjianLaporan}
                                  onChange={(e) =>
                                    setFormPembimbing((prev) => ({
                                      ...prev,
                                      skorUjianLaporan: e.target.value,
                                    }))
                                  }
                                  placeholder="0 - 100"
                                  className="w-32 rounded-md border border-[#B8CCFF] px-3 py-2 text-center text-xs font-bold text-[#17243A] outline-none focus:border-[#3569F6] focus:ring-2 focus:ring-blue-100"
                                />
                                {formPembimbing.skorUjianLaporan !== '' && (
                                  <span className="mt-1 text-[10px] font-medium text-slate-500">
                                    Kontribusi:{' '}
                                    {(
                                      (parseFloat(
                                        formPembimbing.skorUjianLaporan,
                                      ) || 0) * 0.25
                                    ).toFixed(2)}
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        </tbody>

                        {/* Baris Total Nilai Akhir Pembimbing */}
                        <tfoot>
                          <tr className="border-t-2 border-[#B8CCFF] bg-[#EEF4FF] font-bold">
                            <td
                              colSpan={2}
                              className="px-4 py-3 text-right text-xs"
                            >
                              NILAI AKHIR PEMBIMBING:
                            </td>
                            <td className="px-3 py-3 text-center text-xs text-[#3569F6]">
                              100%
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className="inline-block rounded-md border border-[#3569F6] bg-white px-4 py-1.5 text-sm font-extrabold text-[#3569F6] shadow-xs">
                                {liveNilaiAkhirPembimbing || '0.00'}
                              </span>
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    {/* Bagian Catatan */}
                    <div className="mb-4">
                      <label className="mb-1.5 block text-xs font-semibold text-[#24344D]">
                        Catatan Dosen Pembimbing
                      </label>
                      <textarea
                        rows={3}
                        value={formPembimbing.catatan}
                        onChange={(e) =>
                          setFormPembimbing((prev) => ({
                            ...prev,
                            catatan: e.target.value,
                          }))
                        }
                        placeholder="Tuliskan catatan evaluasi bimbingan, catatan kemajuan mahasiswa, atau saran pengembangan..."
                        className="w-full rounded-md border border-[#B8CCFF] p-3 text-xs text-[#17243A] outline-none focus:border-[#3569F6] focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    {/* Footer Modal Actions */}
                    <div className="mt-auto flex items-center justify-end gap-2 border-t border-[#E8EEF6] pt-4">
                      <button
                        type="button"
                        onClick={() => setModalPembimbingStudent(null)}
                        className="rounded-md border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center rounded-md bg-[#3569F6] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2554D8] justify-center gap-1.5"
                      >
                        <Check size={14} /> Simpan Nilai Pembimbing
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* ==================================================================== */}
            {/* MODAL 2: FORM NILAI SEBAGAI DOSEN PENGUJI (LULUS / TIDAK LULUS) */}
            {/* ==================================================================== */}
            {modalPengujiStudent && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 sm:p-5"
                onMouseDown={(e) => {
                  if (e.target === e.currentTarget)
                    setModalPengujiStudent(null);
                }}
              >
                <div className="w-full max-w-lg overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
                  {/* Header Modal */}
                  <div className="flex items-center justify-between border-b border-[#E8EEF6] bg-emerald-50/70 px-6 py-4">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                        <ShieldCheck size={18} />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-[#172943]">
                          Form Penilaian Dosen Penguji
                        </h3>
                        <p className="text-[11px] text-[#687D9C]">
                          Penetapan status kelulusan seminar dan ujian magang
                          mahasiswa.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setModalPengujiStudent(null)}
                      className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-600"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Form Content */}
                  <form onSubmit={handleSavePenguji} className="p-6">
                    {/* Banner Info Penting */}
                    <div className="mb-5 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900">
                      <Info
                        size={18}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />
                      <div>
                        <p className="font-bold text-amber-900">
                          Info Penting!
                        </p>
                        <p className="mt-0.5 leading-relaxed text-amber-800">
                          Silahkan Lakukan Penilaian Magang Mahasiswa Sesuai
                          Format Penilaian Magang Penguji (Lulus atau Tidak
                          Lulus)
                        </p>
                      </div>
                    </div>

                    {/* Detail Mahasiswa */}
                    <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 text-xs">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <span className="block text-[10px] font-medium text-slate-400 uppercase">
                            NIM
                          </span>
                          <p className="font-mono font-bold text-slate-900">
                            {modalPengujiStudent.nim}
                          </p>
                        </div>

                        <div>
                          <span className="block text-[10px] font-medium text-slate-400 uppercase">
                            Nama Mahasiswa
                          </span>
                          <p className="font-bold text-slate-900">
                            {modalPengujiStudent.name}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Pilihan Nilai Penguji: Lulus / Tidak Lulus */}
                    <div className="mb-5">
                      <label className="mb-2 block text-xs font-semibold text-[#24344D]">
                        Nilai Penguji <span className="text-rose-500">*</span>
                      </label>

                      <div className="grid grid-cols-2 gap-3">
                        {/* Opsi: Lulus */}
                        <button
                          type="button"
                          onClick={() =>
                            setFormPenguji((prev) => ({
                              ...prev,
                              keputusan: 'Lulus',
                            }))
                          }
                          className={`flex items-center justify-center gap-2 rounded-lg border-2 p-3.5 font-bold text-xs transition ${
                            formPenguji.keputusan === 'Lulus'
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-100 shadow-xs'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <CircleCheck
                            size={17}
                            className={
                              formPenguji.keputusan === 'Lulus'
                                ? 'text-emerald-600'
                                : 'text-slate-400'
                            }
                          />
                          Lulus
                        </button>

                        {/* Opsi: Tidak Lulus */}
                        <button
                          type="button"
                          onClick={() =>
                            setFormPenguji((prev) => ({
                              ...prev,
                              keputusan: 'Tidak Lulus',
                            }))
                          }
                          className={`flex items-center justify-center gap-2 rounded-lg border-2 p-3.5 font-bold text-xs transition ${
                            formPenguji.keputusan === 'Tidak Lulus'
                              ? 'border-rose-600 bg-rose-50 text-rose-800 ring-2 ring-rose-100 shadow-xs'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <CircleX
                            size={17}
                            className={
                              formPenguji.keputusan === 'Tidak Lulus'
                                ? 'text-rose-600'
                                : 'text-slate-400'
                            }
                          />
                          Tidak Lulus
                        </button>
                      </div>
                    </div>

                    {/* Bagian Catatan Penguji */}
                    <div className="mb-5">
                      <label className="mb-1.5 block text-xs font-semibold text-[#24344D]">
                        Catatan Penguji
                      </label>
                      <textarea
                        rows={3}
                        value={formPenguji.catatan}
                        onChange={(e) =>
                          setFormPenguji((prev) => ({
                            ...prev,
                            catatan: e.target.value,
                          }))
                        }
                        placeholder="Tuliskan catatan pengujian, pertimbangan kelulusan, atau masukan revisi seminar..."
                        className="w-full rounded-md border border-[#B8CCFF] p-3 text-xs text-[#17243A] outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      />
                    </div>

                    {/* Footer Modal Actions */}
                    <div className="flex items-center justify-end gap-2 border-t border-[#E8EEF6] pt-4">
                      <button
                        type="button"
                        onClick={() => setModalPengujiStudent(null)}
                        className="rounded-md border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center rounded-md bg-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 justify-center gap-1.5"
                      >
                        <Check size={14} /> Simpan Nilai Penguji
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* ==================================================================== */}
            {/* MODAL 3: REKAPITULASI NILAI & EXPORT CSV */}
            {/* ==================================================================== */}
            {rekapModalOpen && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
                onMouseDown={(e) => {
                  if (e.target === e.currentTarget) setRekapModalOpen(false);
                }}
              >
                <div className="flex max-h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#E8EEF6] px-6 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                        <ClipboardCheck size={17} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#172943]">
                          Rekapitulasi Penilaian Dosen Magang
                        </h3>
                        <p className="mt-0.5 text-xs text-[#71819B]">
                          {period}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleExportCSV}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#3569F6] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#2554D8]"
                      >
                        <Download size={13} /> Export CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => setRekapModalOpen(false)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-auto p-4">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-600">
                          <th className="p-2.5">No</th>
                          <th className="p-2.5">Nama & NIM</th>
                          <th className="p-2.5">Tempat Magang</th>
                          <th className="p-2.5 text-center">
                            Nilai Pembimbing (Skor)
                          </th>
                          <th className="p-2.5 text-center">
                            Nilai Penguji (Status)
                          </th>
                          <th className="p-2.5">Catatan Pembimbing</th>
                          <th className="p-2.5">Catatan Penguji</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredStudents.map((s, idx) => (
                          <tr
                            key={s.id}
                            className="border-b border-slate-100 text-slate-700 hover:bg-blue-50/30"
                          >
                            <td className="p-2.5">{idx + 1}</td>
                            <td className="p-2.5">
                              <p className="font-semibold text-slate-900">
                                {s.name}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {s.nim}
                              </p>
                            </td>
                            <td className="p-2.5 text-slate-600">{s.place}</td>
                            <td className="p-2.5 text-center font-bold text-blue-700">
                              {s.penilaianPembimbing.status === 'Sudah Input'
                                ? s.penilaianPembimbing.nilaiAkhir
                                : '-'}
                            </td>
                            <td className="p-2.5 text-center">
                              {s.penilaianPenguji.status === 'Sudah Input' ? (
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    s.penilaianPenguji.keputusan === 'Lulus'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-rose-100 text-rose-800'
                                  }`}
                                >
                                  {s.penilaianPenguji.keputusan}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic">-</span>
                              )}
                            </td>
                            <td className="max-w-50 truncate p-2.5 text-[11px] text-slate-600">
                              {s.penilaianPembimbing.catatan || '-'}
                            </td>
                            <td className="max-w-50 truncate p-2.5 text-[11px] text-slate-600">
                              {s.penilaianPenguji.catatan || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex justify-end border-t border-[#E8EEF6] bg-slate-50 px-5 py-3">
                    <button
                      type="button"
                      onClick={() => setRekapModalOpen(false)}
                      className="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ==================================================================== */}
            {/* MODAL 4: VIEW DETAIL BERKAS (BLOG, JURNAL, LAPORAN) */}
            {/* ==================================================================== */}
            {viewDetailModal && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
                onMouseDown={(e) => {
                  if (e.target === e.currentTarget) setViewDetailModal(null);
                }}
              >
                <div className="w-full max-w-md overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
                  <div className="flex items-center justify-between border-b border-[#E8EEF6] px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                        <Eye size={17} />
                      </div>
                      <h3 className="text-sm font-bold text-[#172943]">
                        Detail {viewDetailModal.type} Mahasiswa
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setViewDetailModal(null)}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="p-5 text-xs text-slate-700">
                    <div className="mb-4 rounded-lg bg-blue-50/70 p-3">
                      <p className="font-bold text-[#17243A]">
                        {viewDetailModal.student.name}
                      </p>
                      <p className="text-[11px] text-[#5D718C]">
                        {viewDetailModal.student.nim} ·{' '}
                        {viewDetailModal.student.prodi}
                      </p>
                    </div>

                    {viewDetailModal.type === 'Blog' && (
                      <div className="space-y-2">
                        <p className="text-slate-600">
                          Jumlah postingan blog kegiatan magang:{' '}
                          <strong className="text-blue-600">
                            {viewDetailModal.student.blogCount || 0} artikel
                          </strong>
                        </p>
                        <div className="mt-3 rounded border border-slate-200 p-3 text-[11px] text-slate-500">
                          <p className="font-semibold text-slate-700">
                            Postingan Terbaru:
                          </p>
                          <p className="mt-1 italic">
                            "Refleksi Minggu ke-12: Implementasi Layanan Cloud
                            di Lingkungan Instansi Mitra"
                          </p>
                        </div>
                      </div>
                    )}

                    {viewDetailModal.type === 'Jurnal' && (
                      <div className="space-y-2">
                        <p className="text-slate-600">
                          Total catatan jurnal harian:{' '}
                          <strong className="text-blue-600">
                            {viewDetailModal.student.jurnalCount || 0} entri
                          </strong>
                        </p>
                        <p className="text-[11px] text-[#71819B]">
                          Status jurnal telah diperiksa dan tervalidasi oleh
                          dosen pembimbing.
                        </p>
                      </div>
                    )}

                    {viewDetailModal.type === 'Laporan' && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-600">
                            Status Laporan:
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                            <CircleCheck size={11} />
                            {viewDetailModal.student.laporanStatus ||
                              'Sudah Unggah'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between rounded border border-slate-200 p-3 text-[11px]">
                          <div className="flex items-center gap-2 truncate pr-2">
                            <FileText size={16} className="text-[#3569F6]" />
                            <span className="truncate font-medium text-slate-800">
                              Laporan_Akhir_Magang_{viewDetailModal.student.nim}
                              .pdf
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              showNotice(
                                `Membuka Laporan_Akhir_Magang_${viewDetailModal.student.nim}.pdf`,
                              )
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3569F6] hover:underline"
                          >
                            <ExternalLink size={12} /> Buka
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end border-t border-[#E8EEF6] bg-slate-50 px-5 py-3">
                    <button
                      type="button"
                      onClick={() => setViewDetailModal(null)}
                      className="rounded-md border border-slate-300 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Tutup
                    </button>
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
