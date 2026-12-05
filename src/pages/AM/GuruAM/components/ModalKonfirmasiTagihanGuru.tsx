import { useState } from 'react';
import { X, CheckCircle, Clock, Check, CircleHelp } from 'lucide-react';
import type { MahasiswaGuruAM } from './guruAMData';

interface ModalKonfirmasiTagihanGuruProps {
  isOpen: boolean;
  onClose: () => void;
  student: MahasiswaGuruAM | null;
  activityTitle: string;
  onUpdateStatus?: (nim: string, status: 'Lengkap' | 'Belum Lengkap') => void;
}

interface TagihanItem {
  id: number;
  namaTagihan: string;
  deskripsi: string;
  wajib: boolean;
  statusTerpenuhi: boolean;
  tglUnggah?: string;
}

export default function ModalKonfirmasiTagihanGuru({
  isOpen,
  onClose,
  student,
  activityTitle,
  onUpdateStatus,
}: ModalKonfirmasiTagihanGuruProps) {
  const [items, setItems] = useState<TagihanItem[]>([
    {
      id: 1,
      namaTagihan: 'Laporan Aktivitas Orientasi dan Observasi di Sekolah',
      deskripsi: 'Dokumen komprehensif hasil observasi kultur dan lingkungan satuan pendidikan',
      wajib: true,
      statusTerpenuhi: true,
      tglUnggah: '24 Oktober 2026',
    },
    {
      id: 2,
      namaTagihan: 'Jurnal Harian Mingguan (Disetujui Pamong)',
      deskripsi: 'Seluruh entri catatan kegiatan mingguan telah disetujui Guru Pamong',
      wajib: true,
      statusTerpenuhi: true,
      tglUnggah: '25 Oktober 2026',
    },
    {
      id: 3,
      namaTagihan: 'Surat Pernyataan Kehadiran dan Tata Tertib Sekolah',
      deskripsi: 'Presensi bertanda tangan kepala sekolah dan Guru Pamong',
      wajib: true,
      statusTerpenuhi: true,
      tglUnggah: '26 Oktober 2026',
    },
    {
      id: 4,
      namaTagihan: 'Dokumentasi Foto Kegiatan Asistensi di Kelas',
      deskripsi: 'Dokumentasi pelaksanaan kegiatan pendampingan pembelajaran',
      wajib: false,
      statusTerpenuhi: true,
      tglUnggah: '27 Oktober 2026',
    },
  ]);

  if (!isOpen || !student) return null;

  const toggleStatus = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, statusTerpenuhi: !item.statusTerpenuhi }
          : item
      )
    );
  };

  const allMandatoryFulfilled = items
    .filter((i) => i.wajib)
    .every((i) => i.statusTerpenuhi);

  const handleSave = () => {
    if (onUpdateStatus) {
      onUpdateStatus(student.nim, allMandatoryFulfilled ? 'Lengkap' : 'Belum Lengkap');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        {/* HEADER MODAL */}
        <div className="flex items-center justify-between border-b border-[#DCE7F8] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
              <CircleHelp size={17} />
            </div>
          <div>
            <h2 className="text-[15px] font-bold text-[#172943]">
              Konfirmasi Tagihan Luaran Sekolah (Guru Pamong)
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

          {/* Status Banner */}
          <div
            className={`flex items-center justify-between rounded-md p-3 text-[11px] border ${
              allMandatoryFulfilled
                ? 'bg-green-50 text-green-800 border-green-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {allMandatoryFulfilled ? (
                <CheckCircle size={15} className="text-green-600" />
              ) : (
                <Clock size={15} className="text-amber-600" />
              )}
              <span>
                Status Kelengkapan Luaran Wajib:{' '}
                <strong className="font-bold">
                  {allMandatoryFulfilled ? 'Lengkap' : 'Belum Lengkap'}
                </strong>
              </span>
            </div>
          </div>

          {/* Checklist Tagihan */}
          <div className="space-y-2.5">
            <h3 className="text-[11px] font-bold text-[#172943]">
              Daftar Tagihan dan Berkas Sekolah Mahasiswa
            </h3>
            <div className="divide-y divide-[#DCE7F8] rounded-[10px] border border-[#B8CCFF] bg-white">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between p-3.5 hover:bg-[#FAFBFF] transition text-[11px]"
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id={`tagihan-guru-${item.id}`}
                      checked={item.statusTerpenuhi}
                      onChange={() => toggleStatus(item.id)}
                      className="mt-0.5 h-3.5 w-3.5 rounded border-[#B8CCFF] accent-[#3569F6]"
                    />
                    <div>
                      <label
                        htmlFor={`tagihan-guru-${item.id}`}
                        className="cursor-pointer font-semibold text-[#172943]"
                      >
                        {item.namaTagihan}
                        {item.wajib && (
                          <span className="ml-2 rounded bg-rose-50 px-1.5 py-0.5 text-[9px] font-bold text-rose-600">
                            Wajib
                          </span>
                        )}
                      </label>
                      <p className="mt-0.5 text-[10px] text-[#71819B]">
                        {item.deskripsi}
                      </p>
                      {item.tglUnggah && (
                        <span className="mt-1 inline-block text-[9px] text-[#8EA3C0]">
                          Diunggah pada: {item.tglUnggah}
                        </span>
                      )}
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[9px] font-semibold ${
                      item.statusTerpenuhi
                        ? 'bg-green-50 text-green-600'
                        : 'bg-rose-50 text-rose-600'
                    }`}
                  >
                    {item.statusTerpenuhi ? 'Terpenuhi' : 'Belum Terpenuhi'}
                  </span>
                </div>
              ))}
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
            Batal
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex h-9 items-center rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4] justify-center gap-1.5"
          >
            <Check size={14} />
            Simpan Konfirmasi
          </button>
        </div>
      </div>
    </div>
  );
}
