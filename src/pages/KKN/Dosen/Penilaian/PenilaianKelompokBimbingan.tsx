import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FileText,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  Info,
  Download,
  Users,
  Check,
} from 'lucide-react';
import {
  ApiError,
  authService,
  dokumenService,
  kknService,
  pendaftaranService,
  penilaianService,
} from '../../../../services';

interface AssessmentAspect {
  name: string;
  description: string;
  weight: number;
}

const BIMBINGAN_ASPECTS: AssessmentAspect[] = [
  { name: 'Aspek 1', description: 'Format Laporan', weight: 15 },
  { name: 'Aspek 2', description: 'Isi Laporan', weight: 55 },
  { name: 'Aspek 3', description: 'Kerapian', weight: 15 },
  { name: 'Aspek 4', description: 'Bahasa & Ejaan', weight: 15 },
];

interface StudentScoreItem {
  id: number;
  nim: string;
  nama: string;
  prodi: string;
  fakultas: string;
  statusLaporanIndividu: 'Sudah Diunggah' | 'Belum Diunggah';
  fileLaporanUrl?: string;
  scores: number[];
}

export default function PenilaianKelompokBimbingan() {
  const minScore = 20;
  const maxScore = 100;
  const pageSize = 10; // Tampilkan maksimal 10 mahasiswa per halaman

  const [students, setStudents] = useState<StudentScoreItem[]>([]);
  const [savedScoresSnapshot, setSavedScoresSnapshot] = useState<string>('[]');

  const loadData = useCallback(async () => {
    try {
      const [me, klpRes, res] = await Promise.all([
        authService.getMe().catch(() => null),
        kknService.admin.listKelompok({ limit: 50 }).catch(() => null),
        pendaftaranService.list({
          jenis_program: 'kkn',
          limit: 100,
        }),
      ]);

      const idDosen = me?.profiles?.id_dosen;
      const kelompokList = klpRes?.data ?? [];
      const matchedKelompok =
        (idDosen
          ? kelompokList.find(
              (k) =>
                k.id_dosen === idDosen &&
                Array.isArray(k.anggota) &&
                k.anggota.length > 0,
            )
          : undefined) ??
        kelompokList.find(
          (k) => Array.isArray(k.anggota) && k.anggota.length > 0,
        );

      const anggotaFromKelompok = matchedKelompok?.anggota ?? [];
      const pendaftaranIds = new Set(res.data.map((p) => p.id));

      const baseEntries = [
        ...anggotaFromKelompok.map((a) => ({
          id: a.id_pendaftaran ?? 0,
          nim: a.nim,
          nama: a.nama,
          prodi: a.prodi || '-',
          fakultas: a.fakultas || '-',
        })),
        ...res.data
          .filter(
            (p) => !anggotaFromKelompok.some((a) => a.id_pendaftaran === p.id),
          )
          .map((p) => ({
            id: p.id,
            nim: p.nim_mahasiswa,
            nama: p.nama_mahasiswa,
            prodi: '-',
            fakultas: '-',
          })),
      ];

      const rows = await Promise.all(
        baseEntries.map(async (entry) => {
          const hasReg = pendaftaranIds.has(entry.id);
          const [detail, docs, nilai] = hasReg
            ? await Promise.all([
                pendaftaranService.getById(entry.id).catch(() => null),
                dokumenService.listForPendaftaran(entry.id).catch(() => null),
                penilaianService.getNilai(entry.id).catch(() => null),
              ])
            : [null, null, null];
          const docLaporan = docs?.data.find((d) =>
            d.jenis_dokumen.toLowerCase().includes('laporan'),
          );
          const nilaiItems = Array.isArray(nilai?.items) ? nilai.items : [];
          const pembimbingNilai = nilaiItems.filter(
            (n) => n.role_penilai === 'dosen_pembimbing',
          );
          return {
            id: entry.id,
            nim: detail?.mahasiswa.nim || entry.nim,
            nama: detail?.mahasiswa.nama || entry.nama,
            prodi: detail?.mahasiswa.prodi || entry.prodi,
            fakultas: entry.fakultas,
            statusLaporanIndividu: docLaporan
              ? 'Sudah Diunggah'
              : 'Belum Diunggah',
            fileLaporanUrl: docLaporan?.nama_file,
            scores: [
              pembimbingNilai[0]?.nilai ?? 0,
              pembimbingNilai[1]?.nilai ?? 0,
              pembimbingNilai[2]?.nilai ?? 0,
              pembimbingNilai[3]?.nilai ?? 0,
            ],
          } as StudentScoreItem;
        }),
      );
      setStudents(rows);
      setSavedScoresSnapshot(
        JSON.stringify(rows.map((s) => ({ id: s.id, scores: s.scores }))),
      );
    } catch {
      setStudents([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return loadData();
    });
    return () => {
      active = false;
    };
  }, [loadData]);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);

  // Modal Preview Laporan
  const [previewLaporan, setPreviewLaporan] = useState<StudentScoreItem | null>(
    null,
  );

  // Modal Notifikasi Sukses / Perhatian
  const [notification, setNotification] = useState<string | null>(null);

  // Cek apakah ada perubahan nilai yang belum disimpan
  const currentSnapshot = JSON.stringify(
    students.map((s) => ({
      id: s.id,
      scores: s.scores,
    })),
  );
  const hasUnsavedChanges = currentSnapshot !== savedScoresSnapshot;

  // Update nilai aspek pada baris mahasiswa secara langsung (tetap tersimpan saat pindah halaman)
  const handleUpdateScore = (
    studentId: number,
    aspectIndex: number,
    value: string,
  ) => {
    if (value !== '' && !/^\d{1,3}$/.test(value)) return;
    if (value !== '' && Number(value) > maxScore) return;

    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const newScores = [...s.scores];
        newScores[aspectIndex] =
          value === '' ? ('' as unknown as number) : Number(value);
        return { ...s, scores: newScores };
      }),
    );
  };

  // Simpan nilai mahasiswa ke backend
  const handleSaveScores = async () => {
    const hasInvalid = students.some((s) =>
      s.scores.some(
        (sc) =>
          sc === ('' as unknown as number) ||
          !Number.isFinite(sc) ||
          sc < minScore ||
          sc > maxScore,
      ),
    );

    if (hasInvalid) {
      setNotification(
        `Periksa kembali nilai. Masukkan angka antara ${minScore}–${maxScore} pada setiap kolom aspek penilaian.`,
      );
      return;
    }

    try {
      for (const s of students) {
        const formRes = await penilaianService
          .getFormPenilaian(s.id)
          .catch(() => null);
        if (!formRes || formRes.items.length === 0) continue;
        const avg =
          s.scores.reduce((acc, v) => acc + v, 0) / (s.scores.length || 1);
        await penilaianService.submitPenilaian(s.id, {
          items: formRes.items.map((inst, idx) => ({
            id_instrumen: inst.id_instrumen,
            nilai: s.scores[idx] ?? Math.round(avg),
          })),
        });
      }
      await loadData();
      setNotification(
        'Penilaian kelompok bimbingan berhasil disimpan ke server.',
      );
    } catch (err) {
      setNotification(
        err instanceof ApiError
          ? err.message
          : 'Gagal menyimpan penilaian kelompok bimbingan.',
      );
    }
  };

  // Hitung pagination: maksimal 10 mahasiswa per halaman
  const totalPages = Math.max(1, Math.ceil(students.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedStudents = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return students.slice(start, start + pageSize);
  }, [students, safePage, pageSize]);

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full space-y-5">
        {/* 1. JUDUL HALAMAN */}
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Penilaian Kelompok Bimbingan KKN
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Evaluasi penilaian laporan akhir individu mahasiswa kelompok KKN
            bimbingan dosen di Desa Bakas.
          </p>
        </div>

        {/* 2. CARD PERTAMA: PETUNJUK / ASPEK PENILAIAN */}
        <section className="rounded-[10px] border border-[#B8CCFF] bg-white p-4 sm:p-5 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
              <Info size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-[13px] font-bold text-[#172943]">
                Petunjuk Penilaian Laporan Individu Bimbingan
              </h2>

              <p className="mt-1 text-[11px] leading-5 text-[#71819B]">
                Masukkan nilai pada setiap aspek penilaian langsung pada baris
                mahasiswa. Nilai harus berada dalam rentang {minScore}–
                {maxScore} untuk masing-masing aspek.
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {BIMBINGAN_ASPECTS.map((aspect) => (
                  <div
                    key={aspect.name}
                    className="rounded-md border border-[#DCE7F8] bg-[#F8FAFD] p-2.5"
                  >
                    <p className="text-[10px] font-bold text-[#172943]">
                      {aspect.name}:
                    </p>
                    <p className="mt-0.5 text-[10px] leading-4 text-[#71819B]">
                      {aspect.description} — {aspect.weight}%
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex justify-end">
                <span className="rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[9px] font-semibold text-[#3569F6]">
                  Rentang Nilai: {minScore} s.d. {maxScore}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. CARD KEDUA: TABEL PENILAIAN LANGSUNG (10 MAHASISWA PER HALAMAN + PAGINATION + TOMBOL SIMPAN) */}
        {/* STRUKTUR KOLOM: | NO. | NIM | NAMA MAHASISWA | PRODI / FAKULTAS | LAPORAN INDIVIDU | ASPEK 1 | ASPEK 2 | ASPEK 3 | ASPEK 4 | */}
        <section className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          {/* Header Card Tabel */}
          <div className="flex flex-col gap-2 border-b border-[#E8EEF7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h2 className="text-[13px] font-bold text-[#172943]">
                Lembar Penilaian Mahasiswa Bimbingan
              </h2>
              <p className="mt-0.5 text-[11px] text-[#71819B]">
                Kelompok 01 · Desa Bakas, Banjarangkan, Klungkung
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#71819B]">
              <Users size={13} className="text-[#3569F6]" />
              Total: {students.length} Mahasiswa Bimbingan
            </span>
          </div>

          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-12 px-3.5 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    NO.
                  </th>

                  <th className="w-32 px-3.5 py-3 text-[9px] font-bold text-[#52627A]">
                    NIM
                  </th>

                  <th className="w-52 px-3.5 py-3 text-[9px] font-bold text-[#52627A]">
                    NAMA MAHASISWA
                  </th>

                  <th className="w-56 px-3.5 py-3 text-[9px] font-bold text-[#52627A]">
                    PRODI / FAKULTAS
                  </th>

                  <th className="w-44 px-3.5 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    LAPORAN INDIVIDU
                  </th>

                  {BIMBINGAN_ASPECTS.map((aspect) => (
                    <th
                      key={aspect.name}
                      className="w-24 px-2 py-3 text-center text-[9px] font-bold text-[#52627A]"
                    >
                      <span className="block">
                        {aspect.name.toUpperCase()} ({aspect.weight}%)
                      </span>
                      <span className="mt-0.5 block text-[8px] font-normal text-[#71819B]">
                        {aspect.description.toUpperCase()}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {paginatedStudents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5 + BIMBINGAN_ASPECTS.length}
                      className="px-4 py-12 text-center text-[10px] text-[#71819B]"
                    >
                      Belum ada data mahasiswa bimbingan.
                    </td>
                  </tr>
                ) : (
                  paginatedStudents.map((student, index) => {
                    const rowNumber = (safePage - 1) * pageSize + index + 1;

                    return (
                      <tr
                        key={student.id}
                        className="border-b border-[#EDF1F7] last:border-0 hover:bg-[#FCFDFF]"
                      >
                        {/* 1. NO. (BERLANJUT SECARA PROPORSIONAL PER HALAMAN) */}
                        <td className="px-3.5 py-3.5 text-center text-[10px] text-[#465670]">
                          {rowNumber}
                        </td>

                        {/* 2. NIM */}
                        <td className="px-3.5 py-3.5 text-[10px] font-bold text-[#3569F6]">
                          {student.nim}
                        </td>

                        {/* 3. NAMA MAHASISWA (UKURAN FONT KECIL & KONSISTEN) */}
                        <td className="px-3.5 py-3.5">
                          <span className="text-[10px] font-semibold text-[#172943]">
                            {student.nama}
                          </span>
                        </td>

                        {/* 4. PRODI / FAKULTAS */}
                        <td className="px-3.5 py-3.5">
                          <p className="text-[10px] font-semibold text-[#273750]">
                            {student.prodi}
                          </p>
                          <p className="mt-0.5 text-[9px] text-[#8291A8]">
                            {student.fakultas}
                          </p>
                        </td>

                        {/* 5. LAPORAN INDIVIDU (LANGSUNG TAMPILKAN TAUTAN/ICON BERKAS LAPORAN) */}
                        <td className="px-3.5 py-3.5 text-center">
                          {student.statusLaporanIndividu ===
                          'Sudah Diunggah' ? (
                            <button
                              type="button"
                              onClick={() => setPreviewLaporan(student)}
                              className="inline-flex max-w-[150px] items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-[#EEF4FF] px-2.5 py-1 text-[10px] font-semibold text-[#3569F6] transition hover:bg-blue-100"
                              title={`Buka file berkas laporan ${student.nama}`}
                            >
                              <FileText
                                size={12}
                                className="shrink-0 text-[#3569F6]"
                              />
                              <span className="truncate">
                                Laporan_{student.nim}.pdf
                              </span>
                            </button>
                          ) : (
                            <span className="text-[10px] italic text-[#91A0B5]">
                              Belum Diunggah
                            </span>
                          )}
                        </td>

                        {/* 6 s.d 9. ASPEK 1, ASPEK 2, ASPEK 3, ASPEK 4 INPUT NILAI LANGSUNG */}
                        {BIMBINGAN_ASPECTS.map((aspect, aspectIndex) => (
                          <td
                            key={aspect.name}
                            className="px-2 py-3.5 text-center"
                          >
                            <input
                              type="number"
                              min={minScore}
                              max={maxScore}
                              step={1}
                              value={student.scores[aspectIndex] ?? ''}
                              placeholder="0"
                              aria-label={`Nilai ${aspect.name} untuk ${student.nama}`}
                              onChange={(e) =>
                                handleUpdateScore(
                                  student.id,
                                  aspectIndex,
                                  e.target.value,
                                )
                              }
                              className="h-8 w-[58px] rounded-md border border-[#B8CCFF] bg-white px-1.5 text-center text-[11px] font-semibold text-[#273750] outline-none transition focus:border-[#3569F6]"
                            />
                          </td>
                        ))}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* FOOTER TABEL: KETERANGAN, PAGINATION (10 MAHASISWA PER HALAMAN) & TOMBOL SIMPAN PENILAIAN */}
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-[10px] text-[#8291A8]">
              <Info size={12} className="mr-1 inline-block text-[#3569F6]" />
              Menampilkan{' '}
              {students.length > 0 ? (safePage - 1) * pageSize + 1 : 0}–
              {Math.min(safePage * pageSize, students.length)} dari{' '}
              {students.length} mahasiswa bimbingan.
            </p>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((current) => Math.max(1, current - 1))
                  }
                  disabled={safePage === 1}
                  aria-label="Halaman sebelumnya"
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                </button>

                <span className="px-2 text-[10px] font-semibold text-[#52627A]">
                  {safePage} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((current) =>
                      Math.min(totalPages, current + 1),
                    )
                  }
                  disabled={safePage === totalPages}
                  aria-label="Halaman berikutnya"
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:opacity-40"
                >
                  <ChevronRight size={14} />
                </button>
              </div>

              {/* TOMBOL SIMPAN PENILAIAN */}
              <button
                type="button"
                onClick={handleSaveScores}
                className="inline-flex h-9 items-center justify-center rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white shadow-xs transition hover:bg-[#2857E4] gap-1.5"
              >
                <Check size={14} />
                Simpan Penilaian
              </button>
            </div>
          </div>
        </section>

        {/* PERINGATAN PERUBAHAN BELUM DISIMPAN */}
        {hasUnsavedChanges && (
          <p className="text-[11px] font-medium text-amber-600">
            Ada perubahan nilai yang belum disimpan. Klik tombol "Simpan
            Penilaian" untuk menyimpan perubahan.
          </p>
        )}

        {/* MODAL PREVIEW LAPORAN INDIVIDU MAHASISWA */}
        {previewLaporan && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setPreviewLaporan(null);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="max-h-[94vh] w-full max-w-[560px] overflow-y-auto rounded-lg border border-[#DCE5F1] bg-white shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#E8EEF7] bg-white px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <Info size={17} />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold text-[#172943]">
                      Berkas Laporan Akhir Individu
                    </h2>
                    <p className="mt-1 text-[10px] text-[#8291A8]">
                      {previewLaporan.nama} ({previewLaporan.nim})
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewLaporan(null)}
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
                  aria-label="Tutup modal"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="space-y-4 p-4 sm:p-5">
                <div className="rounded-md border border-[#E8EEF7] bg-[#F8FAFD] p-3.5 space-y-1.5 text-[10px] text-[#71819B]">
                  <div className="flex justify-between">
                    <span>Nama Mahasiswa:</span>
                    <span className="font-bold text-[#172943]">
                      {previewLaporan.nama}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>NIM:</span>
                    <span className="font-bold text-[#3569F6]">
                      {previewLaporan.nim}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Program Studi:</span>
                    <span className="font-semibold text-[#172943]">
                      {previewLaporan.prodi}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status Kelengkapan:</span>
                    <span className="font-semibold text-emerald-600">
                      Telah Diunggah (PDF)
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-dashed border-[#B8CCFF] bg-[#F8FAFD] p-6 text-center">
                  <FileText size={32} className="mx-auto text-[#3569F6]" />
                  <p className="mt-2 text-[11px] font-bold text-[#172943]">
                    Laporan_Akhir_KKN_{previewLaporan.nim}.pdf
                  </p>
                  <p className="text-[10px] text-[#71819B]">
                    Dokumen laporan akhir individu mahasiswa bimbingan KKN.
                  </p>
                </div>
              </div>

              <div className="flex justify-between border-t border-[#E8EEF7] bg-white px-4 py-3.5 sm:px-5">
                <button
                  type="button"
                  onClick={() =>
                    alert(`Mengunduh file laporan ${previewLaporan.nama}...`)
                  }
                  className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-3.5 text-[10px] font-semibold text-white shadow-sm transition hover:bg-[#2857E4]"
                >
                  <Download size={13} />
                  Unduh Berkas PDF
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewLaporan(null)}
                  className="h-8 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] hover:bg-slate-50"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL NOTIFIKASI SUKSES / PERHATIAN */}
        {notification && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
            <div
              role="dialog"
              aria-modal="true"
              className="w-full max-w-sm overflow-hidden rounded-xl border border-[#DCE5F1] bg-white p-5 shadow-2xl"
            >
              <div
                className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full ${
                  notification.includes('berhasil')
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-amber-50 text-amber-600'
                }`}
              >
                {notification.includes('berhasil') ? (
                  <CheckCircle2 size={24} />
                ) : (
                  <Info size={24} />
                )}
              </div>

              <div className="mt-3 text-center">
                <h3 className="text-sm font-bold text-[#172943]">
                  {notification.includes('berhasil') ? 'Sukses' : 'Perhatian'}
                </h3>
                <p className="mt-1 text-[11px] leading-5 text-[#52627A]">
                  {notification}
                </p>
              </div>

              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setNotification(null)}
                  className="inline-flex h-8 items-center justify-center rounded-md bg-[#3569F6] px-5 text-[10px] font-semibold text-white shadow-xs transition hover:bg-[#2857E4]"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
