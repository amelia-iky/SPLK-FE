import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  FileText,
  Info,
  Phone,
  Search,
  User,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import {
  authService,
  dokumenService,
  jurnalService,
  kknService,
  pendaftaranService,
  penilaianService,
} from '../../../../services';
import { type MahasiswaKKNItem } from '../components/dosenKKNData';

const PAGE_SIZE = 6;

export default function DaftarMahasiswaKKN() {
  const [mahasiswaList, setMahasiswaList] = useState<MahasiswaKKNItem[]>([]);

  useEffect(() => {
    void (async () => {
      try {
        const [me, klpRes, res] = await Promise.all([
          authService.getMe().catch(() => null),
          kknService.admin.listKelompok({ limit: 50 }).catch(() => null),
          pendaftaranService.list({
            jenis_program: 'kkn',
            limit: 100,
          }),
        ]);

        const idDosen = me?.profiles?.id_dosen;
        const kelompokList = (klpRes?.data ?? []) as Array<{
          id_dosen?: number;
          anggota?: Array<{
            id_pendaftaran: number;
            nim: string;
            nama: string;
            prodi?: string;
            fakultas?: string;
            no_hp?: string;
            is_ketua?: boolean;
          }>;
        }>;

        const matchedKelompok =
          (idDosen
            ? kelompokList.find(
                (k) =>
                  k.id_dosen === idDosen &&
                  Array.isArray(k.anggota) &&
                  k.anggota.length > 0,
              )
            : undefined) ??
          kelompokList.find(
            (k) => Array.isArray(k.anggota) && k.anggota.length > 0,
          );

        const anggotaFromKelompok = matchedKelompok?.anggota ?? [];
        const pendaftaranIds = new Set(res.data.map((p) => p.id));

        const baseEntries = [
          ...anggotaFromKelompok.map((a) => ({
            id: a.id_pendaftaran,
            nim: a.nim,
            nama: a.nama,
            prodi: a.prodi || 'Sistem Informasi',
            fakultas: a.fakultas || 'Teknik dan Kejuruan',
            noHp: a.no_hp || '081234567890',
            statusKeanggotaan: a.is_ketua
              ? ('Koordinator Desa' as const)
              : ('Anggota' as const),
          })),
          ...res.data
            .filter(
              (p) =>
                !anggotaFromKelompok.some((a) => a.id_pendaftaran === p.id),
            )
            .map((p) => ({
              id: p.id,
              nim: p.nim_mahasiswa,
              nama: p.nama_mahasiswa,
              prodi: 'Sistem Informasi',
              fakultas: 'Teknik dan Kejuruan',
              noHp: '081234567890',
              statusKeanggotaan: 'Anggota' as const,
            })),
        ];

        const rows = await Promise.all(
          baseEntries.map(async (entry) => {
            const hasReg = pendaftaranIds.has(entry.id);
            const [detail, docs, jurnals, nilai] = hasReg
              ? await Promise.all([
                  pendaftaranService.getById(entry.id).catch(() => null),
                  dokumenService.listForPendaftaran(entry.id).catch(() => null),
                  jurnalService.list(entry.id, { limit: 50 }).catch(() => null),
                  penilaianService.getNilai(entry.id).catch(() => null),
                ])
              : [null, null, null, null];
            const docLaporan = docs?.data.find((d) =>
              d.jenis_dokumen.toLowerCase().includes('laporan'),
            );
            const nilaiItems = Array.isArray(nilai?.items) ? nilai.items : [];
            const pembimbingNilai = nilaiItems.filter(
              (n) => n.role_penilai === 'dosen_pembimbing',
            );
            const ujianNilai = nilaiItems.filter(
              (n) => n.role_penilai === 'dosen_penguji',
            );
            const jurnalCount = jurnals?.data.length || 0;

            return {
              id: entry.id,
              nim: detail?.mahasiswa.nim || entry.nim,
              nama: detail?.mahasiswa.nama || entry.nama,
              prodi: detail?.mahasiswa.prodi || entry.prodi,
              fakultas: entry.fakultas,
              telepon: entry.noHp,
              statusKeanggotaan: entry.statusKeanggotaan,
              statusLaporanIndividu: docLaporan
                ? 'Sudah Diunggah'
                : 'Belum Diunggah',
              fileLaporanUrl: docLaporan?.nama_file,
              totalJurnal: jurnalCount,
              jurnalDisetujui: jurnalCount,
              jurnalTerakhir: jurnals?.data[0]?.tanggal?.slice(0, 10) || '-',
              daftarJurnal:
                jurnals?.data.map((j) => ({
                  id: j.id,
                  tanggal: j.tanggal.slice(0, 10),
                  judul: j.judul,
                  deskripsi: j.isi,
                })) || [],
              aspek1Format: pembimbingNilai[0]?.nilai,
              aspek2Isi: pembimbingNilai[1]?.nilai,
              aspek3Kerapian: pembimbingNilai[2]?.nilai,
              aspek4Bahasa: pembimbingNilai[3]?.nilai,
              nilaiUjian:
                ujianNilai.length > 0
                  ? ujianNilai.reduce((a, b) => a + b.nilai, 0) /
                    ujianNilai.length
                  : undefined,
            } as unknown as MahasiswaKKNItem;
          }),
        );
        setMahasiswaList(rows);
      } catch {
        setMahasiswaList([]);
      }
    })();
  }, []);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusKeanggotaanFilter, setStatusKeanggotaanFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [previewLaporan, setPreviewLaporan] = useState<MahasiswaKKNItem | null>(
    null,
  );
  const [previewJurnal, setPreviewJurnal] = useState<MahasiswaKKNItem | null>(
    null,
  );

  const filteredMahasiswa = useMemo(() => {
    return mahasiswaList.filter((mhs) => {
      const keyword = searchTerm.toLowerCase();
      const matchSearch =
        mhs.nama.toLowerCase().includes(keyword) ||
        mhs.nim.toLowerCase().includes(keyword) ||
        mhs.prodi.toLowerCase().includes(keyword) ||
        mhs.fakultas.toLowerCase().includes(keyword);
      const matchRole =
        statusKeanggotaanFilter === 'all' ||
        mhs.statusKeanggotaan === statusKeanggotaanFilter;
      return matchSearch && matchRole;
    });
  }, [mahasiswaList, searchTerm, statusKeanggotaanFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredMahasiswa.length / PAGE_SIZE),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedMahasiswa = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredMahasiswa.slice(start, start + PAGE_SIZE);
  }, [filteredMahasiswa, safePage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (value: string) => {
    setStatusKeanggotaanFilter(value);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Daftar Mahasiswa Kelompok KKN
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Informasi anggota mahasiswa dalam kelompok KKN bimbingan dosen di
            Desa Bakas.
          </p>
        </div>

        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Mahasiswa Kelompok KKN
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan pantau data keikutsertaan serta berkas laporan anggota
              kelompok bimbingan KKN.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex h-9 min-w-0 max-w-130 flex-1 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Cari nama, NIM, atau program studi..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={statusKeanggotaanFilter}
                onChange={(e) => handleFilterChange(e.target.value)}
                className="h-9 rounded-md border border-[#DCE5F1] bg-white px-3 text-[11px] font-medium text-[#52627A] outline-none focus:border-[#3569F6]"
              >
                <option value="all">Semua Status Keanggotaan</option>
                <option value="Koordinator Desa">Koordinator Desa</option>
                <option value="Sekretaris">Sekretaris</option>
                <option value="Bendahara">Bendahara</option>
                <option value="Anggota">Anggota</option>
              </select>

              <button
                type="button"
                onClick={() =>
                  alert(
                    'Mengunduh Berkas Laporan Akhir Kelompok 01 Desa Bakas (Format PDF)...',
                  )
                }
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]"
              >
                <Download size={14} />
                Unduh Laporan Kelompok
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-187.5 border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-12 px-4 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO
                  </th>
                  <th className="px-4 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    NAMA ANGGOTA KELOMPOK
                  </th>
                  <th className="w-16 px-4 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    FOTO
                  </th>
                  <th className="px-4 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    PRODI / FAKULTAS
                  </th>
                  <th className="px-4 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    TELP / NO. HP
                  </th>
                  <th className="px-4 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    STATUS KEANGGOTAAN
                  </th>
                  <th className="w-30 px-4 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    LAPORAN
                  </th>
                  <th className="w-30 px-4 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    JURNAL
                  </th>
                </tr>
              </thead>

              <tbody>
                {paginatedMahasiswa.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-12 text-center text-[11px] text-[#91A0B5]"
                    >
                      Tidak ada anggota mahasiswa yang sesuai dengan pencarian.
                    </td>
                  </tr>
                ) : (
                  paginatedMahasiswa.map((mhs, idx) => {
                    const rowNumber = (safePage - 1) * PAGE_SIZE + idx + 1;
                    return (
                      <tr
                        key={mhs.nim}
                        className="border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#FCFDFF]"
                      >
                        <td className="px-4 py-4 text-[10px] text-[#465670]">
                          {rowNumber}
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-[10px] font-semibold leading-4 text-[#273750]">
                            {mhs.nama}
                          </p>
                          <p className="mt-0.5 text-[9px] font-medium text-[#3569F6]">
                            {mhs.nim}
                          </p>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <div className="mx-auto flex aspect-square h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#DCE7F8] bg-[#EEF4FF]">
                            {mhs.foto ? (
                              <img
                                src={mhs.foto}
                                alt={mhs.nama}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <User
                                size={18}
                                className="stroke-1 text-[#91A4BF]"
                              />
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-[10px] font-medium text-[#172943]">
                            {mhs.prodi}
                          </p>
                          <p className="text-[9px] text-[#71819B]">
                            {mhs.fakultas}
                          </p>
                        </td>
                        <td className="px-4 py-4 text-[10px] text-[#52627A]">
                          <div className="flex items-center gap-1.5 font-medium">
                            <Phone size={11} className="text-[#3569F6]" />
                            <span>{mhs.telepon || '-'}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[9px] font-semibold ${
                              mhs.statusKeanggotaan === 'Koordinator Desa'
                                ? 'border border-blue-200 bg-blue-50 text-blue-700'
                                : mhs.statusKeanggotaan === 'Sekretaris' ||
                                    mhs.statusKeanggotaan === 'Bendahara'
                                  ? 'border border-indigo-200 bg-indigo-50 text-indigo-700'
                                  : 'border border-slate-200 bg-slate-100 text-slate-700'
                            }`}
                          >
                            {mhs.statusKeanggotaan}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-center">
                          {mhs.statusLaporanIndividu === 'Sudah Diunggah' ? (
                            <button
                              type="button"
                              onClick={() => setPreviewLaporan(mhs)}
                              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 text-[10px] font-semibold text-emerald-700 transition hover:bg-emerald-100"
                              title="Lihat Laporan Individu"
                            >
                              <FileText size={12} />
                              Lihat
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[9px] font-semibold text-amber-700">
                              <Clock3 size={10} />
                              Belum
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => setPreviewJurnal(mhs)}
                            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-2.5 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                            title="Lihat Rekap Jurnal Harian"
                          >
                            <BookOpen size={12} />
                            {mhs.jurnalDisetujui ?? 0}/{mhs.totalJurnal ?? 0}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredMahasiswa.length > 0
                  ? (safePage - 1) * PAGE_SIZE + 1
                  : 0}
                {'–'}
                {Math.min(safePage * PAGE_SIZE, filteredMahasiswa.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredMahasiswa.length}
              </span>{' '}
              mahasiswa
            </p>

            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => handlePageChange(safePage - 1)}
                disabled={safePage === 1}
                aria-label="Halaman sebelumnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                <button
                  key={pg}
                  type="button"
                  onClick={() => handlePageChange(pg)}
                  className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                    safePage === pg
                      ? 'bg-[#3569F6] text-white'
                      : 'border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC]'
                  }`}
                >
                  {pg}
                </button>
              ))}

              <button
                type="button"
                onClick={() => handlePageChange(safePage + 1)}
                disabled={safePage === totalPages}
                aria-label="Halaman berikutnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {previewLaporan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setPreviewLaporan(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="max-h-[94vh] w-full max-w-160 overflow-y-auto rounded-lg border border-[#DCE5F1] bg-white shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#E8EEF7] bg-white px-4 py-3.5 sm:px-5">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <Info size={17} />
                  </div>
                  <h2 className="text-[13px] font-bold text-[#172943]">
                    Laporan Individu Mahasiswa
                  </h2>
                </div>
                <p className="mt-1 text-[10px] text-[#8291A8]">
                  {previewLaporan.nama} ({previewLaporan.nim})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewLaporan(null)}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
                aria-label="Tutup modal"
              >
                <X size={17} />
              </button>
            </div>

            <div className="space-y-4 px-4 py-4 sm:px-5">
              <div className="rounded-md border border-emerald-100 bg-emerald-50 px-3 py-2.5">
                <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-800">
                  STATUS BERKAS
                </span>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  Berkas laporan akhir individu telah diunggah lengkap
                </p>
              </div>

              <div className="space-y-1.5 rounded-md border border-[#E8EEF7] bg-[#F8FAFD] p-3 text-[10px] text-[#71819B]">
                <div className="flex justify-between gap-3">
                  <span>Nama Dokumen:</span>
                  <span className="text-right font-semibold text-[#273750]">
                    Laporan_KKN_{previewLaporan.nim}.pdf
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Ukuran File:</span>
                  <span className="font-semibold text-[#273750]">2.8 MB</span>
                </div>
                <div className="flex justify-between">
                  <span>Tanggal Unggah:</span>
                  <span className="font-semibold text-[#273750]">
                    14 November 2026
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-[9px] leading-4 text-[#8291A8]">
                Dokumen laporan siap diperiksa dan dinilai oleh dosen
                pembimbing.
              </p>
              <div className="flex shrink-0 justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewLaporan(null)}
                  className="h-8 rounded-md border border-[#DCE5F1] px-3 text-[10px] font-semibold text-[#52627A] hover:bg-slate-50"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() =>
                    alert(
                      `Mengunduh laporan mahasiswa: ${previewLaporan.nama}...`,
                    )
                  }
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white hover:bg-[#2857E4]"
                >
                  <Download size={13} />
                  Unduh PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {previewJurnal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setPreviewJurnal(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="max-h-[94vh] w-full max-w-160 overflow-y-auto rounded-lg border border-[#DCE5F1] bg-white shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#E8EEF7] bg-white px-4 py-3.5 sm:px-5">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <Info size={17} />
                  </div>
                  <h2 className="text-[13px] font-bold text-[#172943]">
                    Rekapitulasi Jurnal Harian
                  </h2>
                </div>
                <p className="mt-1 text-[10px] text-[#8291A8]">
                  {previewJurnal.nama} ({previewJurnal.nim})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewJurnal(null)}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
                aria-label="Tutup modal"
              >
                <X size={17} />
              </button>
            </div>

            <div className="space-y-4 px-4 py-4 sm:px-5">
              <div className="flex items-center justify-between rounded-md border border-[#B8CCFF] bg-[#F8FAFD] p-3">
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[#71819B]">
                    PROGRES LOGBOOK
                  </span>
                  <p className="text-[11px] font-bold text-[#172943]">
                    {previewJurnal.jurnalDisetujui ?? 0} dari{' '}
                    {previewJurnal.totalJurnal ?? 0} Hari Kerja Tervalidasi
                  </p>
                </div>
                <span className="rounded-full bg-blue-100 px-3 py-1 text-[11px] font-bold text-[#3569F6]">
                  {(previewJurnal.totalJurnal ?? 0) > 0
                    ? Math.round(
                        ((previewJurnal.jurnalDisetujui ?? 0) /
                          (previewJurnal.totalJurnal ?? 1)) *
                          100,
                      )
                    : 0}
                  %
                </span>
              </div>

              <div className="max-h-60 divide-y divide-[#EDF1F7] overflow-y-auto pr-1">
                {Array.from({ length: previewJurnal.jurnalDisetujui ?? 0 }).map(
                  (_, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 py-3 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <Calendar
                          size={13}
                          className="shrink-0 text-[#3569F6]"
                        />
                        <div>
                          <span className="font-semibold text-[#172943]">
                            Jurnal Hari ke-{i + 1}
                          </span>
                          <p className="mt-0.5 text-[11px] text-[#71819B]">
                            Aktivitas lapangan terlaksana
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
                        Disetujui
                      </span>
                    </div>
                  ),
                )}

                {(previewJurnal.jurnalDisetujui ?? 0) === 0 && (
                  <p className="py-8 text-center text-[11px] text-[#91A0B5]">
                    Belum ada jurnal harian yang disetujui.
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end border-t border-[#E8EEF7] px-4 py-3.5 sm:px-5">
              <button
                type="button"
                onClick={() => setPreviewJurnal(null)}
                className="h-8 rounded-md border border-[#DCE5F1] px-3 text-[10px] font-semibold text-[#52627A] hover:bg-slate-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
