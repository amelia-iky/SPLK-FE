import { useState } from 'react';
import {
  Info,
  Users,
  Landmark,
  Save,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

type AssessmentType = 'peer' | 'village';

interface Student {
  id: number;
  nim: string;
  name: string;
  prodi: string;
  faculty: string;
  scores: number[];
}

interface AssessmentAspect {
  name: string;
  description: string;
  weight: number;
}

const peerAspects: AssessmentAspect[] = [
  { name: 'Aspek 1', description: 'Kerja Sama Tim', weight: 20 },
  { name: 'Aspek 2', description: 'Tanggung Jawab', weight: 20 },
  { name: 'Aspek 3', description: 'Inisiatif & Kreativitas', weight: 20 },
  { name: 'Aspek 4', description: 'Komunikasi', weight: 20 },
  { name: 'Aspek 5', description: 'Etika', weight: 20 },
];

const villageAspects: AssessmentAspect[] = [
  { name: 'Aspek 1', description: 'Kedisiplinan', weight: 25 },
  { name: 'Aspek 2', description: 'Kepatuhan tinggal di desa', weight: 25 },
  { name: 'Aspek 3', description: 'Sopan santun', weight: 25 },
  {
    name: 'Aspek 4',
    description: 'Partisipasi dalam kegiatan',
    weight: 25,
  },
];

const initialStudents: Student[] = [
  {
    id: 1,
    nim: '2215101645',
    name: 'Amelia Rizky Yuniar',
    prodi: 'Sistem Informasi',
    faculty: 'Fakultas Teknik dan Kejuruan',
    scores: [0, 0, 0, 0, 0],
  },
  {
    id: 2,
    nim: '2215101012',
    name: 'I Made Aditya Pratama',
    prodi: 'Sistem Informasi',
    faculty: 'Fakultas Teknik dan Kejuruan',
    scores: [0, 0, 0, 0, 0],
  },
  {
    id: 3,
    nim: '2215101034',
    name: 'Ni Putu Ayu Lestari',
    prodi: 'Pendidikan Teknik Informatika',
    faculty: 'Fakultas Teknik dan Kejuruan',
    scores: [0, 0, 0, 0, 0],
  },
  {
    id: 4,
    nim: '2211831621',
    name: 'Komang Bagus Wiradharma',
    prodi: 'Pendidikan Guru Sekolah Dasar',
    faculty: 'Fakultas Ilmu Pendidikan',
    scores: [0, 0, 0, 0, 0],
  },
  ...Array.from(
    { length: 6 },
    (_, index): Student => ({
      id: index + 5,
      nim: `22141010${String(index + 5).padStart(2, '0')}`,
      name: 'Mahasiswa Dummy',
      prodi: 'Ilmu Hukum (S1)',
      faculty: 'Fakultas Hukum dan Ilmu Sosial',
      scores: [0, 0, 0, 0, 0],
    }),
  ),
];

export default function PenilaianKKN() {
  const [assessmentType, setAssessmentType] = useState<AssessmentType>('peer');

  const [students, setStudents] = useState<Student[]>(initialStudents);

  const [savedStudents, setSavedStudents] =
    useState<Student[]>(initialStudents);

  const [notification, setNotification] = useState('');

  const [page, setPage] = useState(1);

  const aspects = assessmentType === 'peer' ? peerAspects : villageAspects;

  const maxScore = 100;
  const minScore = 20;
  const pageSize = 10;

  const pageCount = Math.max(1, Math.ceil(students.length / pageSize));

  const visibleStudents = students.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  const updateScore = (
    studentId: number,
    aspectIndex: number,
    value: string,
  ) => {
    if (value !== '' && !/^\d{1,3}$/.test(value)) return;

    if (value !== '') {
      const numericValue = Number(value);

      if (numericValue > maxScore) return;
    }

    setStudents((previous) =>
      previous.map((student) => {
        if (student.id !== studentId) return student;

        const scores = [...student.scores];

        scores[aspectIndex] =
          value === '' ? ('' as unknown as number) : Number(value);

        return { ...student, scores };
      }),
    );
  };

  const handleSave = () => {
    const hasInvalidScore = students.some((student) =>
      student.scores
        .slice(0, aspects.length)
        .some(
          (score) =>
            score === ('' as unknown as number) ||
            !Number.isFinite(score) ||
            score < minScore ||
            score > maxScore,
        ),
    );

    if (hasInvalidScore) {
      setNotification(
        'Periksa kembali nilai. Masukkan angka 20–100 pada setiap kolom.',
      );
      return;
    }

    setSavedStudents(
      students.map((student) => ({
        ...student,
        scores: [0, 0, 0, 0, 0],
      })),
    );

    setNotification('Penilaian berhasil disimpan.');
  };

  const switchAssessment = (type: AssessmentType) => {
    setAssessmentType(type);
    setNotification('');
  };

  const hasUnsavedChanges =
    JSON.stringify(students) !== JSON.stringify(savedStudents);

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1200px] space-y-5">
        {/* JUDUL HALAMAN */}
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Penilaian KKN
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola dan berikan penilaian selama pelaksanaan program KKN.
          </p>
        </div>

        {/* TAB SWITCHER */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => switchAssessment('peer')}
            className={`inline-flex h-9 items-center gap-2 rounded-md px-3.5 text-[10px] font-semibold transition ${
              assessmentType === 'peer'
                ? 'bg-[#3569F6] text-white shadow-sm'
                : 'border border-[#B8CCFF] bg-white text-[#52627A] hover:bg-[#EEF4FF]'
            }`}
          >
            <Users size={14} />
            Penilaian Teman Sejawat
          </button>

          <button
            type="button"
            onClick={() => switchAssessment('village')}
            className={`inline-flex h-9 items-center gap-2 rounded-md px-3.5 text-[10px] font-semibold transition ${
              assessmentType === 'village'
                ? 'bg-[#3569F6] text-white shadow-sm'
                : 'border border-[#B8CCFF] bg-white text-[#52627A] hover:bg-[#EEF4FF]'
            }`}
          >
            <Landmark size={14} />
            Penilaian Kepala Desa
          </button>
        </div>

        {/* PETUNJUK PENILAIAN */}
        <section className="rounded-[10px] border border-[#B8CCFF] bg-white p-4 sm:p-5 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
              <Info size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-[13px] font-bold text-[#172943]">
                Petunjuk Penilaian{' '}
                {assessmentType === 'peer' ? 'Teman Sejawat' : 'Kepala Desa'}
              </h2>

              <p className="mt-1 text-[11px] leading-5 text-[#71819B]">
                Masukkan nilai pada setiap aspek penilaian. Nilai harus berada
                dalam rentang {minScore}–{maxScore} untuk masing-masing
                mahasiswa.
              </p>

              <div
                className={`mt-3 grid gap-2.5 ${
                  aspects.length === 5
                    ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                    : 'grid-cols-2 lg:grid-cols-4'
                }`}
              >
                {aspects.map((aspect) => (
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
                  Skor: {minScore} s.d. {maxScore}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* CARD TABEL PENILAIAN */}
        <section className="overflow-visible rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex flex-col gap-2 border-b border-[#E8EEF7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h2 className="text-[13px] font-bold text-[#172943]">
                {assessmentType === 'peer'
                  ? 'Penilaian Teman Sejawat'
                  : 'Penilaian Kepala Desa'}
              </h2>

              <p className="mt-0.5 text-[11px] text-[#71819B]">
                Berikan penilaian sesuai aspek yang telah ditentukan.
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#71819B]">
              <Users size={13} className="text-[#3569F6]" />
              Total: {students.length} Mahasiswa KKN
            </span>
          </div>

          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-[1050px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-12 px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    NO.
                  </th>

                  <th className="w-28 px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    NIM
                  </th>

                  <th className="w-48 px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    NAMA ANGGOTA KELOMPOK
                  </th>

                  <th className="w-48 px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    PRODI / FAKULTAS
                  </th>

                  {aspects.map((aspect) => (
                    <th
                      key={aspect.name}
                      className="w-24 px-2 py-3 text-center text-[9px] font-bold text-[#52627A]"
                    >
                      <span className="block">{aspect.name.toUpperCase()}</span>
                      <span className="mt-0.5 block text-[8px] font-normal text-[#71819B]">
                        NILAI
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {visibleStudents.map((student, index) => (
                  <tr
                    key={student.id}
                    className="border-b border-[#EDF1F7] last:border-0 hover:bg-[#FCFDFF]"
                  >
                    <td className="px-3 py-3.5 text-center text-[10px] text-[#465670]">
                      {(page - 1) * pageSize + index + 1}
                    </td>

                    <td className="px-3 py-3.5 text-[10px] text-[#465670]">
                      {student.nim}
                    </td>

                    <td className="px-3 py-3.5">
                      <p className="text-[11px] font-semibold text-[#172943]">
                        {student.name}
                      </p>
                    </td>

                    <td className="px-3 py-3.5">
                      <p className="text-[10px] font-semibold text-[#273750]">
                        {student.prodi}
                      </p>

                      <p className="mt-0.5 text-[9px] text-[#8291A8]">
                        {student.faculty}
                      </p>
                    </td>

                    {aspects.map((aspect, aspectIndex) => (
                      <td key={aspect.name} className="px-2 py-3 text-center">
                        <input
                          type="number"
                          min={minScore}
                          max={maxScore}
                          step={1}
                          value={student.scores[aspectIndex] ?? 0}
                          aria-label={`Nilai ${aspect.name} ${student.name}`}
                          onChange={(event) =>
                            updateScore(
                              student.id,
                              aspectIndex,
                              event.target.value,
                            )
                          }
                          className="h-8 w-[58px] rounded-md border border-[#B8CCFF] bg-white px-1.5 text-center text-[11px] font-semibold text-[#273750] outline-none transition focus:border-[#3569F6]"
                        />
                      </td>
                    ))}
                  </tr>
                ))}

                {visibleStudents.length === 0 && (
                  <tr>
                    <td
                      colSpan={4 + aspects.length}
                      className="px-4 py-12 text-center text-[11px] text-[#71819B]"
                    >
                      Belum ada data mahasiswa.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-[10px] text-[#8291A8]">
              <Info size={12} className="mr-1 inline-block text-[#3569F6]" />
              Nilai dapat diperbarui selama periode penilaian KKN berlangsung.
            </p>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page === 1}
                  aria-label="Halaman sebelumnya"
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                </button>

                <span className="px-2 text-[10px] font-semibold text-[#52627A]">
                  {page} / {pageCount}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) => Math.min(pageCount, current + 1))
                  }
                  disabled={page === pageCount}
                  aria-label="Halaman berikutnya"
                  className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
                >
                  <ChevronRight size={14} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleSave}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
              >
                <Save size={13} />
                Simpan Penilaian
              </button>
            </div>
          </div>
        </section>

        {hasUnsavedChanges && (
          <p className="text-[11px] font-medium text-amber-600">
            Ada perubahan nilai yang belum disimpan.
          </p>
        )}
      </div>

      {notification && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="notification-title"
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

            <h2
              id="notification-title"
              className="mt-3 text-center text-[14px] font-bold text-[#172943]"
            >
              {notification.includes('berhasil')
                ? 'Berhasil!'
                : 'Periksa Nilai'}
            </h2>

            <p className="mt-2 text-center text-[11px] leading-5 text-[#71819B]">
              {notification}
            </p>

            <button
              type="button"
              onClick={() => setNotification('')}
              className="mt-5 h-9 w-full rounded-md bg-[#3569F6] text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
