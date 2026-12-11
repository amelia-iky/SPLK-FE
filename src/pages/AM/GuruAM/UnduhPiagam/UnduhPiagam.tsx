import { useEffect, useMemo, useRef, useState } from 'react';
import HybridDataBanner from '../../../../components/common/HybridDataBanner';
import { amService } from '../../../../services';
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  FileBadge,
  Search,
} from 'lucide-react';

export interface PiagamGuruItem {
  id: string;
  beId?: number;
  judulPiagam: string;
  nomorPiagam: string;
  periode: string;
  sekolahMitra: string;
  tanggalTerbit: string;
  status: 'Tersedia' | 'Menunggu Terbit';
  namaGuru: string;
  canDownload?: boolean;
  fileNama?: string | null;
}

const DEFAULT_PIAGAM_GURU: PiagamGuruItem[] = [
  {
    id: 'PGM-2026-01',
    judulPiagam: 'Piagam Penghargaan Guru Pamong Asistensi Mengajar',
    nomorPiagam: '421.3/UNDIKSHA/AM-GP/2026/001',
    periode: 'Tahun Ajaran 2026, Semester Ganjil',
    sekolahMitra: 'SMK Negeri 1 Singaraja',
    tanggalTerbit: '15 November 2026',
    status: 'Tersedia',
    namaGuru:
      sessionStorage.getItem('user-name') || 'Dra. Ni Ketut Sekarini, M.Pd.',
  },
  {
    id: 'PGM-2026-02',
    judulPiagam: 'Sertifikat Pembimbingan Orientasi & Implementasi Program',
    nomorPiagam: '421.3/UNDIKSHA/AM-GP/2026/014',
    periode: 'Tahun Ajaran 2026, Semester Ganjil',
    sekolahMitra: 'SMA Negeri 1 Denpasar',
    tanggalTerbit: '04 Desember 2026',
    status: 'Tersedia',
    namaGuru:
      sessionStorage.getItem('user-name') || 'Dra. Ni Ketut Sekarini, M.Pd.',
  },
  {
    id: 'PGM-2026-03',
    judulPiagam: 'Piagam Penilaian Akhir Mahasiswa Asistensi Mengajar',
    nomorPiagam: '421.3/UNDIKSHA/AM-GP/2026/029',
    periode: 'Tahun Ajaran 2026, Semester Ganjil',
    sekolahMitra: 'SMK Negeri 1 Singaraja',
    tanggalTerbit: 'Menunggu Penetapan',
    status: 'Menunggu Terbit',
    namaGuru:
      sessionStorage.getItem('user-name') || 'Dra. Ni Ketut Sekarini, M.Pd.',
  },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export default function UnduhPiagamGuru() {
  const [piagamList, setPiagamList] = useState<PiagamGuruItem[]>(
    DEFAULT_PIAGAM_GURU.map((d, idx) => ({ ...d, beId: -(10000 + idx + 1) })),
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'Tersedia' | 'Menunggu Terbit'
  >('all');
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const didFetchRef = useRef(false);

  useEffect(() => {
    if (didFetchRef.current) return;
    didFetchRef.current = true;
    void (async () => {
      try {
        const res = await amService.listPiagam();
        const guruName = sessionStorage.getItem('user-name') || 'Guru Pamong AM';
        const beItems: PiagamGuruItem[] = (res.items || []).map((item) => ({
          id: `BE-${item.id}`,
          beId: item.id,
          judulPiagam: item.judul,
          nomorPiagam: item.nomor_piagam,
          periode: item.periode,
          sekolahMitra: item.sekolah_mitra,
          tanggalTerbit: item.tanggal_terbit || 'Menunggu Penetapan',
          status: item.status === 'tersedia' ? 'Tersedia' : 'Menunggu Terbit',
          namaGuru: guruName,
          canDownload: item.can_download,
          fileNama: item.file_nama,
        }));
        if (beItems.length > 0) {
          setPiagamList(beItems);
        } else {
          const isolatedDummy: PiagamGuruItem[] = DEFAULT_PIAGAM_GURU.map((d, idx) => ({
            ...d,
            beId: -(10000 + idx + 1),
          }));
          setPiagamList(isolatedDummy);
        }
      } catch {
        // Pertahankan data contoh jika endpoint gagal dimuat
      }
    })();
  }, []);

  const beCount = useMemo(
    () => piagamList.filter((p) => (p.beId ?? -1) > 0).length,
    [piagamList],
  );
  const dummyCount = useMemo(
    () => piagamList.filter((p) => (p.beId ?? -1) < 0).length,
    [piagamList],
  );

  const filteredPiagam = useMemo(() => {
    return piagamList.filter((item) => {
      const matchSearch =
        item.judulPiagam.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.nomorPiagam.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.sekolahMitra.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.periode.toLowerCase().includes(searchTerm.toLowerCase());

      const matchStatus =
        statusFilter === 'all' ? true : item.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [piagamList, searchTerm, statusFilter]);

  const totalTersedia = useMemo(
    () => piagamList.filter((p) => p.status === 'Tersedia').length,
    [piagamList],
  );

  const totalMenunggu = useMemo(
    () => piagamList.filter((p) => p.status === 'Menunggu Terbit').length,
    [piagamList],
  );

  const handleDownloadPiagam = async (item: PiagamGuruItem) => {
    if (item.status !== 'Tersedia') return;

    if (item.beId && item.beId > 0 && item.canDownload) {
      try {
        await amService.downloadPiagam(
          item.beId,
          item.fileNama || `${item.nomorPiagam || item.id}.pdf`,
        );
        setDownloadedId(item.id);
        return;
      } catch {
        // Fallback ke generator HTML jika file fisik belum tersedia
      }
    }

    const certificateHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(item.judulPiagam)}</title>
  <style>
    body {
      font-family: Georgia, 'Times New Roman', serif;
      background: #f4f7fc;
      margin: 0;
      padding: 32px;
      display: flex;
      justify-content: center;
    }
    .sheet {
      width: 100%;
      max-width: 860px;
      background: #ffffff;
      border: 8px solid #093060;
      outline: 2px solid #b8ccff;
      outline-offset: -14px;
      padding: 48px 56px;
      box-sizing: border-box;
      color: #172943;
      text-align: center;
    }
    .subtitle-top {
      font-size: 12px;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: #3569f6;
      font-weight: bold;
      margin-bottom: 8px;
    }
    h1 {
      font-size: 28px;
      margin: 6px 0 10px;
      color: #093060;
    }
    .nomor {
      font-size: 13px;
      color: #71819b;
      margin-bottom: 28px;
    }
    .desc {
      font-size: 14px;
      color: #465670;
      margin-bottom: 12px;
    }
    .recipient {
      font-size: 24px;
      font-weight: bold;
      color: #172943;
      border-bottom: 2px solid #b8ccff;
      display: inline-block;
      padding: 6px 28px 10px;
      margin: 8px 0 18px;
    }
    .meta {
      font-size: 14px;
      line-height: 1.7;
      color: #465670;
      max-width: 620px;
      margin: 0 auto 36px;
    }
    .footer-grid {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 24px;
      font-size: 13px;
      color: #465670;
      text-align: left;
    }
    .sign-box {
      text-align: center;
      min-width: 220px;
    }
    .sign-space {
      height: 64px;
    }
    @media print {
      body {
        background: #ffffff;
        padding: 0;
      }
      .sheet {
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="subtitle-top">Sistem Pembelajaran Luar Kampus • Asistensi Mengajar</div>
    <h1>${escapeHtml(item.judulPiagam)}</h1>
    <div class="nomor">Nomor: ${escapeHtml(item.nomorPiagam)}</div>

    <div class="desc">Diberikan kepada:</div>
    <div class="recipient">${escapeHtml(item.namaGuru)}</div>

    <div class="meta">
      Atas dedikasi dan peran aktif sebagai <strong>Guru Pamong</strong> pada program
      Asistensi Mengajar di <strong>${escapeHtml(item.sekolahMitra)}</strong> untuk
      periode <strong>${escapeHtml(item.periode)}</strong>.
    </div>

    <div class="footer-grid">
      <div>
        <div><strong>Status Dokumen:</strong> ${escapeHtml(item.status)}</div>
        <div><strong>Tanggal Terbit:</strong> ${escapeHtml(item.tanggalTerbit)}</div>
      </div>
      <div class="sign-box">
        <div>Diterbitkan, ${escapeHtml(item.tanggalTerbit)}</div>
        <div class="sign-space"></div>
        <div><strong>Pengelola Program Asistensi Mengajar</strong></div>
      </div>
    </div>
  </div>
  <script>
    window.onload = function () {
      window.print();
    };
  </script>
</body>
</html>`;

    const printWindow = window.open('', '_blank', 'width=940,height=700');
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(certificateHtml);
      printWindow.document.close();
    } else {
      const blob = new Blob([certificateHtml], {
        type: 'text/html;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${item.id}-piagam-guru.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    setDownloadedId(item.id);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
              Unduh Piagam Guru Pamong
            </h1>
          </div>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Unduh piagam penghargaan atau sertifikat pembimbingan Asistensi
            Mengajar untuk Guru Pamong.
          </p>
        </div>

        <HybridDataBanner beCount={beCount} dummyCount={dummyCount} />

        {/* RINGKASAN SINGKAT */}
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#71819B]">
                Total Piagam
              </span>
              <FileBadge size={16} className="text-[#3569F6]" />
            </div>
            <p className="mt-1.5 text-xl font-bold text-[#172943]">
              {piagamList.length}
            </p>
          </div>

          <div className="rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#71819B]">
                Siap Diunduh
              </span>
              <CheckCircle2 size={16} className="text-emerald-600" />
            </div>
            <p className="mt-1.5 text-xl font-bold text-[#172943]">
              {totalTersedia}
            </p>
          </div>

          <div className="rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#71819B]">
                Menunggu Terbit
              </span>
              <Clock size={16} className="text-amber-600" />
            </div>
            <p className="mt-1.5 text-xl font-bold text-[#172943]">
              {totalMenunggu}
            </p>
          </div>
        </div>

        {/* CARD PENCARIAN & FILTER */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Pencarian & Filter Piagam
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari piagam berdasarkan judul, nomor dokumen, sekolah mitra, atau
              periode.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex h-9 w-full max-w-130 min-w-0 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari judul piagam, nomor, atau sekolah mitra..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#71819B] sm:ml-auto">
              <span>Status:</span>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as 'all' | 'Tersedia' | 'Menunggu Terbit',
                  )
                }
                className="h-8 rounded-md border border-[#B8CCFF] bg-white px-2.5 text-[11px] font-medium text-[#34445E] outline-none"
              >
                <option value="all">Semua</option>
                <option value="Tersedia">Tersedia</option>
                <option value="Menunggu Terbit">Menunggu Terbit</option>
              </select>
            </div>
          </div>
        </div>

        {/* CARD TABEL PIAGAM */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-225 border-collapse text-left">
              <thead>
                <tr className="border-b border-[#DCE7F8] bg-[#EEF4FF] text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                  <th className="w-12 px-3 py-3 text-center">No</th>
                  <th className="px-4 py-3">Judul & Nomor Piagam</th>
                  <th className="px-4 py-3">Sekolah Mitra</th>
                  <th className="px-4 py-3">Periode</th>
                  <th className="w-32 px-4 py-3 text-center">Status</th>
                  <th className="w-28 px-4 py-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredPiagam.length > 0 ? (
                  filteredPiagam.map((item, idx) => {
                    const isReady = item.status === 'Tersedia';
                    const isDownloaded = downloadedId === item.id;

                    return (
                      <tr
                        key={item.id}
                        className="border-t border-[#DCE7F8] text-[10px] text-[#465670] transition hover:bg-[#FAFBFF]"
                      >
                        <td className="px-3 py-3 text-center font-medium text-[#71819B]">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-start gap-2">
                            <Award
                              size={15}
                              className="mt-0.5 shrink-0 text-[#3569F6]"
                            />
                            <div>
                              <div className="font-semibold text-[#172943]">
                                {item.judulPiagam}
                              </div>
                              <div className="mt-0.5 text-[10px] text-[#71819B]">
                                No: {item.nomorPiagam} • Terbit:{' '}
                                {item.tanggalTerbit}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-medium text-[#172943]">
                          {item.sekolahMitra}
                        </td>
                        <td className="px-4 py-3 text-[#71819B]">
                          {item.periode}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {isReady ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                              <CheckCircle2 size={11} />
                              Tersedia
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-700">
                              <Clock size={11} />
                              Menunggu Terbit
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            disabled={!isReady}
                            onClick={() => handleDownloadPiagam(item)}
                            className="inline-flex h-7 items-center gap-1 rounded-md bg-[#3569F6] px-2.5 text-[10px] font-semibold text-white shadow-sm transition hover:bg-[#2857E4] disabled:cursor-not-allowed disabled:opacity-45"
                            title={
                              isReady
                                ? 'Unduh Piagam'
                                : 'Piagam belum tersedia untuk diunduh'
                            }
                          >
                            <Download size={13} />
                            {isDownloaded ? 'Diunduh' : 'Unduh'}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-[11px] text-[#71819B]"
                    >
                      Tidak ada data piagam ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
