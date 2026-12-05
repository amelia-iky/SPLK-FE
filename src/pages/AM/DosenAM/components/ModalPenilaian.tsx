import { useState } from 'react';
import { X, AlertCircle, FileText, Check, ArrowLeft, CheckCircle2, Award, ClipboardCheck } from 'lucide-react';
import type { MahasiswaAM } from './dosenAMData';

interface ModalPenilaianProps {
  isOpen: boolean;
  onClose: () => void;
  student: MahasiswaAM | null;
  onSaveNilai?: (nim: string, nilaiDosen: number) => void;
}

export default function ModalPenilaian({
  isOpen,
  onClose,
  student,
  onSaveNilai,
}: ModalPenilaianProps) {
  const [step, setStep] = useState<1 | 2>(1);

  // Scores for 5 indicators [10, 40, 20, 15, 15]
  const [scores, setScores] = useState<{ [key: number]: number }>({
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  });
  const [catatan, setCatatan] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [localNilaiDosen, setLocalNilaiDosen] = useState<number>(
    student?.nilaiDosen || 0
  );

  if (!isOpen || !student) return null;

  const maxPoints: { [key: number]: number } = {
    1: 10,
    2: 40,
    3: 20,
    4: 15,
    5: 15,
  };

  const indicatorLabels: { [key: number]: string } = {
    1: 'Ketepatan waktu dalam pelaksanaan kegiatan observasi dan orientasi',
    2: 'Kualitas penyusunan laporan hasil orientasi dan observasi',
    3: 'Kemampuan komunikasi dan kerja sama dengan pihak sekolah',
    4: 'Ketaatan terhadap tata tertib dan etika di satuan pendidikan',
    5: 'Inisiatif, keaktifan, dan tanggung jawab selama kegiatan',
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
    setLocalNilaiDosen(totalScore);
    if (onSaveNilai) {
      onSaveNilai(student.nim, totalScore);
    }
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      setStep(1);
    }, 1200);
  };

  const nilaiPamongVal = student.nilaiPamong || 0;
  const currentDosenVal = localNilaiDosen || student.nilaiDosen || 0;
  const nilaiAkhirVal =
    currentDosenVal > 0
      ? ((nilaiPamongVal * 0.5) + (currentDosenVal * 0.5)).toFixed(1)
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
              {step === 1 ? 'Penilaian Mahasiswa AM' : 'Form Penilaian - Orientasi & Observasi'}
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              {student.nama} ({student.nim}) — Dosen Pembimbing AM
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
              Informasi Mahasiswa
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
              <span className="font-bold">Perhatian: </span>
              Rentang penilaian Asistensi Mengajar Semester Ganjil 2026/2027 ditutup pada:{' '}
              <strong>22 Desember 2026 Pukul 23:59:59</strong>.
            </div>
          </div>

          {/* STEP 1: SUMMARY & INSTRUMEN */}
          {step === 1 && (
            <div className="space-y-4">
              {/* 3 Summary Score Cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-[10px] border border-[#B8CCFF] bg-white p-3.5 text-center shadow-sm">
                  <span className="block text-[10px] font-semibold text-[#71819B]">
                    Nilai Guru Pamong
                  </span>
                  <span className="mt-1 block text-2xl font-bold text-[#172943]">
                    {nilaiPamongVal}
                  </span>
                  <span className="mt-0.5 block text-[9px] text-[#71819B]">
                    {student.guruPamong || 'Guru Pamong Sekolah'}
                  </span>
                </div>

                <div className="rounded-[10px] border border-[#B8CCFF] bg-[#E7F0FC] p-3.5 text-center shadow-sm">
                  <span className="block text-[10px] font-semibold text-[#3569F6]">
                    Nilai Dosen Pembimbing
                  </span>
                  <span className="mt-1 block text-2xl font-bold text-[#3569F6]">
                    {currentDosenVal}
                  </span>
                  <span className="mt-0.5 block text-[9px] text-[#71819B]">
                    Skor Dosen Pembimbing AM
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
                    Instrumen Penilaian Aktivitas Orientasi dan Observasi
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
                          Instrumen 1 Sikap (PLP I)
                        </div>
                        <div className="text-[9px] text-[#71819B]">
                          Penilaian sikap, tata tertib, etika, dan integritas di satuan pendidikan
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-center font-bold text-[#3569F6]">40%</td>
                      <td className="px-4 py-2.5 text-center">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                            currentDosenVal > 0
                              ? 'bg-green-50 text-green-600'
                              : 'bg-amber-50 text-amber-600'
                          }`}
                        >
                          {currentDosenVal > 0 ? 'Sudah Diisi' : 'Belum Diisi'}
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-[#FAFBFF]">
                      <td className="px-4 py-2.5 text-center font-semibold">2</td>
                      <td className="px-4 py-2.5">
                        <div className="font-semibold text-[#172943]">
                          Instrumen 2 Laporan (PLP I)
                        </div>
                        <div className="text-[9px] text-[#71819B]">
                          Penilaian kualitas isi laporan, hasil observasi, dan ketepatan format
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-center font-bold text-[#3569F6]">60%</td>
                      <td className="px-4 py-2.5 text-center">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                            currentDosenVal > 0
                              ? 'bg-green-50 text-green-600'
                              : 'bg-amber-50 text-amber-600'
                          }`}
                        >
                          {currentDosenVal > 0 ? 'Sudah Diisi' : 'Belum Diisi'}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* STEP 2: FORM TAMBAH NILAI DOSEN */}
          {step === 2 && (
            <div className="space-y-4">
              {/* Berkas Prasyarat */}
              <div className="rounded-[10px] border border-[#B8CCFF] bg-[#FAFBFF] p-3 text-[11px]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FileText size={16} className="text-[#3569F6]" />
                    <div>
                      <div className="font-bold text-[#172943]">
                        Berkas Prasyarat: Laporan Aktivitas Orientasi dan Observasi
                      </div>
                      <div className="text-[10px] text-[#71819B]">
                        Dokumen laporan hasil orientasi dan observasi mahasiswa
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-0.5 text-[9px] font-semibold text-rose-600">
                    Belum diunggah
                  </span>
                </div>
              </div>

              {/* Info Penilai */}
              <div className="flex items-center justify-between rounded-md bg-[#E7F0FC] px-3.5 py-2 text-[11px] text-[#3569F6]">
                <span>
                  Penilai: <strong className="font-bold">dummy151 (Dosen Pembimbing AM)</strong>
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
                      <th className="px-3 py-2">Indikator Penilaian</th>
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
                        Total Skor Penilaian Dosen Pembimbing:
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
                  Catatan / Evaluasi untuk Mahasiswa (Opsional):
                </label>
                <textarea
                  rows={2}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Tuliskan catatan pembimbingan atau evaluasi kinerja mahasiswa..."
                  className="w-full rounded-md border border-[#B8CCFF] p-2.5 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] focus:border-[#3569F6] focus:ring-1 focus:ring-blue-100"
                />
              </div>

              {/* Success Notification */}
              {savedSuccess && (
                <div className="flex items-center gap-2 rounded-md bg-green-50 p-2.5 text-[11px] font-semibold text-green-700 border border-green-200">
                  <CheckCircle2 size={15} className="text-green-600" />
                  Nilai Dosen Pembimbing berhasil disimpan! Mengalihkan ke ringkasan...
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
                {currentDosenVal > 0 ? 'Ubah Nilai Dosen' : 'Tambah Nilai'}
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
                Simpan Nilai
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
