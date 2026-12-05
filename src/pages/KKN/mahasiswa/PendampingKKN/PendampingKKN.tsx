import { useEffect, useState } from 'react';
import {
  GraduationCap,
  CheckCircle2,
  Clock3,
  Info,
  FileText,
} from 'lucide-react';
import { pendaftaranService } from '../../../../services';

export default function PendampingKKN() {
  const [pembimbingNama, setPembimbingNama] = useState<string | null>(null);
  const [pembimbingNip, setPembimbingNip] = useState<string>('-');
  const [pengujiNama, setPengujiNama] = useState<string | null>(null);
  const [pengujiNip, setPengujiNip] = useState<string>('-');

  useEffect(() => {
    void (async () => {
      try {
        const res = await pendaftaranService.list({
          jenis_program: 'kkn',
          limit: 10,
        });
        const first = res.data[0];
        if (!first) return;
        const detail = await pendaftaranService.getById(first.id);
        if (detail.dosen_pembimbing) {
          setPembimbingNama(detail.dosen_pembimbing.nama);
          setPembimbingNip(detail.dosen_pembimbing.nip || '-');
        }
        if (detail.dosen_penguji) {
          setPengujiNama(detail.dosen_penguji.nama);
          setPengujiNip(detail.dosen_penguji.nip || '-');
        }
      } catch {
        // fallback ke belum ditentukan
      }
    })();
  }, []);

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Pembimbing KKN
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Informasi dosen pembimbing dan dosen penguji selama program KKN.
          </p>
        </div>

        <div className="space-y-4">
          {/* CARD DOSEN PEMBIMBING */}
          <section className="rounded-[10px] border border-[#B8CCFF] bg-white p-4 sm:p-5 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
            <div className="flex flex-col justify-between gap-2 border-b border-[#E8EEF7] pb-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[13px] font-bold text-[#172943]">
                    Dosen Pembimbing
                  </h2>
                  <span className="rounded-full border border-[#DCE5F1] bg-[#F8FAFD] px-2 py-0.5 text-[9px] font-semibold text-[#71819B]">
                    Ditetapkan Sistem
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#71819B]">
                  Dosen pembimbing ditetapkan oleh sistem berdasarkan penempatan
                  program KKN.
                </p>
              </div>

              <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-600">
                <CheckCircle2 size={12} />
                {pembimbingNama ? 'Telah Ditentukan' : 'Belum Ditentukan'}
              </span>
            </div>

            <div className="mt-4 rounded-lg border border-[#B8CCFF] bg-[#F8FAFD] p-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:items-center">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <GraduationCap size={20} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[12px] font-bold leading-5 text-[#172943]">
                      {pembimbingNama || 'Dosen Pembimbing Belum Ditentukan'}
                    </h3>
                    <p className="mt-0.5 text-[10px] text-[#71819B]">
                      NIP. {pembimbingNip}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="min-w-0 rounded-md border border-[#DCE7F8] bg-white px-3 py-2">
                    <p className="text-[9px] font-medium text-[#8291A8]">No. HP</p>
                    <p className="mt-0.5 break-all text-[10px] font-semibold text-[#273750]">
                      -
                    </p>
                  </div>
                  <div className="min-w-0 rounded-md border border-[#DCE7F8] bg-white px-3 py-2">
                    <p className="text-[9px] font-medium text-[#8291A8]">Email</p>
                    <p className="mt-0.5 break-all text-[10px] font-semibold text-[#273750]">
                      -
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-[#8291A8]">
              <Info size={12} className="mt-0.5 shrink-0 text-[#8EA3C0]" />
              <p>
                Dosen pembimbing ditetapkan secara otomatis oleh sistem fakultas.
                Mahasiswa tidak dapat mengubah data pembimbing.
              </p>
            </div>
          </section>

          {/* CARD DOSEN PENGUJI */}
          <section className="rounded-[10px] border border-[#B8CCFF] bg-white p-4 sm:p-5 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
            <div className="flex flex-col justify-between gap-2 border-b border-[#E8EEF7] pb-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[13px] font-bold text-[#172943]">
                    Dosen Penguji
                  </h2>
                  <span className="rounded-full border border-[#DCE5F1] bg-[#F8FAFD] px-2 py-0.5 text-[9px] font-semibold text-[#71819B]">
                    Ditetapkan Sistem
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#71819B]">
                  Dosen penguji akan ditentukan sesuai proses pelaksanaan dan
                  evaluasi KKN.
                </p>
              </div>

              <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-semibold text-slate-600">
                <Clock3 size={11} />
                {pengujiNama ? 'Telah Ditentukan' : 'Belum Ditentukan'}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-3 rounded-lg border border-[#DCE7F8] bg-[#F8FAFD] p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                  <FileText size={18} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[12px] font-bold text-[#52627A]">
                    {pengujiNama || 'Dosen Penguji Belum Ditugaskan'}
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#71819B]">
                    {pengujiNama
                      ? `NIP. ${pengujiNip}`
                      : 'Penugasan dosen penguji akan segera dijadwalkan oleh program studi.'}
                  </p>
                </div>
              </div>

              <p className="shrink-0 text-[10px] text-[#8291A8] sm:text-right">
                Sistem akan memperbarui otomatis
              </p>
            </div>

            <div className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-[#8291A8]">
              <Info size={12} className="mt-0.5 shrink-0 text-[#8EA3C0]" />
              <p>
                Mahasiswa tidak memiliki hak akses untuk memilih atau mengajukan
                dosen penguji.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
