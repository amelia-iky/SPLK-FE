import {
  Award,
  BookOpenCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import HybridDataBanner from '../../../../components/common/HybridDataBanner';
import {
  ApiError,
  pendaftaranService,
  penilaianService,
} from '../../../../services';

type LatihanObservasiItem = {
  id: number;
  tanggal: string;
  instrumen: string;
  perihal: string;
  penilai: string;
  nilaiAkhir: number;
};

type SummaryScores = {
  semesterInfo: string;
  ujianOrientasiObservasi: number | string;
  guruPamong: number | string;
  dosenPembimbing: number | string;
  nilaiAkhir: number | string;
};

const SUMMARY_SCORES: SummaryScores = {
  semesterInfo:
    'Asistensi Mengajar di Satuan Pendidikan Semester Ganjil 2026/2027',
  ujianOrientasiObservasi: 54,
  guruPamong: 87,
  dosenPembimbing: 85,
  nilaiAkhir: 70.5,
};

const INITIAL_LATIHAN_DATA: LatihanObservasiItem[] = [
  {
    id: 1,
    tanggal: '14 Sep 2026',
    instrumen: 'Lembar Observasi Lingkungan Sekolah',
    perihal: 'Observasi Kultur Sekolah, Tata Tertib, dan Sarana Prasarana',
    penilai: 'Dra. Ni Ketut Sekarini, M.Pd. (Guru Pamong)',
    nilaiAkhir: 86,
  },
  {
    id: 2,
    tanggal: '16 Sep 2026',
    instrumen: 'Instrumen Pengamatan Manajemen Kelas',
    perihal: 'Observasi Pengelolaan Kelas IV SD Negeri 2 Kalibukbuk',
    penilai: 'Dra. Ni Ketut Sekarini, M.Pd. (Guru Pamong)',
    nilaiAkhir: 88,
  },
  {
    id: 3,
    tanggal: '18 Sep 2026',
    instrumen: 'Lembar Telaah Perangkat Pembelajaran',
    perihal: 'Analisis Modul Ajar, ATP, dan LKPD Kurikulum Merdeka',
    penilai: 'Ni Luh Putu Sri Lestari, S.Pd., M.Pd. (Dosen Pembimbing)',
    nilaiAkhir: 84,
  },
  {
    id: 4,
    tanggal: '21 Sep 2026',
    instrumen: 'Instrumen Observasi Karakteristik Peserta Didik',
    perihal: 'Pemetaan Gaya Belajar dan Kesiapan Belajar Siswa Kelas IV',
    penilai: 'Dra. Ni Ketut Sekarini, M.Pd. (Guru Pamong)',
    nilaiAkhir: 87,
  },
  {
    id: 5,
    tanggal: '24 Sep 2026',
    instrumen: 'Rubrik Refleksi Awal & Rencana Tindak Lanjut',
    perihal: 'Penyusunan Laporan Orientasi dan Rencana Asistensi Mengajar',
    penilai: 'Ni Luh Putu Sri Lestari, S.Pd., M.Pd. (Dosen Pembimbing)',
    nilaiAkhir: 85,
  },
  {
    id: 6,
    tanggal: '28 Sep 2026',
    instrumen: 'Lembar Simulasi Asistensi Pembelajaran Awal',
    perihal: 'Latihan Pendampingan Diskusi Kelompok dan Ice Breaking Kelas',
    penilai: 'Dra. Ni Ketut Sekarini, M.Pd. (Guru Pamong)',
    nilaiAkhir: 87,
  },
];

const DEFAULT_FALLBACK_MESSAGE =
  'Penilaian Asistensi Mengajar memakai data fallback/dummy karena pendaftaran atau rincian nilai dari backend belum lengkap.';

type PageSizeOption = '10' | '25' | '50' | 'all';

function extractApiErrorInfo(err: unknown): {
  code?: string;
  message?: string;
} {
  if (err instanceof ApiError) {
    const raw = err as ApiError & { code?: string; details?: unknown };
    const detailRec =
      raw.details && typeof raw.details === 'object'
        ? (raw.details as Record<string, unknown>)
        : undefined;
    const nestedErr =
      detailRec?.error && typeof detailRec.error === 'object'
        ? (detailRec.error as Record<string, unknown>)
        : undefined;
    return {
      code:
        typeof nestedErr?.code === 'string'
          ? nestedErr.code
          : typeof raw.code === 'string'
            ? raw.code
            : undefined,
      message:
        typeof nestedErr?.message === 'string'
          ? nestedErr.message
          : err.message,
    };
  }

  if (err && typeof err === 'object') {
    const rec = err as Record<string, unknown>;
    const nested =
      rec.error && typeof rec.error === 'object'
        ? (rec.error as Record<string, unknown>)
        : undefined;
    return {
      code: typeof nested?.code === 'string' ? nested.code : undefined,
      message:
        typeof nested?.message === 'string'
          ? nested.message
          : typeof rec.message === 'string'
            ? rec.message
            : undefined,
    };
  }

  return {};
}

function extractNilaiRows(raw: unknown): LatihanObservasiItem[] {
  if (!raw || typeof raw !== 'object') return [];
  const rec = raw as Record<string, unknown>;
  const list = Array.isArray(rec.rincian)
    ? rec.rincian
    : Array.isArray(rec.items)
      ? rec.items
      : Array.isArray(rec.data)
        ? rec.data
        : [];

  return list
    .map((entry, idx): LatihanObservasiItem | null => {
      if (!entry || typeof entry !== 'object') return null;
      const item = entry as Record<string, unknown>;
      const nilai = Number(item.nilai_akhir ?? item.nilai ?? item.skor ?? NaN);
      if (Number.isNaN(nilai)) return null;
      return {
        id: Number(item.id ?? idx + 1),
        tanggal: String(item.tanggal ?? item.created_at ?? '-'),
        instrumen: String(
          item.nama_aspek ??
            item.instrumen ??
            item.judul ??
            'Instrumen Penilaian',
        ),
        perihal: String(item.perihal ?? item.catatan ?? item.deskripsi ?? '-'),
        penilai: String(item.penilai ?? item.role_penilai ?? '-'),
        nilaiAkhir: nilai,
      };
    })
    .filter((row): row is LatihanObservasiItem => row !== null);
}

function extractSummary(raw: unknown): SummaryScores | null {
  if (!raw || typeof raw !== 'object') return null;
  const rec = raw as Record<string, unknown>;
  const ringkasan =
    rec.ringkasan && typeof rec.ringkasan === 'object'
      ? (rec.ringkasan as Record<string, unknown>)
      : rec;

  const nilaiAkhir = ringkasan.nilai_akhir ?? rec.nilai_akhir;
  const guruPamong = ringkasan.guru_pamong ?? ringkasan.nilai_guru_pamong;
  const dosenPembimbing =
    ringkasan.dosen_pembimbing ??
    ringkasan.dosen ??
    ringkasan.nilai_dosen_pembimbing;
  const orientasi =
    ringkasan.ujian_orientasi_observasi ?? ringkasan.orientasi_observasi ?? '-';

  if (
    nilaiAkhir === undefined &&
    guruPamong === undefined &&
    dosenPembimbing === undefined
  ) {
    return null;
  }

  return {
    semesterInfo:
      typeof rec.semester_info === 'string' && rec.semester_info.trim()
        ? rec.semester_info
        : SUMMARY_SCORES.semesterInfo,
    ujianOrientasiObservasi:
      typeof orientasi === 'number' || typeof orientasi === 'string'
        ? orientasi
        : '-',
    guruPamong:
      typeof guruPamong === 'number' || typeof guruPamong === 'string'
        ? guruPamong
        : '-',
    dosenPembimbing:
      typeof dosenPembimbing === 'number' || typeof dosenPembimbing === 'string'
        ? dosenPembimbing
        : '-',
    nilaiAkhir:
      typeof nilaiAkhir === 'number' || typeof nilaiAkhir === 'string'
        ? nilaiAkhir
        : '-',
  };
}

export default function PenilaianAM() {
  const [summary, setSummary] = useState<SummaryScores>(SUMMARY_SCORES);
  const [rows, setRows] =
    useState<LatihanObservasiItem[]>(INITIAL_LATIHAN_DATA);
  const [usedFallback, setUsedFallback] = useState(true);
  const [bannerMessage, setBannerMessage] = useState(DEFAULT_FALLBACK_MESSAGE);

  const [search, setSearch] = useState('');
  const [pageSizeOption, setPageSizeOption] = useState<PageSizeOption>('10');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;

    async function loadNilai() {
      try {
        const listRes = await pendaftaranService.list({
          jenis_program: 'asistensi_mengajar' as never,
          limit: 10,
        });
        if (cancelled) return;

        const first = Array.isArray(listRes?.data)
          ? listRes.data[0]
          : undefined;
        const pendaftaranId = Number(first?.id ?? 0);
        if (!Number.isFinite(pendaftaranId) || pendaftaranId <= 0) {
          setBannerMessage(DEFAULT_FALLBACK_MESSAGE);
          setUsedFallback(true);
          return;
        }

        const nilaiRes = await penilaianService.getNilai(pendaftaranId);
        if (cancelled) return;

        const mappedSummary = extractSummary(nilaiRes);
        const mappedRows = extractNilaiRows(nilaiRes);

        if (mappedSummary) {
          setSummary(mappedSummary);
        }
        if (mappedRows.length > 0) {
          setRows(mappedRows);
        }

        const hasCompleteBackendData =
          Boolean(mappedSummary) && mappedRows.length > 0;
        if (hasCompleteBackendData) {
          setBannerMessage(DEFAULT_FALLBACK_MESSAGE);
          setUsedFallback(false);
        } else {
          setBannerMessage(
            'Data rincian nilai dari server belum lengkap; menampilkan data fallback/dummy.',
          );
          setUsedFallback(true);
        }
      } catch (err) {
        if (cancelled) return;
        const { code, message } = extractApiErrorInfo(err);
        const statusText = code ? `${code}: ${message ?? ''}`.trim() : message;

        setBannerMessage(
          statusText
            ? `Data fallback/dummy ditampilkan — API mengembalikan ${statusText}.`
            : DEFAULT_FALLBACK_MESSAGE,
        );
        setSummary(SUMMARY_SCORES);
        setRows(INITIAL_LATIHAN_DATA);
        setUsedFallback(true);
      }
    }

    void loadNilai();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return rows;

    return rows.filter(
      (item) =>
        item.tanggal.toLowerCase().includes(keyword) ||
        item.instrumen.toLowerCase().includes(keyword) ||
        item.perihal.toLowerCase().includes(keyword) ||
        item.penilai.toLowerCase().includes(keyword) ||
        String(item.nilaiAkhir).includes(keyword),
    );
  }, [rows, search]);

  const effectivePageSize =
    pageSizeOption === 'all'
      ? Math.max(1, filteredData.length)
      : Number(pageSizeOption);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredData.length / effectivePageSize),
  );
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * effectivePageSize;

  const visibleRows = filteredData.slice(
    startIndex,
    startIndex + effectivePageSize,
  );

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handlePageSizeChange = (value: PageSizeOption) => {
    setPageSizeOption(value);
    setPage(1);
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Penilaian Asistensi Mengajar
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Pantau ringkasan nilai dan hasil penilaian latihan orientasi serta
            observasi program Asistensi Mengajar.
          </p>
        </div>

        <HybridDataBanner visible={usedFallback} message={bannerMessage} />

        {/* CARD PERTAMA: RINGKASAN NILAI */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex flex-col justify-between gap-2 border-b border-[#E8EEF7] px-4 py-4 sm:flex-row sm:items-center sm:px-5">
            <div>
              <h2 className="text-[13px] font-bold text-[#172943]">
                Ringkasan Nilai Program
              </h2>
              <p className="mt-1 text-[11px] text-[#71819B]">
                {summary.semesterInfo}
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-[#EEF4FF] px-3 py-1.5 text-[11px] font-semibold text-[#3569F6]">
              <CalendarDays size={13} />
              Semester Ganjil 2026/2027
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 sm:p-5">
            <div className="rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-3.5">
              <div className="flex items-center gap-2 text-[11px] font-medium text-[#71819B]">
                <BookOpenCheck size={14} className="text-[#3569F6]" />
                <span>Nilai Ujian Orientasi &amp; Observasi</span>
              </div>
              <p className="mt-2 text-[22px] font-bold text-[#172943]">
                {summary.ujianOrientasiObservasi}
              </p>
            </div>

            <div className="rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-3.5">
              <div className="flex items-center gap-2 text-[11px] font-medium text-[#71819B]">
                <UserCheck size={14} className="text-[#3569F6]" />
                <span>Nilai Guru Pamong</span>
              </div>
              <p className="mt-2 text-[22px] font-bold text-[#172943]">
                {summary.guruPamong}
              </p>
            </div>

            <div className="rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-3.5">
              <div className="flex items-center gap-2 text-[11px] font-medium text-[#71819B]">
                <ClipboardCheck size={14} className="text-[#3569F6]" />
                <span>Nilai Dosen Pembimbing</span>
              </div>
              <p className="mt-2 text-[22px] font-bold text-[#172943]">
                {summary.dosenPembimbing}
              </p>
            </div>

            <div className="rounded-lg border border-[#B8CCFF] bg-[#EEF4FF] p-3.5">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-[#3569F6]">
                <Award size={14} />
                <span>Nilai Akhir</span>
              </div>
              <p className="mt-2 text-[22px] font-bold text-[#172943]">
                {summary.nilaiAkhir}
              </p>
            </div>
          </div>
        </div>

        {/* CARD KEDUA: TABEL NILAI LATIHAN ORIENTASI & OBSERVASI */}
        <div className="overflow-visible rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="border-b border-[#E8EEF7] px-4 py-4 sm:px-5">
            <div>
              <h2 className="text-[13px] font-bold text-[#172943]">
                Nilai Latihan Orientasi &amp; Observasi
              </h2>
              <p className="mt-1 text-[11px] text-[#71819B]">
                Rincian nilai latihan orientasi dan observasi lapangan pada
                sekolah mitra.
              </p>
            </div>

            <div className="mt-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex h-9 w-full max-w-115 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
                <Search size={15} className="shrink-0 text-[#8EA3C0]" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => handleSearch(event.target.value)}
                  placeholder="Cari tanggal, instrumen, perihal, atau penilai..."
                  className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => handleSearch('')}
                    aria-label="Hapus pencarian"
                    className="shrink-0 text-[#8EA3C0] hover:text-[#3569F6]"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-[#71819B]">
                  Tampilkan:
                </span>
                <select
                  aria-label="Jumlah data yang ditampilkan"
                  value={pageSizeOption}
                  onChange={(event) =>
                    handlePageSizeChange(event.target.value as PageSizeOption)
                  }
                  className="h-9 rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] font-medium text-[#34445E] outline-none focus:border-[#3569F6]"
                >
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                  <option value="all">Semua data</option>
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-205 table-fixed border-collapse text-left">
              <colgroup>
                <col className="w-[6%]" />
                <col className="w-[14%]" />
                <col className="w-[23%]" />
                <col className="w-[27%]" />
                <col className="w-[20%]" />
                <col className="w-[10%]" />
              </colgroup>

              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="px-3 py-3 text-center text-[9px] font-bold uppercase text-[#52627A]">
                    #
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold uppercase text-[#52627A]">
                    Tanggal
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold uppercase text-[#52627A]">
                    Instrumen
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold uppercase text-[#52627A]">
                    Perihal
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold uppercase text-[#52627A]">
                    Penilai
                  </th>
                  <th className="px-3 py-3 text-center text-[9px] font-bold uppercase text-[#52627A]">
                    Nilai Akhir
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleRows.map((row, index) => (
                  <tr
                    key={row.id}
                    className="border-b border-[#EDF1F7] last:border-0 hover:bg-[#FCFDFF]"
                  >
                    <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                      {startIndex + index + 1}
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-1.5 text-[10px] text-[#465670]">
                        <CalendarDays
                          size={13}
                          className="shrink-0 text-[#3569F6]"
                        />
                        <span>{row.tanggal}</span>
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      <p className="text-[10px] font-semibold leading-5 text-[#273750]">
                        {row.instrumen}
                      </p>
                    </td>
                    <td className="px-3 py-4">
                      <p className="text-[10px] leading-5 text-[#465670]">
                        {row.perihal}
                      </p>
                    </td>
                    <td className="px-3 py-4">
                      <p className="text-[10px] leading-5 text-[#465670]">
                        {row.penilai}
                      </p>
                    </td>
                    <td className="px-3 py-4 text-center">
                      <span className="inline-flex min-w-10 items-center justify-center rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[10px] font-bold text-[#3569F6]">
                        {row.nilaiAkhir}
                      </span>
                    </td>
                  </tr>
                ))}

                {visibleRows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <div className="mx-auto flex max-w-75 flex-col items-center">
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF] text-[#3569F6]">
                          <ClipboardCheck size={22} />
                        </div>
                        <p className="text-[11px] font-semibold text-[#52627A]">
                          Data penilaian tidak ditemukan
                        </p>
                        <p className="mt-1 text-[10px] text-[#91A0B5]">
                          Tidak ada data nilai latihan yang cocok dengan
                          pencarian.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredData.length === 0 ? 0 : startIndex + 1}–
                {Math.min(startIndex + effectivePageSize, filteredData.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredData.length}
              </span>{' '}
              data
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Halaman sebelumnya"
                disabled={currentPage <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setPage(number)}
                    className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold ${
                      currentPage === number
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
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
