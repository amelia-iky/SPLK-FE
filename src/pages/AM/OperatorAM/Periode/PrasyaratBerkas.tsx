import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  ClipboardCheck,
  FileText,
  Upload,
  CheckCircle2,
  Download,
  Check,
} from 'lucide-react';
import { setDummyFallbackStatus } from '../../../../services/api';

type PrasyaratItem = {
  id: number;
  nama: string;
};

type InstrumenItem = {
  id: number;
  nama: string;
  bobot?: number;
  file: File | null;
};

const initialPrasyarat: PrasyaratItem[] = [
  { id: 1, nama: 'Belum Lulus PLP II' },
  { id: 2, nama: 'Lulus Microteaching minimal nilai B' },
  { id: 3, nama: 'Lulus MK Dasar Kependidikan' },
  { id: 4, nama: 'Lulus PPL Awal/PLP I' },
  { id: 5, nama: 'Minimal 120 SKS (PPL Real)' },
  { id: 6, nama: 'Minimal 40 SKS (PLP 1)' },
  { id: 7, nama: 'Minimal 90 SKS' },
  { id: 8, nama: 'Minimal memasuki semester 6' },
  { id: 9, nama: 'Minimal memasuki Semester 7' },
  { id: 10, nama: 'Minimal Semester 2' },
];

const initialInstrumen: InstrumenItem[] = [
  {
    id: 1,
    nama: 'Instrumen Penilaian Kompetensi Kepribadian dan Sosial',
    file: null,
  },
  {
    id: 2,
    nama: 'Instrumen Penilaian Laporan Hasil Observasi (PLP I)',
    file: null,
  },
  {
    id: 3,
    nama: 'Instrumen Penilaian Laporan Mahasiswa PLP I',
    file: null,
  },
  {
    id: 4,
    nama: 'Instrumen Penilaian Laporan Praktik Pembelajaran',
    file: null,
  },
  {
    id: 5,
    nama: 'Instrumen Penilaian Laporan Program Strategis (Dosen Pembimbing Lapangan)',
    bobot: 60,
    file: null,
  },
  {
    id: 6,
    nama: 'Instrumen Penilaian Latihan Mengajar',
    file: null,
  },
  {
    id: 7,
    nama: 'Instrumen Penilaian Rencana Persiapan Layanan BK',
    file: null,
  },
  {
    id: 8,
    nama: 'Instrumen Penilaian Rencana Persiapan Pembelajaran',
    file: null,
  },
  {
    id: 9,
    nama: 'Instrumen Penilaian Seminar Hasil (Dosen pembimbing lapangan)',
    file: null,
  },
  {
    id: 10,
    nama: 'Instrumen Penilaian Sikap Dalam Implementasi Program Strategis (Dosen Pembimbing Lapangan)',
    bobot: 40,
    file: null,
  },
  {
    id: 11,
    nama: 'Instrumen Penilaian Sikap Selama Observasi (PLP I)',
    file: null,
  },
  {
    id: 12,
    nama: 'Instrumen Penilaian Ujian Lisan Aktivitas Observasi Pembelajaran dan Kegiatan Nonmengajar (PLP I)',
    file: null,
  },
  {
    id: 13,
    nama: 'Penilaian Kemampuan Mahasiswa dalam Membantu Mengembangkan RPP',
    file: null,
  },
  {
    id: 14,
    nama: 'Penilaian Ujian Lisan PLP II',
    file: null,
  },
];

export default function PrasyaratBerkas() {
  const [prasyaratTerpilih, setPrasyaratTerpilih] = useState<number[]>([]);
  const [instrumen, setInstrumen] = useState<InstrumenItem[]>(initialInstrumen);
  const [instrumenTerpilih, setInstrumenTerpilih] = useState<number[]>([5, 10]);
  const [pesan, setPesan] = useState('');

  const inputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  useEffect(() => {
    setDummyFallbackStatus(
      true,
      'Menampilkan data dummy dari FE karena endpoint Prasyarat & Berkas di BE belum tersedia.',
    );
    return () => {
      setDummyFallbackStatus(false);
    };
  }, []);

  const togglePrasyarat = (id: number) => {
    setPrasyaratTerpilih((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
    setPesan('');
  };

  const toggleInstrumen = (id: number) => {
    setInstrumenTerpilih((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
    setPesan('');
  };

  const ubahBobot = (id: number, value: string) => {
    const bobot = value === '' ? undefined : Number(value);

    setInstrumen((current) =>
      current.map((item) => (item.id === id ? { ...item, bobot } : item)),
    );
    setPesan('');
  };

  const pilihFile = (id: number, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    if (!file) return;

    setInstrumen((current) =>
      current.map((item) => (item.id === id ? { ...item, file } : item)),
    );

    setPesan('');
  };

  const simpan = () => {
    const instrumenAktif = instrumen.filter((item) =>
      instrumenTerpilih.includes(item.id),
    );

    const totalBobot = instrumenAktif.reduce(
      (total, item) => total + (item.bobot ?? 0),
      0,
    );

    if (instrumenAktif.length > 0 && totalBobot !== 100) {
      setPesan(`Total bobot instrumen harus 100%. Saat ini ${totalBobot}%.`);
      return;
    }

    const hasil = {
      prasyarat: prasyaratTerpilih,
      instrumen: instrumenAktif.map((item) => ({
        id: item.id,
        nama: item.nama,
        bobot: item.bobot ?? 0,
        namaFile: item.file?.name ?? '',
      })),
    };

    console.log('Data Prasyarat & Berkas:', hasil);
    setPesan('Pengaturan Prasyarat & Berkas berhasil disimpan.');
  };

  const unduhBerkas = (file: File) => {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');

    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <div>
        <h2 className="text-sm font-semibold text-[#263957]">
          Prasyarat & Berkas
        </h2>
        <p className="mt-1 text-[10px] text-[#8291A8]">
          Atur persyaratan dan instrumen penilaian untuk periode Asistensi
          Mengajar.
        </p>
      </div>

      {/* CARD PRASYARAT DAN BERKAS */}
      <div className="flex flex-col gap-5">
        {/* CARD PRASYARAT */}
        <div className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-[#E8EEF7] px-5 py-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF3FF] text-[#3569F6]">
              <ClipboardCheck size={18} />
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#263957]">
                Prasyarat
              </h3>
              <p className="mt-0.5 text-[10px] text-[#8291A8]">
                Pilih persyaratan yang harus dipenuhi mahasiswa.
              </p>
            </div>
          </div>

          <div className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[10px] font-medium text-[#8291A8]">
                Daftar Prasyarat
              </p>
              <span className="rounded-md bg-[#EEF3FF] px-2 py-1 text-[9px] font-medium text-[#3569F6]">
                {prasyaratTerpilih.length} dipilih
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {initialPrasyarat.map((item) => {
                const terpilih = prasyaratTerpilih.includes(item.id);

                return (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                      terpilih
                        ? 'border-[#8EADFF] bg-[#F4F7FF]'
                        : 'border-[#E8EEF7] bg-white hover:border-[#B8CCFF]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={terpilih}
                      onChange={() => togglePrasyarat(item.id)}
                      className="mt-0.5 h-3.5 w-3.5 accent-[#3569F6]"
                    />

                    <span className="text-[10px] leading-relaxed text-[#354760]">
                      {item.nama}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* CARD BERKAS DAN INSTRUMEN */}
        <div className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-[#E8EEF7] px-5 py-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF3FF] text-[#3569F6]">
              <FileText size={18} />
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#263957]">
                Berkas & Instrumen Penilaian
              </h3>
              <p className="mt-0.5 text-[10px] text-[#8291A8]">
                Pilih instrumen penilaian dan unggah berkas yang diperlukan.
              </p>
            </div>
          </div>

          <div className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[10px] font-medium text-[#8291A8]">
                Daftar Instrumen
              </p>
              <span className="rounded-md bg-[#EEF3FF] px-2 py-1 text-[9px] font-medium text-[#3569F6]">
                {instrumenTerpilih.length} dipilih
              </span>
            </div>

            <div className="space-y-3">
              {instrumen.map((item) => {
                const terpilih = instrumenTerpilih.includes(item.id);

                return (
                  <div
                    key={item.id}
                    className={`rounded-lg border p-3 transition ${
                      terpilih
                        ? 'border-[#8EADFF] bg-[#F8FAFF]'
                        : 'border-[#E8EEF7] bg-white'
                    }`}
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <label className="flex flex-1 cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={terpilih}
                          onChange={() => toggleInstrumen(item.id)}
                          className="mt-0.5 h-3.5 w-3.5 accent-[#3569F6]"
                        />

                        <span className="text-[10px] leading-relaxed text-[#354760]">
                          {item.nama}
                        </span>
                      </label>

                      <div className="flex flex-wrap items-center gap-3 pl-6 lg:pl-0">
                        {terpilih && (
                          <div className="flex items-center gap-2">
                            <label
                              htmlFor={`bobot-${item.id}`}
                              className="text-[9px] text-[#8291A8]"
                            >
                              Bobot
                            </label>

                            <div className="relative">
                              <input
                                id={`bobot-${item.id}`}
                                type="number"
                                min="0"
                                max="100"
                                value={item.bobot ?? ''}
                                onChange={(event) =>
                                  ubahBobot(item.id, event.target.value)
                                }
                                placeholder="0"
                                className="h-8 w-16 rounded-md border border-[#DCE5F1] bg-white px-2 pr-5 text-[10px] text-[#354760] outline-none focus:border-[#3569F6]"
                              />
                              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-[#8291A8]">
                                %
                              </span>
                            </div>
                          </div>
                        )}

                        <input
                          ref={(element) => {
                            inputRefs.current[item.id] = element;
                          }}
                          type="file"
                          accept=".pdf,.doc,.docx,.xls,.xlsx"
                          className="hidden"
                          onChange={(event) => pilihFile(item.id, event)}
                        />

                        <button
                          type="button"
                          onClick={() => inputRefs.current[item.id]?.click()}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DCE5F1] bg-white px-3 text-[9px] font-medium text-[#536782] transition hover:border-[#8EADFF] hover:text-[#3569F6]"
                        >
                          <Upload size={12} />
                          Unggah Berkas
                        </button>
                      </div>
                    </div>

                    {item.file && (
                      <div className="mt-3 flex items-center justify-between gap-3 rounded-md border border-[#DCE5F1] bg-white px-3 py-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <FileText
                            size={13}
                            className="shrink-0 text-[#3569F6]"
                          />
                          <span className="truncate text-[9px] text-[#536782]">
                            {item.file.name}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => unduhBerkas(item.file!)}
                          className="inline-flex shrink-0 items-center gap-1 text-[9px] font-medium text-[#3569F6] hover:underline"
                        >
                          <Download size={12} />
                          Unduh
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* TOMBOL SIMPAN UNTUK KEDUA PENGATURAN */}
        <div className="flex flex-col gap-3 rounded-xl border border-[#B8CCFF] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold text-[#263957]">
              Pengaturan Prasyarat & Berkas
            </p>
            <p className="mt-1 text-[10px] text-[#8291A8]">
              {prasyaratTerpilih.length} prasyarat dan{' '}
              {instrumenTerpilih.length} instrumen dipilih.
            </p>
          </div>

          <button
            type="button"
            onClick={simpan}
            className="inline-flex h-9 items-center justify-center rounded-md bg-[#3569F6] px-5 text-[10px] font-semibold text-white transition hover:bg-[#2856D9] gap-1.5"
          >
            <Check size={14} />
            Simpan Pengaturan
          </button>
        </div>
      </div>

      {/* NOTIFIKASI */}
      {pesan && (
        <div
          className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-[11px] ${
            pesan.includes('berhasil')
              ? 'border-[#B7E4C7] bg-[#F0FBF4] text-[#23834B]'
              : 'border-[#F3D1A8] bg-[#FFF9F0] text-[#A86619]'
          }`}
        >
          <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
          {pesan}
        </div>
      )}
    </div>
  );
}
