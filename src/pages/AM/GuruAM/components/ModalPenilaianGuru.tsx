import { useState } from 'react';
import { X, AlertCircle, FileText, Check, ArrowLeft, CheckCircle2, Award, ClipboardCheck } from 'lucide-react';
import type { MahasiswaGuruAM } from './guruAMData';

interface ModalPenilaianGuruProps {
  isOpen: boolean;
  onClose: () => void;
  student: MahasiswaGuruAM | null;
  onSaveNilai?: (nim: string, nilaiPamong: number) => void;
}

export default function ModalPenilaianGuru({
  isOpen,
  onClose,
  student,
  onSaveNilai,
}: ModalPenilaianGuruProps) {
  const [step, setStep] = useState<1 | 2>(1);

  // Scores for 5 indicators [15, 35, 20, 15, 15]
  const [scores, setScores] = useState<{ [key: number]: number }>({
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  });
  const [catatan, setCatatan] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [localNilaiPamong, setLocalNilaiPamong] = useState<number>(
    student?.nilaiPamong || 0
  );

  if (!isOpen || !student) return null;

  const maxPoints: { [key: number]: number } = {
    1: 15,
    2: 35,
    3: 20,
    4: 15,
    5: 15,
  };

  const indicatorLabels: { [key: number]: string } = {
    1: 'Kedisiplinan, kehadiran, dan ketaatan terhadap tata tertib sekolah',
    2: 'Kualitas pelaksanaan orientasi, observasi kelas, dan tugas asistensi mengajar',
    3: 'Sikap, etika, sopan santun, dan keteladanan di lingkungan sekolah',
    4: 'Kemampuan komunikasi dan kerja sama dengan guru pamong, staf, dan siswa',
    5: 'Inisiatif, keaktifan, dan tanggung jawab terhadap program kerja di sekolah',
  };

  const handleScoreChange = (index: number, val: string) => {
    const num = Number(val);
    const max = maxPoints[index];
    if (isNaN(num)) return;
    if (num < 0) {
      setScores((prev) => ({ ...prev, [index]: 0 }));
    } else if (num > max) {
      setScores((prev) => ({ ...prev, [index]: max }));
    } else {
      setScores((prev) => ({ ...prev, [index]: num }));
    }
  };

  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);

  const handleSave = () => {
    setLocalNilaiPamong(totalScore);
    if (onSaveNilai) {
      onSaveNilai(student.nim, totalScore);
    }
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      setStep(1);
    }, 1200);
  };

  const currentPamongVal = localNilaiPamong || student.nilaiPamong || 0;
  const currentDosenVal = student.nilaiDosen || 0;
  const nilaiAkhirVal =
    currentPamongVal > 0
      ? ((currentPamongVal * 0.5) + (currentDosenVal * 0.5)).toFixed(1)
      : '0';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        {/* HEADER MODAL */}
        <div className="flex items-center justify-between border-b border-[#DCE7F8] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
              <ClipboardCheck size={17} />
            </div>
          <div>
            <h2 className="text-[15px] font-bold text-[#172943]">
              {step === 1 ? 'Penilaian Mahasiswa AM (Guru Pamong)' : 'Form Penilaian Guru Pamong Sekolah'}
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              {student.nama} ({student.nim}) — Guru Pamong di {student.sekolah}
            </p>
          </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* BODY MODAL */}
        <div className="overflow-y-auto px-5 py-5 space-y-4">
          {/* Card Info Mahasiswa */}
          <div className="rounded-[10px] border border-[#B8CCFF] bg-[#FAFBFF] p-3.5 text-[11px]">
            <h3 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#3569F6]">
              Informasi Mahasiswa Bimbingan
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <span className="block text-[10px] text-[#71819B]">NIM:</span>
                <span className="font-semibold text-[#172943]">{student.nim}</span>
              </div>
              <div>
                <span className="block text-[10px] text-[#71819B]">Nama Mahasiswa:</span>
                <span className="font-semibold text-[#172943]">{student.nama}</span>
              </div>
              <div>
                <span className="block text-[10px] text-[#71819B]">Program Studi:</span>
                <span className="text-[#465670]">{student.prodi}</span>
              </div>
              <div>
                <span className="block text-[10px] text-[#71819B]">Sekolah Mitra:</span>
                <span className="text-[#465670]">{student.sekolah}</span>
              </div>
            </div>
          </div>

          {/* Alert Banner Rentang Penilaian */}
          <div className="flex items-start gap-2.5 rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-800 text-[11px]">
            <AlertCircle size={15} className="shrink-0 text-amber-600 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-bold">Informasi: </span>
              Batas akhir penginputan nilai Guru Pamong Asistensi Mengajar Semester Ganjil 2026/2027 adalah:{' '}
              <strong>22 Desember 2026 Pukul 23:59:59</strong>.
            </div>
          </div>

          {/* STEP 1: SUMMARY & INSTRUMEN */}
          {step === 1 && (
            <div className="space-y-4">
              {/* 3 Summary Score Cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-[10px] border border-[#B8CCFF] bg-[#E7F0FC] p-3.5 text-center shadow-sm">
                  <span className="block text-[10px] font-semibold text-[#3569F6]">
                    Nilai Guru Pamong
                  </span>
                  <span className="mt-1 block text-2xl font-bold text-[#3569F6]">
                    {currentPamongVal}
                  </span>
                  <span className="mt-0.5 block text-[9px] text-[#71819B]">
                    Penilaian Sikap & Kinerja Sekolah (50%)
                  </span>
                </div>

                <div className="rounded-[10px] border border-[#B8CCFF] bg-white p-3.5 text-center shadow-sm">
                  <span className="block text-[10px] font-semibold text-[#71819B]">
                    Nilai Dosen Pembimbing
                  </span>
                  <span className="mt-1 block text-2xl font-bold text-[#172943]">
                    {currentDosenVal}
                  </span>
                  <span className="mt-0.5 block text-[9px] text-[#71819B]">
                    {student.pembimbing} (50%)
                  </span>
                </div>

                <div className="rounded-[10px] border border-green-200 bg-green-50 p-3.5 text-center shadow-sm">
                  <span className="block text-[10px] font-semibold text-green-700">
                    Nilai Akhir
                  </span>
                  <span className="mt-1 block text-2xl font-bold text-green-700">
                    {nilaiAkhirVal}
                  </span>
                  <span className="mt-0.5 block text-[9px] text-green-600">
                    Rata-rata Terbobot (Pamong & Dosen)
                  </span>
                </div>
              </div>

              {/* Tabel Instrumen */}
              <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-sm">
                <div className="border-b border-[#DCE7F8] bg-[#EEF4FF] px-4 py-2.5">
                  <h4 className="text-[11px] font-bold text-[#172943]">
                    Instrumen Penilaian Guru Pamong di Satuan Pendidikan
                  </h4>
                </div>
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#DCE7F8] bg-[#EEF4FF] text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                      <th className="w-12 px-4 py-2 text-center">No</th>
                      <th className="px-4 py-2">Komponen Instrumen</th>
                      <th className="w-24 px-4 py-2 text-center">Bobot</th>
                      <th className="w-32 px-4 py-2 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE7F8] text-[10px] text-[#465670]">
                    <tr className="hover:bg-[#FAFBFF]">
                      <td className="px-4 py-2.5 text-center font-semibold">1</td>
                      <td className="px-4 py-2.5">
                        <div className="font-semibold text-[#172943]">
                          Instrumen Sikap, Kehadiran & Tata Tertib (PLP I)
                        </div>
                        <div className="text-[9px] text-[#71819B]">
                          Kedisiplinan, sopan santun, kehadiran harian, dan etika profesi guru
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-center font-bold text-[#3569F6]">50%</td>
                      <td className="px-4 py-2.5 text-center">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                            currentPamongVal > 0
                              ? 'bg-green-50 text-green-600'
                              : 'bg-amber-50 text-amber-600'
                          }`}
                        >
                          {currentPamongVal > 0 ? 'Sudah Diisi' : 'Belum Diisi'}
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-[#FAFBFF]">
                      <td className="px-4 py-2.5 text-center font-semibold">2</td>
                      <td className="px-4 py-2.5">
                        <div className="font-semibold text-[#172943]">
                          Instrumen Pelaksanaan Tugas & Asistensi Mengajar (PLP I)
                        </div>
                        <div className="text-[9px] text-[#71819B]">
                          Keaktifan membantu proses pembelajaran dan pelaksanaan program sekolah
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-center font-bold text-[#3569F6]">50%</td>
                      <td className="px-4 py-2.5 text-center">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                            currentPamongVal > 0
                              ? 'bg-green-50 text-green-600'
                              : 'bg-amber-50 text-amber-600'
                          }`}
                        >
                          {currentPamongVal > 0 ? 'Sudah Diisi' : 'Belum Diisi'}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* STEP 2: FORM TAMBAH NILAI GURU PAMONG */}
          {step === 2 && (
            <div className="space-y-4">
              {/* Berkas Prasyarat */}
              <div className="rounded-[10px] border border-[#B8CCFF] bg-[#FAFBFF] p-3 text-[11px]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FileText size={16} className="text-[#3569F6]" />
                    <div>
                      <div className="font-bold text-[#172943]">
                        Berkas Prasyarat: Kehadiran dan Jurnal Mahasiswa di Sekolah
                      </div>
                      <div className="text-[10px] text-[#71819B]">
                        Rekapitulasi kehadiran dan keaktifan mahasiswa di satuan pendidikan
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex rounded-full bg-green-50 px-2.5 py-0.5 text-[9px] font-semibold text-green-600">
                    Terverifikasi
                  </span>
                </div>
              </div>

              {/* Info Penilai */}
              <div className="flex items-center justify-between rounded-md bg-[#E7F0FC] px-3.5 py-2 text-[11px] text-[#3569F6]">
                <span>
                  Penilai: <strong className="font-bold">{student.guruPamong} (Guru Pamong)</strong>
                </span>
                <span>
                  Skor Maksimal Total: <strong className="font-bold">100 Poin</strong>
                </span>
              </div>

              {/* Tabel 5 Indikator */}
              <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#DCE7F8] bg-[#EEF4FF] text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                      <th className="w-12 px-3 py-2 text-center">No</th>
                      <th className="px-3 py-2">Indikator Penilaian Guru Pamong</th>
                      <th className="w-24 px-3 py-2 text-center">Skor Maks</th>
                      <th className="w-24 px-3 py-2 text-center">Nilai Input</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE7F8] text-[10px] text-[#465670]">
                    {[1, 2, 3, 4, 5].map((idx) => (
                      <tr key={idx} className="hover:bg-[#FAFBFF]">
                        <td className="px-3 py-2 text-center font-bold text-[#71819B]">
                          {idx}
                        </td>
                        <td className="px-3 py-2 font-medium text-[#172943]">
                          {indicatorLabels[idx]}
                        </td>
                        <td className="px-3 py-2 text-center font-semibold text-[#3569F6]">
                          {maxPoints[idx]}
                        </td>
                        <td className="px-3 py-2 text-center">
                          <input
                            type="number"
                            min={0}
                            max={maxPoints[idx]}
                            value={scores[idx] === 0 ? '' : scores[idx]}
                            placeholder="0"
                            onChange={(e) => handleScoreChange(idx, e.target.value)}
                            className="h-8 w-16 rounded-md border border-[#B8CCFF] px-2 text-center text-[11px] font-semibold text-[#172943] outline-none focus:border-[#3569F6] focus:ring-1 focus:ring-blue-100"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t border-[#DCE7F8] bg-[#EEF4FF] text-[10px] font-bold text-[#172943]">
                    <tr>
                      <td colSpan={2} className="px-3 py-2 text-right">
                        Total Skor Penilaian Guru Pamong:
                      </td>
                      <td className="px-3 py-2 text-center text-[#3569F6]">100</td>
                      <td className="px-3 py-2 text-center">
                        <span className="inline-block rounded-md bg-[#3569F6] px-2.5 py-0.5 text-[11px] font-bold text-white">
                          {totalScore}
                        </span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Catatan Field */}
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#34445E]">
                  Catatan / Evaluasi Guru Pamong untuk Mahasiswa (Opsional):
                </label>
                <textarea
                  rows={2}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Tuliskan catatan pembimbingan, masukan kedisiplinan, atau evaluasi kinerja..."
                  className="w-full rounded-md border border-[#B8CCFF] p-2.5 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] focus:border-[#3569F6] focus:ring-1 focus:ring-blue-100"
                />
              </div>

              {/* Success Notification */}
              {savedSuccess && (
                <div className="flex items-center gap-2 rounded-md bg-green-50 p-2.5 text-[11px] font-semibold text-green-700 border border-green-200">
                  <CheckCircle2 size={15} className="text-green-600" />
                  Nilai Guru Pamong berhasil disimpan! Mengalihkan ke ringkasan...
                </div>
              )}
            </div>
          )}
        </div>

        {/* FOOTER MODAL */}
        <div className="flex justify-end gap-2 border-t border-[#DCE7F8] px-5 py-4">
          {step === 1 ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-md border border-[#B8CCFF] px-4 text-[11px] font-semibold text-[#52627A] transition hover:bg-[#EEF4FF]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex h-9 items-center gap-2 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]"
              >
                <Award size={14} />
                {currentPamongVal > 0 ? 'Ubah Nilai Pamong' : 'Input Nilai Pamong'}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex h-9 items-center gap-1.5 rounded-md border border-[#B8CCFF] px-4 text-[11px] font-semibold text-[#52627A] transition hover:bg-[#EEF4FF]"
              >
                <ArrowLeft size={13} />
                Kembali
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="flex h-9 items-center rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4] justify-center gap-1.5"
              >
                <Check size={14} />
                Simpan Nilai Pamong
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
