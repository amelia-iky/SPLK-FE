import { useState } from 'react';
import { X, CheckCircle2, RotateCcw, Info } from 'lucide-react';
import type { MahasiswaGuruAM } from './guruAMData';

interface ModalProkerGuruProps {
  isOpen: boolean;
  onClose: () => void;
  student: MahasiswaGuruAM | null;
  activityTitle: string;
}

interface ProkerItem {
  id: number;
  namaProgram: string;
  sasaran: string;
  waktu: string;
  status: 'Disetujui' | 'Perlu Revisi' | 'Menunggu Verifikasi';
}

export default function ModalProkerGuru({
  isOpen,
  onClose,
  student,
  activityTitle,
}: ModalProkerGuruProps) {
  const [prokerList, setProkerList] = useState<ProkerItem[]>([
    {
      id: 1,
      namaProgram: 'Program Pengenalan Budaya Baca dan Pojok Literasi Sekolah',
      sasaran: 'Siswa Kelas 3 & 4 SD',
      waktu: 'Minggu ke-2 s/d ke-4',
      status: 'Disetujui',
    },
    {
      id: 2,
      namaProgram: 'Pendampingan Pembelajaran Numerasi Berbasis Permainan Interaktif',
      sasaran: 'Siswa Kelas 1 & 2 SD',
      waktu: 'Minggu ke-5 s/d ke-8',
      status: 'Menunggu Verifikasi',
    },
    {
      id: 3,
      namaProgram: 'Pembuatan Media Pembelajaran Konkret Berbasis Bahan Daur Ulang',
      sasaran: 'Guru Kelas & Siswa',
      waktu: 'Minggu ke-7 s/d ke-9',
      status: 'Menunggu Verifikasi',
    },
  ]);

  if (!isOpen || !student) return null;

  const handleApprove = (id: number) => {
    setProkerList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'Disetujui' } : item
      )
    );
  };

  const handleRequestRevision = (id: number) => {
    setProkerList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'Perlu Revisi' } : item
      )
    );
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
              Program Kerja (Proker) di Sekolah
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

          {/* Proker Table Card */}
          <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-sm">
            <div className="border-b border-[#DCE7F8] bg-[#EEF4FF] px-4 py-2.5">
              <h4 className="text-[11px] font-bold text-[#172943]">
                Daftar Program Kerja Mahasiswa di Satuan Pendidikan
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#DCE7F8] bg-[#EEF4FF] text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                    <th className="w-12 px-3 py-2 text-center">No</th>
                    <th className="px-3 py-2">Nama Program Kerja</th>
                    <th className="px-3 py-2">Sasaran Kegiatan</th>
                    <th className="w-36 px-3 py-2">Waktu Pelaksanaan</th>
                    <th className="w-32 px-3 py-2 text-center">Status</th>
                    <th className="w-36 px-3 py-2 text-center">Aksi Pamong</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE7F8] text-[10px] text-[#465670]">
                  {prokerList.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-[#FAFBFF]">
                      <td className="px-3 py-2.5 text-center font-bold text-[#71819B]">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-[#172943]">
                        {item.namaProgram}
                      </td>
                      <td className="px-3 py-2.5 text-[#71819B]">{item.sasaran}</td>
                      <td className="px-3 py-2.5 text-[#71819B]">{item.waktu}</td>
                      <td className="px-3 py-2.5 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[9px] font-semibold ${
                            item.status === 'Disetujui'
                              ? 'bg-green-50 text-green-600'
                              : item.status === 'Perlu Revisi'
                                ? 'bg-amber-50 text-amber-600'
                                : 'bg-blue-50 text-[#3569F6]'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {item.status !== 'Disetujui' && (
                            <button
                              type="button"
                              onClick={() => handleApprove(item.id)}
                              className="inline-flex h-7 items-center gap-1 rounded-md bg-[#3569F6] px-2.5 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
                            >
                              <CheckCircle2 size={12} />
                              Setujui
                            </button>
                          )}
                          {item.status !== 'Perlu Revisi' && (
                            <button
                              type="button"
                              onClick={() => handleRequestRevision(item.id)}
                              className="inline-flex h-7 items-center gap-1 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-2.5 text-[10px] font-semibold text-[#3569F6] transition hover:bg-blue-100"
                            >
                              <RotateCcw size={12} />
                              Revisi
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
