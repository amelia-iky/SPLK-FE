import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Info,
  Pencil,
  Search,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  ApiError,
  authService,
  kknService,
  pendaftaranService,
  penilaianService,
} from '../../../../services';
import { setDummyFallbackStatus } from '../../../../services/api';
import { type KelompokUjianItem } from '../components/dosenKKNData';

interface AssessmentAspect {
  name: string;
  description: string;
  weight: number;
}

const UJIAN_ASPECTS: AssessmentAspect[] = [
  { name: 'Aspek 1', description: 'Sistematika Presentasi', weight: 25 },
  { name: 'Aspek 2', description: 'Penguasaan Materi', weight: 25 },
  { name: 'Aspek 3', description: 'Kebermanfaatan Luaran', weight: 25 },
  { name: 'Aspek 4', description: 'Tanya Jawab & Respon', weight: 25 },
];

interface MahasiswaUjianItem {
  id: number;
  idKelompok: string;
  nim: string;
  nama: string;
  prodi: string;
  fakultas: string;
  scores: number[];
}

const DUMMY_KELOMPOK_UJIAN: KelompokUjianItem[] = [
  {
    id: -1,
    idKelompok: 'KKN-UJI-01',
    namaDesa: 'Desa Bakas',
    namaKecamatan: 'Banjarangkan',
    namaKabupaten: 'Klungkung',
    koordinator: 'Gede Arya Pratama (2215101099)',
    jumlahMahasiswa: 5,
    statusUjian: 'Belum Dinilai',
  },
  {
    id: -2,
    idKelompok: 'KKN-UJI-02',
    namaDesa: 'Desa Tejakula',
    namaKecamatan: 'Tejakula',
    namaKabupaten: 'Buleleng',
    koordinator: 'Ketut Sari (2315051004)',
    jumlahMahasiswa: 3,
    statusUjian: 'Sudah Dinilai',
    nilaiUjian: 88,
  },
];

const DUMMY_MAHASISWA_UJIAN: MahasiswaUjianItem[] = [
  {
    id: -101,
    idKelompok: 'KKN-UJI-01',
    nim: '2215101099',
    nama: 'Gede Arya Pratama',
    prodi: 'Ilmu Komputer',
    fakultas: 'FTK',
    scores: [0, 0, 0, 0],
  },
  {
    id: -102,
    idKelompok: 'KKN-UJI-01',
    nim: '2215101088',
    nama: 'Ketut Dwi Rahayu',
    prodi: 'Sistem Informasi',
    fakultas: 'FTK',
    scores: [0, 0, 0, 0],
  },
  {
    id: -103,
    idKelompok: 'KKN-UJI-01',
    nim: '2214101055',
    nama: 'Putu Hendra Wijaya',
    prodi: 'Manajemen',
    fakultas: 'FE',
    scores: [0, 0, 0, 0],
  },
  {
    id: -104,
    idKelompok: 'KKN-UJI-01',
    nim: '2211831044',
    nama: 'Made Ayu Saraswati',
    prodi: 'Pendidikan Bahasa Inggris',
    fakultas: 'FBS',
    scores: [0, 0, 0, 0],
  },
  {
    id: -105,
    idKelompok: 'KKN-UJI-01',
    nim: '2212011033',
    nama: 'Komang Wahyu Sanjaya',
    prodi: 'Hukum',
    fakultas: 'FHIS',
    scores: [0, 0, 0, 0],
  },
  {
    id: -201,
    idKelompok: 'KKN-UJI-02',
    nim: '2315051004',
    nama: 'Ketut Sari',
    prodi: 'Pendidikan Teknik Informatika',
    fakultas: 'FTK',
    scores: [88, 90, 86, 88],
  },
  {
    id: -202,
    idKelompok: 'KKN-UJI-02',
    nim: '2315051012',
    nama: 'Putu Bagus Mahendra',
    prodi: 'Sistem Informasi',
    fakultas: 'FTK',
    scores: [85, 88, 86, 87],
  },
  {
    id: -203,
    idKelompok: 'KKN-UJI-02',
    nim: '2311031021',
    nama: 'Ni Luh Putu Intan',
    prodi: 'PGSD',
    fakultas: 'FIP',
    scores: [90, 88, 89, 89],
  },
];

export default function PenilaianKelompokUjian() {
  const [kelompokList, setKelompokList] = useState<KelompokUjianItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Desa/Kelompok ujian yang sedang dibuka untuk penilaian
  const [activeKelompokUjian, setActiveKelompokUjian] =
    useState<KelompokUjianItem | null>(null);

  // Data mahasiswa kelompok ujian
  const [mahasiswaUjianList, setMahasiswaUjianList] = useState<
    MahasiswaUjianItem[]
  >([]);

  const [savedScoresSnapshot, setSavedScoresSnapshot] = useState('[]');

  const loadData = useCallback(async () => {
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
      const allKelompok = klpRes?.data ?? [];
      const kelompoksWithMembers = allKelompok.filter(
        (k) => Array.isArray(k.anggota) && k.anggota.length > 0,
      );
      const matchedKelompoks =
        idDosen && kelompoksWithMembers.some((k) => k.id_dosen === idDosen)
          ? kelompoksWithMembers.filter((k) => k.id_dosen === idDosen)
          : kelompoksWithMembers;

      const pendaftaranIds = new Set((res.data ?? []).map((p) => p.id));
      const groupMap = new Map<
        string,
        { item: KelompokUjianItem; scores: number[] }
      >();
      const mhsRows: MahasiswaUjianItem[] = [];

      for (const klp of matchedKelompoks) {
        const grpId = String(klp.id);
        const ketua = klp.anggota.find((a) => a.is_ketua) ?? klp.anggota[0];
        const koordinatorText = ketua ? `${ketua.nama} (${ketua.nim})` : '-';

        const memberRows = await Promise.all(
          klp.anggota.map(async (anggota) => {
            const idPendaftaran = anggota.id_pendaftaran ?? 0;
            const hasReg = pendaftaranIds.has(idPendaftaran);
            const nilai = hasReg
              ? await penilaianService.getNilai(idPendaftaran).catch(() => null)
              : null;
            const nilaiItems = Array.isArray(nilai?.items) ? nilai.items : [];
            const ujianDetail = nilaiItems.filter(
              (n) => n.role_penilai === 'dosen_penguji',
            );
            const hasScores = ujianDetail.length > 0;
            const s0 = ujianDetail[0]?.nilai ?? 0;
            const s1 = ujianDetail[1]?.nilai ?? 0;
            const s2 = ujianDetail[2]?.nilai ?? 0;
            const s3 = ujianDetail[3]?.nilai ?? 0;
            const avg = hasScores
              ? ujianDetail.reduce((acc, n) => acc + n.nilai, 0) /
                ujianDetail.length
              : 0;

            mhsRows.push({
              id: idPendaftaran,
              idKelompok: grpId,
              nim: anggota.nim,
              nama: anggota.nama,
              prodi: anggota.prodi || '-',
              fakultas: anggota.fakultas || '-',
              scores: [s0, s1, s2, s3],
            });
            return avg;
          }),
        );

        const validAvgs = memberRows.filter((v) => v > 0);
        groupMap.set(grpId, {
          item: {
            id: klp.id,
            idKelompok: grpId,
            namaDesa: klp.desa || klp.nama_kelompok,
            namaKecamatan: klp.kecamatan || '-',
            namaKabupaten: klp.kabupaten || '-',
            koordinator: koordinatorText,
            jumlahMahasiswa: klp.anggota.length,
            statusUjian:
              validAvgs.length > 0 ? 'Sudah Dinilai' : 'Belum Dinilai',
            nilaiUjian:
              validAvgs.length > 0
                ? Math.round(
                    validAvgs.reduce((a, b) => a + b, 0) / validAvgs.length,
                  )
                : undefined,
          },
          scores: validAvgs,
        });
      }

      const liveGroups = Array.from(groupMap.values()).map((g) => g.item);
      if (liveGroups.length > 0) {
        setKelompokList(liveGroups);
        setMahasiswaUjianList(mhsRows);
        setSavedScoresSnapshot(JSON.stringify(mhsRows.map((m) => m.scores)));
        setDummyFallbackStatus(false);
      } else {
        setKelompokList(DUMMY_KELOMPOK_UJIAN);
        setMahasiswaUjianList(DUMMY_MAHASISWA_UJIAN);
        setSavedScoresSnapshot(
          JSON.stringify(DUMMY_MAHASISWA_UJIAN.map((m) => m.scores)),
        );
        setDummyFallbackStatus(true);
      }
    } catch {
      setKelompokList(DUMMY_KELOMPOK_UJIAN);
      setMahasiswaUjianList(DUMMY_MAHASISWA_UJIAN);
      setSavedScoresSnapshot(
        JSON.stringify(DUMMY_MAHASISWA_UJIAN.map((m) => m.scores)),
      );
      setDummyFallbackStatus(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return loadData();
    });
    return () => {
      active = false;
      setDummyFallbackStatus(false);
    };
  }, [loadData]);

  // Pagination Lembar Penilaian Ujian
  const [scoringPage, setScoringPage] = useState(1);
  const scoringPageSize = 5;

  // Notifikasi Sukses / Error Simpan
  const [notification, setNotification] = useState<string | null>(null);

  const minScore = 20;
  const maxScore = 100;

  // Mahasiswa yang terikat pada kelompok/desa terpilih
  const currentGroupStudents = useMemo(() => {
    if (!activeKelompokUjian) return [];
    return mahasiswaUjianList.filter(
      (m) => m.idKelompok === activeKelompokUjian.idKelompok,
    );
  }, [activeKelompokUjian, mahasiswaUjianList]);

  // Indikator Perubahan Belum Disimpan
  const currentScoresSnapshot = JSON.stringify(
    mahasiswaUjianList.map((m) => m.scores),
  );
  const hasUnsavedChanges = currentSnapshotChanged(
    currentScoresSnapshot,
    savedScoresSnapshot,
  );

  // Update nilai per aspek untuk mahasiswa tertentu
  const handleUpdateStudentScore = (
    studentId: number,
    aspectIndex: number,
    value: string,
  ) => {
    if (value !== '' && !/^\d{1,3}$/.test(value)) return;
    if (value !== '' && Number(value) > maxScore) return;

    setMahasiswaUjianList((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const newScores = [...s.scores];
        newScores[aspectIndex] =
          value === '' ? ('' as unknown as number) : Number(value);
        return { ...s, scores: newScores };
      }),
    );
  };

  // Simpan penilaian seminar hasil kelompok ujian
  const handleSaveAllScores = async () => {
    if (!activeKelompokUjian) return;

    // Validasi nilai mahasiswa pada kelompok yang sedang dinilai
    const hasInvalid = currentGroupStudents.some((s) =>
      s.scores.some(
        (sc) =>
          sc === ('' as unknown as number) ||
          !Number.isFinite(sc) ||
          sc < minScore ||
          sc > maxScore,
      ),
    );

    if (hasInvalid) {
      setNotification(
        'Periksa kembali nilai. Masukkan angka 20–100 pada setiap kolom aspek penilaian.',
      );
      return;
    }

    // Jika data dummy, simpan lokal saja
    if (activeKelompokUjian.id < 0) {
      const avgGroup = Math.round(
        currentGroupStudents.reduce(
          (acc, s) =>
            acc + (s.scores[0] + s.scores[1] + s.scores[2] + s.scores[3]) / 4,
          0,
        ) / Math.max(1, currentGroupStudents.length),
      );
      setKelompokList((prev) =>
        prev.map((k) =>
          k.id === activeKelompokUjian.id
            ? { ...k, statusUjian: 'Sudah Dinilai', nilaiUjian: avgGroup }
            : k,
        ),
      );
      setSavedScoresSnapshot(
        JSON.stringify(mahasiswaUjianList.map((m) => m.scores)),
      );
      setNotification(
        `Penilaian seminar hasil KKN Desa ${activeKelompokUjian.namaDesa} berhasil disimpan (mode dummy).`,
      );
      return;
    }

    try {
      for (const s of currentGroupStudents) {
        const formRes = await penilaianService
          .getFormPenilaian(s.id)
          .catch(() => null);
        if (!formRes || formRes.items.length === 0) continue;
        const avg = (s.scores[0] + s.scores[1] + s.scores[2] + s.scores[3]) / 4;
        await penilaianService.submitPenilaian(
          s.id,
          formRes.items.map((inst, idx) => ({
            id_instrumen: inst.id_instrumen,
            nilai: s.scores[idx] ?? Math.round(avg),
          })),
        );
      }
      await loadData();
      setNotification(
        `Penilaian seminar hasil KKN Desa ${activeKelompokUjian.namaDesa} berhasil disimpan ke server.`,
      );
    } catch (err) {
      setNotification(
        err instanceof ApiError
          ? err.message
          : 'Gagal menyimpan penilaian ujian kelompok.',
      );
    }
  };

  // Unduh Formulir Penilaian Kelompok Ujian
  const handleUnduhFormulir = (kel: KelompokUjianItem) => {
    const groupMembers = mahasiswaUjianList.filter(
      (m) => m.idKelompok === kel.idKelompok,
    );

    const membersText =
      groupMembers.length > 0
        ? groupMembers
            .map((m, i) => `${i + 1}. ${m.nim} - ${m.nama} (${m.prodi})`)
            .join('\n')
        : '1. Gede Arya Pratama (2215101099)\n2. Ketut Dwi Rahayu (2215101088)\n3. Putu Hendra Wijaya (2214101055)\n4. Made Ayu Saraswati (2211831044)\n5. Komang Wahyu Sanjaya (2212011033)';

    const content = `========================================================================
FORMULIR PENILAIAN UJIAN SEMINAR HASIL KKN
LEMBAGA PENELITIAN DAN PENGABDIAN KEPADA MASYARAKAT (LPPM)
UNIVERSITAS PENDIDIKAN GANESHA
========================================================================

A. INFORMASI KELOMPOK UJIAN
------------------------------------------------------------------------
Nama Desa Penugasan  : Desa ${kel.namaDesa}
Kecamatan            : ${kel.namaKecamatan}
Kabupaten            : ${kel.namaKabupaten}
ID Kelompok          : ${kel.idKelompok}
Koordinator Desa     : ${kel.koordinator}
Jumlah Mahasiswa     : ${kel.jumlahMahasiswa} Peserta
Status Penilaian     : ${kel.statusUjian}
Skor Ujian Seminar   : ${kel.nilaiUjian ?? '-'}

B. KETENTUAN ASPEK PENILAIAN SEMINAR HASIL
------------------------------------------------------------------------
1. Sistematika Presentasi (25%)        : Kejelasan alur & tata pemaparan materi
2. Penguasaan Materi & Capaian (25%)   : Penguasaan masalah & solusi terapan
3. Kebermanfaatan Luaran (25%)         : Dampak riil teknologi bagi warga
4. Tanya Jawab & Respon (25%)          : Ketepatan argumentasi & respon tim

C. DAFTAR ANGGOTA MAHASISWA KELOMPOK
------------------------------------------------------------------------
${membersText}

========================================================================
Tanggal Unduh : ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
Dosen Penguji : Dr. I Gede Wirawan, S.Kom., M.T.
NIP           : 198205142008121002
========================================================================
`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Formulir_Penilaian_Ujian_${kel.namaDesa.replace(/\s+/g, '_')}_Kelompok_${kel.idKelompok}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Filter daftar kelompok utama
  const filteredKelompok = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return kelompokList;

    return kelompokList.filter((item) =>
      [
        item.namaDesa,
        item.namaKecamatan,
        item.namaKabupaten,
        item.idKelompok,
      ].some((val) => val.toLowerCase().includes(keyword)),
    );
  }, [kelompokList, searchTerm]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredKelompok.length / itemsPerPage),
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedKelompok = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredKelompok.slice(start, start + itemsPerPage);
  }, [filteredKelompok, safePage, itemsPerPage]);

  // Pagination Lembar Penilaian Kelompok Ujian
  const scoringPageCount = Math.max(
    1,
    Math.ceil(currentGroupStudents.length / scoringPageSize),
  );
  const visibleGroupStudents = currentGroupStudents.slice(
    (scoringPage - 1) * scoringPageSize,
    scoringPage * scoringPageSize,
  );

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full space-y-5">
        {activeKelompokUjian ? (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => setActiveKelompokUjian(null)}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-[#DCE5F1] bg-white px-3.5 text-[11px] font-semibold text-[#52627A] shadow-xs transition hover:bg-slate-50"
              >
                <ArrowLeft size={14} />
                Kembali ke Daftar Kelompok Ujian
              </button>

              <button
                type="button"
                onClick={() => handleUnduhFormulir(activeKelompokUjian)}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-3.5 text-[11px] font-semibold text-[#3569F6] shadow-xs transition hover:bg-[#EEF4FF]"
                title="Unduh Formulir Penilaian Kelompok Ujian"
              >
                <Download size={14} />
                Unduh Formulir Kelompok
              </button>
            </div>

            <div>
              <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
                Penilaian Kelompok Ujian
              </h1>
              <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
                Desa {activeKelompokUjian.namaDesa}, Kecamatan{' '}
                {activeKelompokUjian.namaKecamatan},{' '}
                {activeKelompokUjian.namaKabupaten} · ID Kelompok:{' '}
                {activeKelompokUjian.idKelompok}.
              </p>
            </div>

            <section className="rounded-[10px] border border-[#B8CCFF] bg-white p-4 sm:p-5 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <Info size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="text-[13px] font-bold text-[#172943]">
                    Petunjuk Penilaian Kelompok Ujian Desa{' '}
                    {activeKelompokUjian.namaDesa}
                  </h2>

                  <p className="mt-1 text-[11px] leading-5 text-[#71819B]">
                    Masukkan nilai pada setiap aspek pengujian seminar hasil.
                    Nilai harus berada dalam rentang {minScore}–{maxScore} untuk
                    masing-masing mahasiswa kelompok ujian.
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {UJIAN_ASPECTS.map((aspect) => (
                      <div
                        key={aspect.name}
                        className="rounded-md border border-[#DCE7F8] bg-[#F8FAFD] p-2.5"
                      >
                        <p className="text-[10px] font-bold text-[#172943]">
                          {aspect.name}:
                        </p>
                        <p className="mt-0.5 text-[10px] leading-4 text-[#71819B]">
                          {aspect.description} — {aspect.weight}%
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 flex justify-end">
                    <span className="rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[9px] font-semibold text-[#3569F6]">
                      Rentang Skor: {minScore} s.d. {maxScore}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="overflow-visible rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="flex flex-col gap-2 border-b border-[#E8EEF7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div>
                  <h2 className="text-[13px] font-bold text-[#172943]">
                    Lembar Penilaian Mahasiswa Kelompok Ujian — Desa{' '}
                    {activeKelompokUjian.namaDesa}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-[#71819B]">
                    Koordinator: {activeKelompokUjian.koordinator} · Berikan
                    penilaian seminar hasil sesuai aspek.
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#71819B]">
                  <Users size={13} className="text-[#3569F6]" />
                  Total: {currentGroupStudents.length} Mahasiswa Kelompok Ujian
                </span>
              </div>

              <div className="overflow-x-auto hide-scrollbar">
                <table className="w-full min-w-237.5 border-collapse text-left">
                  <thead>
                    <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                      <th className="w-12 px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                        NO.
                      </th>
                      <th className="w-32 px-3 py-3 text-[9px] font-bold text-[#52627A]">
                        NIM
                      </th>
                      <th className="w-56 px-3 py-3 text-[9px] font-bold text-[#52627A]">
                        NAMA MAHASISWA
                      </th>
                      <th className="w-56 px-3 py-3 text-[9px] font-bold text-[#52627A]">
                        PRODI / FAKULTAS
                      </th>
                      {UJIAN_ASPECTS.map((aspect) => (
                        <th
                          key={aspect.name}
                          className="w-24 px-2 py-3 text-center text-[9px] font-bold text-[#52627A]"
                        >
                          <span className="block">
                            {aspect.name.toUpperCase()} ({aspect.weight}%)
                          </span>
                          <span className="mt-0.5 block text-[8px] font-normal text-[#71819B]">
                            {aspect.description.toUpperCase()}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {visibleGroupStudents.map((student, index) => (
                      <tr
                        key={student.id}
                        className="border-b border-[#EDF1F7] last:border-0 hover:bg-[#FCFDFF]"
                      >
                        <td className="px-3 py-3.5 text-center text-[10px] text-[#465670]">
                          {(scoringPage - 1) * scoringPageSize + index + 1}
                        </td>
                        <td className="px-3 py-3.5 text-[10px] font-bold text-[#3569F6]">
                          {student.nim}
                        </td>
                        <td className="px-3 py-3.5">
                          <p className="text-[10px] font-semibold text-[#172943]">
                            {student.nama}
                          </p>
                        </td>
                        <td className="px-3 py-3.5">
                          <p className="text-[10px] font-semibold text-[#273750]">
                            {student.prodi}
                          </p>
                          <p className="mt-0.5 text-[9px] text-[#8291A8]">
                            {student.fakultas}
                          </p>
                        </td>
                        {UJIAN_ASPECTS.map((aspect, aspectIndex) => (
                          <td
                            key={aspect.name}
                            className="px-2 py-3 text-center"
                          >
                            <input
                              type="number"
                              min={minScore}
                              max={maxScore}
                              step={1}
                              value={student.scores[aspectIndex] ?? ''}
                              aria-label={`Nilai ${aspect.name} ${student.nama}`}
                              onChange={(e) =>
                                handleUpdateStudentScore(
                                  student.id,
                                  aspectIndex,
                                  e.target.value,
                                )
                              }
                              className="h-8 w-14.5 rounded-md border border-[#B8CCFF] bg-white px-1.5 text-center text-[11px] font-semibold text-[#273750] outline-none transition focus:border-[#3569F6]"
                              placeholder="0"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}

                    {visibleGroupStudents.length === 0 && (
                      <tr>
                        <td
                          colSpan={4 + UJIAN_ASPECTS.length}
                          className="px-4 py-12 text-center text-[11px] text-[#71819B]"
                        >
                          Belum ada data mahasiswa untuk kelompok ini.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <p className="text-[10px] text-[#8291A8]">
                  <Info
                    size={12}
                    className="mr-1 inline-block text-[#3569F6]"
                  />
                  Nilai dapat diperbarui selama periode penilaian KKN
                  berlangsung.
                </p>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setScoringPage((current) => Math.max(1, current - 1))
                      }
                      disabled={scoringPage === 1}
                      aria-label="Halaman sebelumnya"
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
                    >
                      <ChevronLeft size={14} />
                    </button>

                    <span className="px-2 text-[10px] font-semibold text-[#52627A]">
                      {scoringPage} / {scoringPageCount}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setScoringPage((current) =>
                          Math.min(scoringPageCount, current + 1),
                        )
                      }
                      disabled={scoringPage === scoringPageCount}
                      aria-label="Halaman berikutnya"
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveAllScores}
                    className="inline-flex h-9 items-center justify-center rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4] gap-1.5"
                  >
                    <Check size={14} />
                    Simpan Penilaian
                  </button>
                </div>
              </div>
            </section>

            {hasUnsavedChanges && (
              <p className="text-[11px] font-medium text-amber-600">
                Ada perubahan nilai yang belum disimpan.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
                Penilaian Kelompok Ujian KKN
              </h1>
              <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
                Pengujian dan penilaian seminar hasil program kerja kelompok
                mahasiswa KKN di desa penugasan penguji.
              </p>
            </div>

            <div className="rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="px-4 pb-3 pt-4 sm:px-5">
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Data Kelompok KKN yang Diuji
                </h2>
                <p className="mt-1 text-[11px] text-[#71819B]">
                  Total {filteredKelompok.length} kelompok penugasan pengujian
                  seminar hasil.
                </p>
              </div>

              <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex h-9 min-w-0 max-w-130 flex-1 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
                  <Search size={15} className="shrink-0 text-[#8EA3C0]" />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Cari nama desa, kecamatan, atau kabupaten..."
                    className="w-full bg-transparent text-[11px] text-[#465670] outline-none placeholder:text-[#91A0B5]"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex h-9 items-center rounded-md border border-[#B8CCFF] bg-[#EEF4FF] px-3 text-[11px] font-semibold text-[#3569F6]">
                    {filteredKelompok.length} Kelompok Penugasan
                  </span>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-187.5 border-collapse text-left">
                  <thead>
                    <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                      <th className="w-14 px-4 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                        NO.
                      </th>
                      <th className="px-4 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                        NAMA DESA
                      </th>
                      <th className="w-56 px-4 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                        NAMA KECAMATAN
                      </th>
                      <th className="w-56 px-4 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                        NAMA KABUPATEN
                      </th>
                      <th className="w-64 px-4 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                        AKSI
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedKelompok.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-12 text-center text-[10px] text-[#71819B]"
                        >
                          Tidak ada kelompok KKN yang sesuai dengan pencarian.
                        </td>
                      </tr>
                    ) : (
                      paginatedKelompok.map((kel, idx) => (
                        <tr
                          key={kel.id}
                          className="border-b border-[#EDF1F7] transition hover:bg-[#FCFDFF] last:border-b-0"
                        >
                          <td className="px-4 py-3.5 text-center text-[10px] text-[#52627A]">
                            {(safePage - 1) * itemsPerPage + idx + 1}
                          </td>

                          <td className="px-4 py-3.5">
                            <span className="text-[10px] font-semibold text-[#172943]">
                              {kel.namaDesa}
                            </span>
                            <span className="ml-2 inline-flex items-center rounded bg-[#EEF4FF] px-1.5 py-0.5 text-[8.5px] font-semibold text-[#3569F6]">
                              ID {kel.idKelompok}
                            </span>
                            {kel.statusUjian === 'Sudah Dinilai' && (
                              <span className="ml-2 inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[8.5px] font-bold text-emerald-700">
                                Skor: {kel.nilaiUjian}
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3.5 text-[10px] font-medium text-[#273750]">
                            {kel.namaKecamatan}
                          </td>

                          <td className="px-4 py-3.5 text-[10px] font-medium text-[#273750]">
                            {kel.namaKabupaten}
                          </td>

                          <td className="px-4 py-3.5 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => setActiveKelompokUjian(kel)}
                                title="Lakukan Penilaian Kelompok Ujian"
                                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white shadow-xs transition hover:bg-[#2857E4]"
                              >
                                <Pencil size={12} />
                                Lakukan Penilaian
                              </button>

                              <button
                                type="button"
                                onClick={() => handleUnduhFormulir(kel)}
                                title="Unduh Formulir Penilaian Kelompok Ujian"
                                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                              >
                                <Download size={12} />
                                Unduh Formulir
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[10px] text-[#8291A8]">
                  Menampilkan{' '}
                  <span className="font-semibold text-[#52627A]">
                    {filteredKelompok.length > 0
                      ? (safePage - 1) * itemsPerPage + 1
                      : 0}
                    –
                    {Math.min(safePage * itemsPerPage, filteredKelompok.length)}
                  </span>{' '}
                  dari{' '}
                  <span className="font-semibold text-[#52627A]">
                    {filteredKelompok.length}
                  </span>{' '}
                  kelompok
                </p>

                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safePage === 1}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={14} />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setCurrentPage(num)}
                        className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                          safePage === num
                            ? 'bg-[#3569F6] text-white'
                            : 'border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC]'
                        }`}
                      >
                        {num}
                      </button>
                    ),
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={safePage === totalPages}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {notification && (
          <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 p-4">
            <div
              role="dialog"
              aria-modal="true"
              className="w-full max-w-sm overflow-hidden rounded-xl border border-[#DCE5F1] bg-white p-5 shadow-2xl"
            >
              <div
                className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full ${
                  notification.includes('berhasil')
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-amber-50 text-amber-600'
                }`}
              >
                {notification.includes('berhasil') ? (
                  <CheckCircle2 size={24} />
                ) : (
                  <Info size={24} />
                )}
              </div>

              <div className="mt-3 text-center">
                <h3 className="text-sm font-bold text-[#172943]">
                  {notification.includes('berhasil') ? 'Sukses' : 'Perhatian'}
                </h3>
                <p className="mt-1 text-[11px] leading-5 text-[#52627A]">
                  {notification}
                </p>
              </div>

              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setNotification(null)}
                  className="inline-flex h-8 items-center justify-center rounded-md bg-[#3569F6] px-5 text-[10px] font-semibold text-white shadow-xs transition hover:bg-[#2857E4]"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function currentSnapshotChanged(current: string, saved: string) {
  return current !== saved;
}
