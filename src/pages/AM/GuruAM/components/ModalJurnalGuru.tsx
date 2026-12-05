import { useState } from 'react';
import { X, CheckCircle, MessageSquare, Clock, Info } from 'lucide-react';
import type { MahasiswaGuruAM } from './guruAMData';

interface ModalJurnalGuruProps {
  isOpen: boolean;
  onClose: () => void;
  student: MahasiswaGuruAM | null;
  activityTitle: string;
}

interface JurnalEntry {
  id: number;
  tanggal: string;
  waktu: string;
  kegiatan: string;
  status: 'Disetujui' | 'Perlu Revisi' | 'Menunggu Verifikasi';
  catatanPamong?: string;
}

export default function ModalJurnalGuru({
  isOpen,
  onClose,
  student,
  activityTitle,
}: ModalJurnalGuruProps) {
  const [jurnalList, setJurnalList] = useState<JurnalEntry[]>([
    {
      id: 1,
      tanggal: '18 Oktober 2026',
      waktu: '07:30 - 12:00',
      kegiatan:
        'Observasi kultur sekolah, pengenalan lingkungan kelas rendah dan sarana pembelajaran di sekolah sasaran bersama Guru Pamong.',
      status: 'Disetujui',
      catatanPamong: 'Sangat baik, mahasiswa aktif berkoordinasi dan ramah terhadap siswa.',
    },
    {
      id: 2,
      tanggal: '22 Oktober 2026',
      waktu: '08:00 - 13:30',
      kegiatan:
        'Pendampingan guru kelas pada mata pelajaran Bahasa Indonesia dan observasi interaksi belajar siswa di kelas 3.',
      status: 'Menunggu Verifikasi',
      catatanPamong: '',
    },
    {
      id: 3,
      tanggal: '29 Oktober 2026',
      waktu: '08:00 - 12:30',
      kegiatan:
        'Membantu penataan pojok baca kelas serta mengidentifikasi siswa yang membutuhkan bimbingan membaca intensif.',
      status: 'Menunggu Verifikasi',
      catatanPamong: '',
    },
  ]);

  const [activeFeedbackId, setActiveFeedbackId] = useState<number | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  if (!isOpen || !student) return null;

  const handleVerify = (id: number) => {
    setJurnalList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'Disetujui' } : item
      )
    );
  };

  const handleSaveFeedback = (id: number) => {
    setJurnalList((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, catatanPamong: feedbackText, status: 'Perlu Revisi' }
          : item
      )
    );
    setActiveFeedbackId(null);
    setFeedbackText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        {/* HEADER MODAL */}
        <div className="flex items-center justify-between border-b border-[#DCE7F8] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
              <Info size={17} />
            </div>
          <div>
            <h2 className="text-[15px] font-bold text-[#172943]">
              Jurnal Harian Mahasiswa (Guru Pamong)
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              {student.nama} ({student.nim}) — {activityTitle}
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
          <div className="rounded-[10px] border border-[#B8CCFF] bg-[#FAFBFF] p-3 text-[11px]">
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
                <span className="block text-[10px] text-[#71819B]">Sekolah Sasaran:</span>
                <span className="text-[#465670]">{student.sekolah}</span>
              </div>
            </div>
          </div>

          {/* Jurnal Entries List */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold text-[#172943]">
              Catatan Jurnal Kegiatan di Sekolah
            </h3>
            {jurnalList.map((entry, idx) => (
              <div
                key={entry.id}
                className="rounded-[10px] border border-[#B8CCFF] bg-white p-3.5 shadow-sm space-y-2.5 text-[11px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE7F8] pb-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#3569F6] text-[10px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-[#172943]">
                      {entry.tanggal}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-[#71819B]">
                      <Clock size={12} />
                      {entry.waktu}
                    </span>
                  </div>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[9px] font-semibold ${
                      entry.status === 'Disetujui'
                        ? 'bg-green-50 text-green-600'
                        : entry.status === 'Perlu Revisi'
                          ? 'bg-amber-50 text-amber-600'
                          : 'bg-blue-50 text-[#3569F6]'
                    }`}
                  >
                    {entry.status}
                  </span>
                </div>

                <p className="leading-relaxed text-[#34445E]">
                  {entry.kegiatan}
                </p>

                {entry.catatanPamong && (
                  <div className="rounded-md bg-amber-50 p-2.5 text-[10px] text-amber-800 border border-amber-200">
                    <strong>Catatan Guru Pamong:</strong> {entry.catatanPamong}
                  </div>
                )}

                {activeFeedbackId === entry.id ? (
                  <div className="space-y-2 pt-2 border-t border-[#DCE7F8]">
                    <textarea
                      rows={2}
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Tuliskan masukan pembimbingan atau arahan perbaikan jurnal..."
                      className="w-full rounded-md border border-[#B8CCFF] p-2 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] focus:border-[#3569F6] focus:ring-1 focus:ring-blue-100"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveFeedbackId(null)}
                        className="h-7 rounded-md border border-[#B8CCFF] px-3 text-[10px] font-semibold text-[#52627A] hover:bg-[#EEF4FF]"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveFeedback(entry.id)}
                        className="h-7 rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white hover:bg-[#2857E4]"
                      >
                        Simpan Masukan
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveFeedbackId(entry.id);
                        setFeedbackText(entry.catatanPamong || '');
                      }}
                      className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3 text-[10px] font-semibold text-[#3569F6] transition hover:bg-blue-100"
                    >
                      <MessageSquare size={13} />
                      Beri Masukan
                    </button>
                    {entry.status !== 'Disetujui' && (
                      <button
                        type="button"
                        onClick={() => handleVerify(entry.id)}
                        className="inline-flex h-7 items-center gap-1.5 rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
                      >
                        <CheckCircle size={13} />
                        Verifikasi
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* FOOTER MODAL */}
        <div className="flex justify-end gap-2 border-t border-[#DCE7F8] px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-md border border-[#B8CCFF] px-4 text-[11px] font-semibold text-[#52627A] transition hover:bg-[#EEF4FF]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
