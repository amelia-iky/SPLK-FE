import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, RefreshCw, Download, SlidersHorizontal, Users, Check, Eye, ChevronLeft, ChevronRight, X, Pencil, Settings } from 'lucide-react';
import {
  ApiError,
  akademikService,
  pendaftaranService,
  periodeService,
  tempatService,
  userService,
} from '../../../../services';

type MahasiswaMagang = {
  id: number;
  nama: string;
  prodi: string;
  nim: string;
  tempat: string;
  dosen: string;
  mentor: string;
  penguji: string;
  status: 'Lengkap' | 'Belum Lengkap';
  statusTempat:
    | 'Menunggu Persetujuan'
    | 'Disetujui'
    | 'Ditolak'
    | 'Belum Diajukan';
  statusDosen: 'Telah Ditetapkan' | 'Belum Ditentukan' | 'Menunggu Validasi';
  statusMentor: 'Ditetapkan' | 'Belum Ditetapkan';
  statusPenguji: 'Telah Ditetapkan' | 'Belum Ditentukan' | 'Menunggu Validasi';
};

const inputClass =
  'h-9 rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] text-[#354760] outline-none transition focus:border-[#3569F6] focus:ring-2 focus:ring-blue-100';

const PENETAPAN_STORAGE_KEY = 'splk-operator-magang-penetapan-status';

type PenetapanMap = {
  tempat: Record<number, 'Disetujui' | 'Ditolak'>;
  dosen: Record<number, boolean>;
  penguji: Record<number, boolean>;
};

function readPenetapanMap(): PenetapanMap {
  try {
    const raw = localStorage.getItem(PENETAPAN_STORAGE_KEY);
    if (!raw) return { tempat: {}, dosen: {}, penguji: {} };
    const parsed = JSON.parse(raw) as Partial<PenetapanMap>;
    return {
      tempat: parsed.tempat && typeof parsed.tempat === 'object' ? parsed.tempat : {},
      dosen: parsed.dosen && typeof parsed.dosen === 'object' ? parsed.dosen : {},
      penguji: parsed.penguji && typeof parsed.penguji === 'object' ? parsed.penguji : {},
    };
  } catch {
    return { tempat: {}, dosen: {}, penguji: {} };
  }
}

function savePenetapanStatus(ids: number[], type: 'dosen' | 'penguji') {
  const current = readPenetapanMap();
  for (const id of ids) {
    current[type][id] = true;
  }
  localStorage.setItem(PENETAPAN_STORAGE_KEY, JSON.stringify(current));
}

function saveTempatDecision(id: number, decision: 'Disetujui' | 'Ditolak') {
  const current = readPenetapanMap();
  current.tempat[id] = decision;
  localStorage.setItem(PENETAPAN_STORAGE_KEY, JSON.stringify(current));
}

export default function ManajemenMagang() {
  const navigate = useNavigate();
  const [data, setData] = useState<MahasiswaMagang[]>([]);
  const [periodeOptions, setPeriodeOptions] = useState<string[]>([]);
  const [prodiOptions, setProdiOptions] = useState<string[]>([]);
  const [dosenOptions, setDosenOptions] = useState<Array<{ id: number; nama: string }>>([]);
  const [tempatOptions, setTempatOptions] = useState<Array<{ id: number; nama: string }>>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [search, setSearch] = useState('');
  const [periode, setPeriode] = useState('');
  const [prodi, setProdi] = useState('');
  const [appliedProdi, setAppliedProdi] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(6);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!notice) return;
    const timeoutId = window.setTimeout(() => setNotice(''), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);
  const [syncCount, setSyncCount] = useState(0);

  const fetchManajemen = useCallback(async (notifyOnDone = false) => {
    try {
      const [daftarRes, periodeRes, prodiRes, dosenRes, tempatRes] = await Promise.all([
        pendaftaranService.list({ jenis_program: 'magang', limit: 100 }),
        periodeService.list({ jenis_program: 'magang', limit: 50 }),
        akademikService.listProgramStudi(),
        userService.admin.listDosen({ limit: 100 }).catch(() => null),
        tempatService.list({ jenis_program: 'magang', limit: 100 }).catch(() => null),
      ]);

      setPeriodeOptions(periodeRes.data.map((p) => p.nama));
      setProdiOptions(prodiRes.data.map((p) => p.nama));
      if (dosenRes) {
        setDosenOptions(
          dosenRes.data
            .map((d) => ({
              id: d.id,
              nama: String(
                (d as { nama?: string; nama_lengkap?: string }).nama ||
                  d.nama_lengkap ||
                  '',
              ).trim(),
            }))
            .filter((d) => d.nama.length > 0),
        );
      }
      if (tempatRes) {
        setTempatOptions(
          tempatRes.data.map((t) => ({
            id: t.id,
            nama: t.nama,
          })),
        );
      }

      const details = await Promise.all(
        daftarRes.data.map((item) =>
          pendaftaranService.getById(item.id).catch(() => null),
        ),
      );

      const savedPenetapan = readPenetapanMap();
      setData(
        daftarRes.data.map((item, idx) => {
          const d = details[idx];
          const submittedTempat = d?.tempat_program?.nama || '';
          const savedTempat = savedPenetapan.tempat[item.id];
          const statusTempat: MahasiswaMagang['statusTempat'] =
            savedTempat === 'Disetujui' || savedTempat === 'Ditolak'
              ? savedTempat
              : submittedTempat
                ? 'Menunggu Persetujuan'
                : 'Belum Diajukan';
          const isDosenDitetapkan = Boolean(savedPenetapan.dosen[item.id]);
          const hasMentor = Boolean(d?.pembimbing_lapangan?.nama);
          const isPengujiDitetapkan = Boolean(savedPenetapan.penguji[item.id]);
          return {
            id: item.id,
            nama: d?.mahasiswa.nama || item.nama_mahasiswa,
            prodi: d?.mahasiswa.prodi || '-',
            nim: d?.mahasiswa.nim || item.nim_mahasiswa,
            tempat: submittedTempat || 'Belum diajukan',
            dosen: isDosenDitetapkan ? (d?.dosen_pembimbing?.nama || 'Belum ditentukan') : 'Belum ditentukan',
            mentor: d?.pembimbing_lapangan?.nama || 'Belum dipilih',
            penguji: isPengujiDitetapkan ? (d?.dosen_penguji?.nama || 'Belum ditentukan') : 'Belum ditentukan',
            statusTempat,
            statusDosen: isDosenDitetapkan ? 'Telah Ditetapkan' : 'Belum Ditentukan',
            statusMentor: hasMentor ? 'Ditetapkan' : 'Belum Ditetapkan',
            statusPenguji: isPengujiDitetapkan ? 'Telah Ditetapkan' : 'Belum Ditentukan',
            status:
              statusTempat === 'Disetujui' && isDosenDitetapkan && isPengujiDitetapkan
                ? 'Lengkap'
                : 'Belum Lengkap',
          };
        }),
      );

      if (notifyOnDone) {
        setSyncCount((count) => count + 1);
        setNotice('Data manajemen magang berhasil disinkronkan dari server.');
      }
    } catch (err) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : 'Gagal memuat data manajemen magang dari server.',
      );
    }
  }, []);

  useEffect(() => {
    void fetchManajemen(false);
  }, [fetchManajemen]);
  const [showAttributes, setShowAttributes] = useState(false);
  const [actionTarget, setActionTarget] = useState<MahasiswaMagang | null>(
    null,
  );
  const [actionType, setActionType] = useState<
    'tempat' | 'dosen' | 'penguji' | 'detail' | null
  >(null);
  const [formTempat, setFormTempat] = useState('');
  const [formAlamat, setFormAlamat] = useState('');
  const [formDosen, setFormDosen] = useState('');
  const [selectedDosenId, setSelectedDosenId] = useState<number | null>(null);
  const [formBulkDosen, setFormBulkDosen] = useState('');
  const [selectedBulkDosenId, setSelectedBulkDosenId] = useState<number | null>(null);
  const [formBulkPenguji, setFormBulkPenguji] = useState('');
  const [selectedBulkPengujiId, setSelectedBulkPengujiId] = useState<number | null>(null);
  const [modalError, setModalError] = useState('');

  const handleSetujuiTempat = async (item: MahasiswaMagang, customName?: string) => {
    const targetName = (customName ?? item.tempat).trim();
    if (!targetName || targetName === 'Belum diajukan') {
      setNotice('Mahasiswa belum mengajukan tempat magang.');
      return;
    }
    let tempat = tempatOptions.find(
      (t) => t.nama.toLowerCase() === targetName.toLowerCase(),
    );
    if (!tempat) {
      const created = await tempatService.admin.create({
        nama: targetName,
        jenis_program: 'magang',
        alamat: formAlamat.trim() || '-',
      });
      tempat = { id: created.id, nama: created.nama };
    }
    await pendaftaranService.admin.setPenempatan(item.id, {
      id_tempat_program: tempat.id,
      id_pembimbing_lapangan: 0,
    });
    saveTempatDecision(item.id, 'Disetujui');
    setData((current) =>
      current.map((row) =>
        row.id === item.id
          ? { ...row, tempat: tempat.nama, statusTempat: 'Disetujui' }
          : row,
      ),
    );
    setNotice(`Pengajuan tempat magang ${item.nama} disetujui.`);
  };

  const handleTolakTempat = (item: MahasiswaMagang) => {
    saveTempatDecision(item.id, 'Ditolak');
    setData((current) =>
      current.map((row) =>
        row.id === item.id ? { ...row, statusTempat: 'Ditolak' } : row,
      ),
    );
    setNotice(`Pengajuan tempat magang ${item.nama} ditolak.`);
  };

  const filteredData = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data.filter((item) => {
      const matchesSearch =
        !query ||
        item.nama.toLowerCase().includes(query) ||
        item.nim.toLowerCase().includes(query);
      const matchesProdi =
        appliedProdi === 'Sistem Informasi (S1)'
          ? item.prodi === 'Sistem Informasi'
          : true;
      return matchesSearch && matchesProdi;
    });
  }, [data, search, appliedProdi]);

  const pageCount = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visibleData = filteredData.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );
  const allVisibleSelected =
    visibleData.length > 0 &&
    visibleData.every((item) => selectedIds.includes(item.id));

  const toggleOne = (id: number) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const toggleVisible = () => {
    setSelectedIds((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleData.some((item) => item.id === id))
        : [...new Set([...current, ...visibleData.map((item) => item.id)])],
    );
  };

  const handleSync = () => {
    void fetchManajemen(true);
  };

  const handleExport = () => {
    const rows = [
      [
        'No',
        'Mahasiswa',
        'NIM',
        'Tempat Magang',
        'Dosen Pembimbing',
        'Mentor',
        'Dosen Penguji',
        'Status Tempat Magang',
        'Status Dosen Pembimbing',
        'Status Mentor',
        'Status Dosen Penguji',
        'Status Kelengkapan',
      ],
      ...filteredData.map((item, index) => [
        String(index + 1),
        item.nama,
        item.nim,
        item.tempat,
        item.dosen,
        item.mentor,
        item.penguji,
        item.statusTempat,
        item.statusDosen,
        item.statusMentor,
        item.statusPenguji,
        item.status,
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(','),
      )
      .join('\r\n');
    const url = URL.createObjectURL(
      new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'laporan-manajemen-magang.csv';
    link.click();
    URL.revokeObjectURL(url);
    setNotice('Laporan berhasil diekspor.');
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 font-sans text-[#24334D] sm:p-6 lg:p-7">
      <div className="w-full">
        {/* Judul halaman: konsisten dengan halaman admin lainnya */}
        <header className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Manajemen Magang
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola peserta Magang dan pantau status tempat magang serta
            kelengkapan pendamping.
          </p>
        </header>

        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="fixed right-5 top-20 z-[100] flex w-[326px] max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
          >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check size={19} strokeWidth={2} />
            </span>
            <div className="min-w-0 flex-1 pr-1">
              <p className="text-[12px] font-semibold text-[#172943]">
                Pemberitahuan
              </p>
              <p className="mt-1 text-[11px] leading-4 text-[#71819B]">
                {notice}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Tutup pemberitahuan"
              className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Card filter periode, prodi, dan aksi laporan */}
        <section className="mb-4 rounded-[10px] border-[1.5px] border-[#B8CCFF] bg-white p-4 shadow-[0_3px_7px_rgba(31,52,80,0.08)]">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block min-w-0 w-full text-[10px] font-semibold text-[#52627A]">
                Periode Magang
                <select
                  value={periode}
                  onChange={(event) => setPeriode(event.target.value)}
                  className={`${inputClass} mt-1.5 w-full`}
                >
                  <option value="" disabled>
                    Pilih Periode Magang
                  </option>
                  {periodeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block min-w-0 w-full text-[10px] font-semibold text-[#52627A]">
                Program Studi
                <select
                  value={prodi}
                  onChange={(event) => {
                    setProdi(event.target.value);
                    setAppliedProdi(event.target.value);
                    setPage(1);
                  }}
                  className={`${inputClass} mt-1.5 w-full`}
                >
                  <option value="">Pilih Program Studi</option>
                  {prodiOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2 lg:justify-end">
              <button
                type="button"
                onClick={handleSync}
                title="Sinkronisasi data"
                aria-label="Sinkronisasi data"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] text-[#52627A] transition hover:bg-blue-50 hover:text-[#3569F6]"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>
        </section>

        {/* Card daftar mahasiswa: judul, pencarian, aksi, dan tabel dalam satu card */}
        <section className="overflow-hidden rounded-[10px] border-[1.5px] border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.04)]">
          <div className="border-b border-[#E8EEF7] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[12px] font-semibold text-[#172943]">
                Daftar Mahasiswa &amp; Penetapan
              </h2>
              <span className="rounded-full bg-[#EEF4FF] px-2 py-0.5 text-[9px] font-medium text-[#3569F6]">
                {filteredData.length} mahasiswa
              </span>
            </div>
            <p className="mt-1 text-[10px] text-[#71819B]">
              Daftar mahasiswa beserta status tempat magang, dosen pembimbing,
              mentor, dan dosen penguji.
            </p>
          </div>
          <div className="border-b border-[#E8EEF7] p-4">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
              <div className="relative min-w-0 w-full xl:max-w-[550px]">
                <div className="flex h-10 min-w-0 w-full items-center gap-3 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
                  <Search size={16} className="shrink-0 text-[#8EA3C0]" />
                  <input
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPage(1);
                    }}
                    placeholder="Cari nama mahasiswa / NIM..."
                    className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 xl:ml-auto xl:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (selectedIds.length === 0) {
                      setNotice(
                        'Pilih minimal satu mahasiswa terlebih dahulu.',
                      );
                      return;
                    }
                    navigate('/admin/magang/set-mahasiswa', {
                      state: {
                        selectedIds,
                        selectedStudents: data.filter((item) =>
                          selectedIds.includes(item.id),
                        ),
                      },
                    });
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2457DF]"
                >
                  <Users size={13} />
                  Set Mahasiswa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedIds.length === 0) {
                      setNotice(
                        'Pilih minimal satu mahasiswa melalui checkbox terlebih dahulu sebelum Set Atribut.',
                      );
                      return;
                    }
                    setFormBulkDosen('');
                    setSelectedBulkDosenId(null);
                    setFormBulkPenguji('');
                    setSelectedBulkPengujiId(null);
                    setShowAttributes(true);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2457DF]"
                >
                  <SlidersHorizontal size={13} />
                  Set Atribut
                </button>
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2457DF]"
                >
                  <Download size={13} />
                  Export Laporan
                </button>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[#71819B]">
                  {selectedIds.length} mahasiswa dipilih
                </span>
                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    className="text-[10px] text-[#8291A8] hover:text-[#3569F6]"
                  >
                    Batalkan pilihan
                  </button>
                )}
              </div>
              <span className="text-[10px] text-[#8291A8]">
                {filteredData.length} mahasiswa
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1450px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E8EEF7] bg-[#EEF4FF]">
                  <th className="w-10 px-3 py-3">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleVisible}
                      aria-label="Pilih semua mahasiswa yang terlihat"
                      className="h-3 w-3 accent-[#3569F6]"
                    />
                  </th>
                  {[
                    'NO.',
                    'MAHASISWA',
                    'NIM',
                    'TEMPAT MAGANG',
                    'DOSEN PEMBIMBING',
                    'DOSEN PENGUJI',
                    'MENTOR LAPANGAN',
                    'STATUS',
                    'AKSI',
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleData.length ? (
                  visibleData.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#FCFDFF]"
                    >
                      <td className="px-3 py-3.5">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(item.id)}
                          onChange={() => toggleOne(item.id)}
                          aria-label={`Pilih ${item.nama}`}
                          className="h-3 w-3 accent-[#3569F6]"
                        />
                      </td>
                      <td className="px-3 py-3.5 text-[10px] text-[#465670]">
                        {(safePage - 1) * pageSize + index + 1}
                      </td>
                      <td className="max-w-[175px] px-3 py-3.5">
                        <p className="text-[10px] font-semibold leading-4 text-[#273750]">
                          {item.nama}
                        </p>
                        <p className="mt-0.5 text-[9px] text-[#8291A8]">
                          {item.prodi}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 text-[10px] text-[#465670]">
                        {item.nim}
                      </td>
                      <td className="max-w-[190px] px-3 py-3.5">
                        <p className="text-[10px] leading-4 text-[#465670]">
                          {item.tempat}
                        </p>
                        <span
                          className={`mt-1 inline-flex rounded-full px-2 py-1 text-[9px] font-medium ${
                            item.statusTempat === 'Disetujui'
                              ? 'bg-emerald-50 text-emerald-700'
                              : item.statusTempat === 'Ditolak'
                                ? 'bg-red-50 text-red-600'
                                : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {item.statusTempat}
                        </span>
                        {item.statusTempat === 'Menunggu Persetujuan' && (
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                void handleSetujuiTempat(item).catch((err) =>
                                  setNotice(
                                    err instanceof ApiError
                                      ? err.message
                                      : 'Gagal menyetujui pengajuan tempat.',
                                  ),
                                );
                              }}
                              className="rounded-md bg-[#3569F6] px-2.5 py-1.5 text-[9px] font-semibold text-white transition hover:bg-[#2857E4]"
                            >
                              Setujui
                            </button>
                            <button
                              type="button"
                              onClick={() => handleTolakTempat(item)}
                              className="rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-[9px] font-semibold text-red-600 transition hover:bg-red-50"
                            >
                              Tolak
                            </button>
                          </div>
                        )}
                        {(item.statusTempat === 'Disetujui' || item.statusTempat === 'Ditolak') && (
                          <button
                            type="button"
                            onClick={() => {
                              setModalError('');
                              setActionTarget(item);
                              setActionType('tempat');
                              setFormTempat(
                                item.tempat === 'Belum diajukan' ? '' : item.tempat,
                              );
                              setFormAlamat('');
                            }}
                            className={`mt-2 block w-fit rounded-md border px-2 py-1.5 text-[9px] font-semibold transition ${
                              item.statusTempat === 'Disetujui'
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'border-red-200 bg-white text-red-600 hover:bg-red-50'
                            }`}
                          >
                            Ubah
                          </button>
                        )}
                      </td>
                      <td className="max-w-[190px] px-3 py-3.5">
                        <p className="text-[10px] leading-4 text-[#465670]">
                          {item.dosen || 'Belum ditentukan'}
                        </p>
                        <span
                          className={`mt-1 inline-flex rounded-full px-2 py-1 text-[9px] font-medium ${item.statusDosen === 'Telah Ditetapkan' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}
                        >
                          {item.statusDosen}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (item.statusTempat !== 'Disetujui') {
                              setNotice(
                                'Setujui pengajuan tempat magang terlebih dahulu sebelum menetapkan dosen pembimbing.',
                              );
                              return;
                            }
                            setModalError('');
                            setActionTarget(item);
                            setActionType('dosen');
                            const initialDosen =
                              item.dosen === 'Belum ditentukan'
                                ? ''
                                : item.dosen;
                            setFormDosen(initialDosen);
                            setSelectedDosenId(
                              dosenOptions.find(
                                (d) =>
                                  d.nama.toLowerCase() ===
                                  initialDosen.toLowerCase(),
                              )?.id ?? null,
                            );
                          }}
                          className={`mt-2 block w-fit rounded-md border px-2 py-1.5 text-[9px] font-semibold transition ${
                            item.statusDosen === 'Telah Ditetapkan'
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'border-[#B8CCFF] bg-white text-[#3569F6] hover:bg-[#EEF4FF]'
                          }`}
                        >
                          {item.statusDosen === 'Telah Ditetapkan'
                            ? 'Ubah'
                            : 'Tetapkan'}
                        </button>
                      </td>
                      <td className="max-w-[170px] px-3 py-3.5">
                        <p className="text-[10px] leading-4 text-[#465670]">
                          {item.penguji}
                        </p>
                        <span
                          className={`mt-1 inline-flex rounded-full px-2 py-1 text-[9px] font-medium ${item.statusPenguji === 'Telah Ditetapkan' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}
                        >
                          {item.statusPenguji}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (item.statusTempat !== 'Disetujui') {
                              setNotice(
                                'Setujui pengajuan tempat magang terlebih dahulu sebelum menetapkan dosen penguji.',
                              );
                              return;
                            }
                            setModalError('');
                            setActionTarget(item);
                            setActionType('penguji');
                            const initialPenguji =
                              item.penguji === 'Belum ditentukan'
                                ? ''
                                : item.penguji;
                            setFormDosen(initialPenguji);
                            setSelectedDosenId(
                              dosenOptions.find(
                                (d) =>
                                  d.nama.toLowerCase() ===
                                  initialPenguji.toLowerCase(),
                              )?.id ?? null,
                            );
                          }}
                          className={`mt-2 block w-fit rounded-md border px-2 py-1.5 text-[9px] font-semibold transition ${
                            item.statusPenguji === 'Telah Ditetapkan'
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'border-[#B8CCFF] bg-white text-[#3569F6] hover:bg-[#EEF4FF]'
                          }`}
                        >
                          {item.statusPenguji === 'Telah Ditetapkan'
                            ? 'Ubah'
                            : 'Tetapkan'}
                        </button>
                      </td>
                      <td className="max-w-[190px] px-3 py-3.5">
                        <p className="text-[10px] leading-4 text-[#465670]">
                          {item.mentor || 'Belum dipilih'}
                        </p>
                        <span
                          className={`mt-1 inline-flex rounded-full px-2 py-1 text-[9px] font-medium ${item.statusMentor === 'Ditetapkan' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
                        >
                          {item.statusMentor}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 text-[9px] font-medium ${item.status === 'Lengkap' ? 'text-emerald-600' : 'text-amber-600'}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${item.status === 'Lengkap' ? 'bg-emerald-500' : 'bg-amber-500'}`}
                          />
                          {item.status}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <button
                          type="button"
                          title="Lihat ringkasan mahasiswa"
                          onClick={() => {
                            setActionTarget(item);
                            setActionType('detail');
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-[#E1E8F2] px-2 py-1.5 text-[9px] font-medium text-[#52627A] hover:bg-slate-50"
                        >
                          <Eye size={12} /> Detail
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-4 py-12 text-center text-[11px] text-[#8291A8]"
                    >
                      Tidak ada data mahasiswa yang sesuai dengan pencarian.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#71819B]">
              Menampilkan{' '}
              <strong className="font-semibold text-[#354760]">
                {filteredData.length ? (safePage - 1) * pageSize + 1 : 0}-
                {Math.min(safePage * pageSize, filteredData.length)}
              </strong>{' '}
              dari{' '}
              <strong className="font-semibold text-[#354760]">
                {filteredData.length}
              </strong>{' '}
              mahasiswa
              {syncCount > 0 && (
                <span className="ml-2 text-[#94A2B6]">
                  · Sinkronisasi {syncCount}x
                </span>
              )}
            </p>
            <div className="flex items-center justify-end gap-1">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E1E8F2] text-[#8291A8] hover:bg-blue-50 disabled:opacity-40"
                aria-label="Halaman sebelumnya"
              >
                <ChevronLeft size={13} />
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map(
                (pageNumber) => (
                  <button
                    type="button"
                    key={pageNumber}
                    onClick={() => setPage(pageNumber)}
                    className={`flex h-7 min-w-7 items-center justify-center rounded-md border px-2 text-[10px] ${safePage === pageNumber ? 'border-[#3569F6] bg-[#3569F6] font-semibold text-white' : 'border-[#E1E8F2] text-[#71819B] hover:bg-blue-50'}`}
                  >
                    {pageNumber}
                  </button>
                ),
              )}
              <button
                type="button"
                disabled={safePage === pageCount}
                onClick={() =>
                  setPage((current) => Math.min(pageCount, current + 1))
                }
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E1E8F2] text-[#8291A8] hover:bg-blue-50 disabled:opacity-40"
                aria-label="Halaman berikutnya"
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </section>

        {/* Modal aksi admin */}
        {actionTarget && actionType && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#14233A]/45 p-4">
            <div className="w-full max-w-lg overflow-visible rounded-xl bg-white shadow-2xl">
              <div className="flex items-start justify-between border-b border-[#E8EEF7] px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <Pencil size={17} />
                  </div>
                <div>
                  <h2 className="text-[15px] font-bold text-[#172943]">
                    {actionType === 'tempat'
                      ? 'Validasi Tempat Magang'
                      : actionType === 'dosen'
                        ? 'Penetapan Dosen Pembimbing'
                        : actionType === 'penguji'
                          ? 'Penetapan Dosen Penguji'
                          : 'Detail Pendamping Mahasiswa'}
                  </h2>
                  <p className="mt-1 text-[11px] text-[#71819B]">
                    {actionTarget.nama} · {actionTarget.nim}
                  </p>
                </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActionTarget(null);
                    setActionType(null);
                  }}
                  aria-label="Tutup"
                  className="rounded-md p-1 text-[#8291A8] hover:bg-slate-100"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-4 p-5">
                {actionType === 'tempat' && (
                  <>
                    <div
                      className={`rounded-md px-3 py-2 text-[11px] font-medium ${actionTarget.statusTempat === 'Disetujui' ? 'bg-emerald-50 text-emerald-700' : actionTarget.statusTempat === 'Ditolak' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}
                    >
                      Status saat ini: {actionTarget.statusTempat}
                      {actionTarget.statusTempat === 'Disetujui' && (
                        <p className="mt-1 font-normal">
                          Pengajuan ini sudah disetujui. Kamu bisa memperbaiki
                          data instansi; status persetujuan tetap dipertahankan
                          saat menyimpan perubahan.
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-[#52627A]">
                        Nama tempat magang
                      </label>
                      <input
                        value={formTempat}
                        onChange={(e) => setFormTempat(e.target.value)}
                        className={`${inputClass} mt-1.5 w-full`}
                        placeholder="Masukkan nama instansi"
                      />
                    </div>

                    <p className="text-[10px] text-[#71819B]">
                      Nama tempat sudah diisi oleh mahasiswa. Periksa atau
                      koreksi nama tersebut, lalu pilih Setujui Pengajuan atau
                      Tolak. Nama tempat wajib terisi.
                    </p>
                  </>
                )}
                {(actionType === 'dosen' || actionType === 'penguji') && (
                  <>
                    <div>
                      <label className="text-[11px] font-semibold text-[#52627A]">
                        Pilih dosen
                      </label>
                      <DosenAutocomplete
                        value={formDosen}
                        selectedId={selectedDosenId}
                        options={dosenOptions}
                        placeholder="Ketik minimal 1 huruf untuk mencari nama dosen..."
                        className={`${inputClass} mt-1.5 w-full`}
                        onChange={(val, id) => {
                          setFormDosen(val);
                          setSelectedDosenId(id);
                        }}
                      />
                    </div>
                    <p className="text-[10px] text-[#71819B]">
                      Pilih dosen dari data master dosen backend.
                    </p>
                  </>
                )}
                {actionType === 'detail' && (
                  <div className="space-y-3 text-[11px]">
                    <p>
                      <span className="font-semibold">Tempat magang:</span>{' '}
                      {actionTarget.tempat} — {actionTarget.statusTempat}
                    </p>
                    <p>
                      <span className="font-semibold">Dosen pembimbing:</span>{' '}
                      {actionTarget.dosen} — {actionTarget.statusDosen}
                    </p>
                    <p>
                      <span className="font-semibold">Mentor lapangan:</span>{' '}
                      {actionTarget.mentor} — {actionTarget.statusMentor}
                    </p>
                    <p>
                      <span className="font-semibold">Dosen penguji:</span>{' '}
                      {actionTarget.penguji} — {actionTarget.statusPenguji}
                    </p>
                    <p className="rounded-md bg-amber-50 p-3 text-amber-800">
                      Admin tidak mengelola pemilihan atau verifikasi email
                      mentor dari halaman ini. Mahasiswa memilih mentor dan
                      memasukkan kode yang diterima mentor. Admin hanya melihat
                      apakah mentor sudah ditetapkan.
                    </p>
                  </div>
                )}
              </div>
              {modalError && (
                <div className="mx-5 mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
                  {modalError}
                </div>
              )}
              <div className="flex flex-wrap justify-end gap-2 border-t border-[#E8EEF7] px-5 py-3">
                <button
                  type="button"
                  onClick={() => {
                    setActionTarget(null);
                    setActionType(null);
                  }}
                  className="h-9 rounded-md border border-[#E1E8F2] px-3 text-[11px] font-medium text-[#71819B]"
                >
                  Batal
                </button>
                {actionType === 'tempat' && (
                  <>
                    {actionTarget.statusTempat !== 'Ditolak' && (
                      <button
                        type="button"
                        onClick={() => {
                          handleTolakTempat(actionTarget);
                          setActionTarget(null);
                          setActionType(null);
                        }}
                        className="h-9 rounded-md border border-red-200 px-3 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                      >
                        Tolak
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        if (!formTempat.trim()) {
                          setModalError('Nama tempat magang harus diisi.');
                          return;
                        }
                        setModalError('');
                        try {
                          await handleSetujuiTempat(actionTarget, formTempat);
                          await fetchManajemen(false);
                          setActionTarget(null);
                          setActionType(null);
                        } catch (err) {
                          const msg =
                            err instanceof ApiError
                              ? err.message
                              : 'Gagal menyetujui tempat magang.';
                          setModalError(msg);
                          setNotice(msg);
                        }
                      }}
                      className="h-9 rounded-md bg-[#3569F6] px-3 text-[11px] font-semibold text-white hover:bg-[#2857E4]"
                    >
                      Setujui
                    </button>
                  </>
                )}
                {(actionType === 'dosen' || actionType === 'penguji') && (
                  <button
                    type="button"
                    onClick={async () => {
                      const trimmed = formDosen.trim();
                      if (!trimmed) {
                        setModalError('Pilih dosen terlebih dahulu.');
                        return;
                      }
                      const lower = trimmed.toLowerCase();
                      const matched =
                        (selectedDosenId !== null
                          ? dosenOptions.find(
                              (d) =>
                                d.id === selectedDosenId &&
                                d.nama.toLowerCase() === lower,
                            )
                          : undefined) ??
                        dosenOptions.find(
                          (d) => d.nama.toLowerCase() === lower,
                        );
                      if (!matched) {
                        setModalError(
                          'Pilih nama dosen dari daftar autocomplete yang tersedia.',
                        );
                        return;
                      }
                      setModalError('');
                      try {
                        if (actionType === 'dosen') {
                          await pendaftaranService.setDosenPembimbing(
                            actionTarget.id,
                            matched.id,
                          );
                        } else {
                          await pendaftaranService.admin.setDosenPenguji(
                            actionTarget.id,
                            matched.id,
                          );
                        }
                        savePenetapanStatus([actionTarget.id], actionType);
                        setData((current) =>
                          current.map((row) =>
                            row.id === actionTarget.id
                              ? actionType === 'dosen'
                                ? {
                                    ...row,
                                    dosen: matched.nama,
                                    statusDosen: 'Telah Ditetapkan',
                                  }
                                : {
                                    ...row,
                                    penguji: matched.nama,
                                    statusPenguji: 'Telah Ditetapkan',
                                  }
                              : row,
                          ),
                        );
                        await fetchManajemen(false);
                        setNotice(
                          `${actionType === 'dosen' ? 'Dosen pembimbing' : 'Dosen penguji'} untuk ${actionTarget.nama} berhasil ditetapkan.`,
                        );
                        setActionTarget(null);
                        setActionType(null);
                      } catch (err) {
                        const msg =
                          err instanceof ApiError
                            ? err.message
                            : 'Gagal menetapkan dosen.';
                        setModalError(msg);
                        setNotice(msg);
                      }
                    }}
                    className="h-9 rounded-md bg-[#3569F6] px-3 text-[11px] font-semibold text-white hover:bg-[#2857E4]"
                  >
                    Simpan Penetapan
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Modal set atribut untuk penetapan massal mahasiswa terpilih */}
        {showAttributes && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#14233A]/45 p-4">
            <div className="w-full max-w-3xl overflow-visible rounded-xl bg-white shadow-2xl">
              <div className="flex items-start justify-between border-b border-[#E8EEF7] px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <Settings size={17} />
                  </div>
                <div>
                  <h2 className="text-[15px] font-bold text-[#172943]">
                    Set Atribut Mahasiswa
                  </h2>
                  <p className="mt-1 text-[11px] text-[#71819B]">
                    Tetapkan dosen pembimbing dan dosen penguji untuk{' '}
                    {selectedIds.length} mahasiswa yang dipilih.
                  </p>
                </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAttributes(false)}
                  aria-label="Tutup modal"
                  className="rounded-md p-1 text-[#8291A8] hover:bg-slate-100"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-5 p-5">
                <div className="rounded-md border border-[#B8CCFF] bg-[#EEF4FF] px-3 py-2.5 text-[11px] text-[#354760]">
                  <strong>{selectedIds.length} mahasiswa dipilih.</strong> Isian
                  yang disimpan akan diterapkan ke seluruh mahasiswa yang
                  dicentang, jadi tidak perlu mengatur satu per satu.
                </div>
                <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center">
                  <label
                    htmlFor="bulk-pembimbing"
                    className="text-[11px] font-medium text-[#354760]"
                  >
                    Pembimbing
                  </label>
                  <DosenAutocomplete
                    id="bulk-pembimbing"
                    value={formBulkDosen}
                    selectedId={selectedBulkDosenId}
                    options={dosenOptions}
                    placeholder="Ketik nama dosen pembimbing..."
                    className={`${inputClass} w-full`}
                    onChange={(val, id) => {
                      setFormBulkDosen(val);
                      setSelectedBulkDosenId(id);
                    }}
                  />
                  <label
                    htmlFor="bulk-penguji"
                    className="text-[11px] font-medium text-[#354760]"
                  >
                    Penguji Magang
                  </label>
                  <DosenAutocomplete
                    id="bulk-penguji"
                    value={formBulkPenguji}
                    selectedId={selectedBulkPengujiId}
                    options={dosenOptions}
                    placeholder="Ketik nama dosen penguji..."
                    className={`${inputClass} w-full`}
                    onChange={(val, id) => {
                      setFormBulkPenguji(val);
                      setSelectedBulkPengujiId(id);
                    }}
                  />
                </div>
              </div>
              <div className="flex flex-wrap justify-end gap-2 border-t border-[#E8EEF7] px-5 py-3">
                <button
                  type="button"
                  onClick={() => setShowAttributes(false)}
                  className="h-9 rounded-md border border-[#E1E8F2] px-4 text-[11px] font-medium text-[#71819B] hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (selectedIds.length === 0) {
                      setShowAttributes(false);
                      setNotice(
                        'Pilih minimal satu mahasiswa melalui checkbox terlebih dahulu.',
                      );
                      return;
                    }
                    if (!formBulkDosen.trim() || !formBulkPenguji.trim()) {
                      setNotice(
                        'Lengkapi Pembimbing dan Penguji Magang terlebih dahulu.',
                      );
                      return;
                    }
                    const pembimbing =
                      (selectedBulkDosenId !== null
                        ? dosenOptions.find(
                            (d) =>
                              d.id === selectedBulkDosenId &&
                              d.nama.toLowerCase() ===
                                formBulkDosen.trim().toLowerCase(),
                          )
                        : undefined) ??
                      dosenOptions.find(
                        (d) =>
                          d.nama.toLowerCase() ===
                          formBulkDosen.trim().toLowerCase(),
                      );
                    const penguji =
                      (selectedBulkPengujiId !== null
                        ? dosenOptions.find(
                            (d) =>
                              d.id === selectedBulkPengujiId &&
                              d.nama.toLowerCase() ===
                                formBulkPenguji.trim().toLowerCase(),
                          )
                        : undefined) ??
                      dosenOptions.find(
                        (d) =>
                          d.nama.toLowerCase() ===
                          formBulkPenguji.trim().toLowerCase(),
                      );
                    if (!pembimbing || !penguji) {
                      setNotice(
                        'Pilih nama pembimbing dan penguji yang valid dari daftar dosen backend.',
                      );
                      return;
                    }
                    try {
                      await Promise.all(
                        selectedIds.flatMap((id) => [
                          pendaftaranService.setDosenPembimbing(
                            id,
                            pembimbing.id,
                          ),
                          pendaftaranService.admin.setDosenPenguji(
                            id,
                            penguji.id,
                          ),
                        ]),
                      );
                      savePenetapanStatus(selectedIds, 'dosen');
                      savePenetapanStatus(selectedIds, 'penguji');
                      await fetchManajemen(false);
                      setShowAttributes(false);
                      setNotice(
                        `Dosen pembimbing dan dosen penguji berhasil diterapkan ke ${selectedIds.length} mahasiswa terpilih.`,
                      );
                    } catch (err) {
                      setNotice(
                        err instanceof ApiError
                          ? err.message
                          : 'Gagal menerapkan penetapan massal.',
                      );
                    }
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white hover:bg-[#2457DF]"
                >
                  Simpan
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

type DosenOption = { id: number; nama: string };

type DosenAutocompleteProps = {
  id?: string;
  value: string;
  selectedId: number | null;
  options: DosenOption[];
  placeholder?: string;
  className?: string;
  onChange: (value: string, selectedId: number | null) => void;
};

function DosenAutocomplete({
  id,
  value,
  selectedId,
  options,
  placeholder,
  className,
  onChange,
}: DosenAutocompleteProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    const query = value.trim().toLowerCase();
    if (!query) return [];
    return options.filter((d) => (d.nama || '').toLowerCase().includes(query));
  }, [options, value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectOption = (option: DosenOption) => {
    onChange(option.nama, option.id);
    setOpen(false);
    setActiveIndex(0);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <input
        id={id}
        type="text"
        value={value}
        onFocus={() => {
          if (value.trim().length >= 1) {
            setOpen(true);
            setActiveIndex(0);
          }
        }}
        onChange={(event) => {
          const nextValue = event.target.value;
          const exact = options.find(
            (d) => (d.nama || '').toLowerCase() === nextValue.trim().toLowerCase(),
          );
          onChange(nextValue, exact ? exact.id : null);
          setOpen(nextValue.trim().length >= 1);
          setActiveIndex(0);
        }}
        onKeyDown={(event) => {
          if (!open || filtered.length === 0) {
            if (event.key === 'Escape') setOpen(false);
            return;
          }
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex((prev) => (prev + 1) % filtered.length);
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
          } else if (event.key === 'Enter') {
            event.preventDefault();
            const chosen = filtered[activeIndex];
            if (chosen) selectOption(chosen);
          } else if (event.key === 'Escape') {
            setOpen(false);
          }
        }}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={open && value.trim().length >= 1}
        aria-autocomplete="list"
        className={`relative z-10 ${className ?? ''}`}
      />

      {open && value.trim().length >= 1 && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full z-[90] mt-1 max-h-48 overflow-y-auto rounded-md border border-[#B8CCFF] bg-white py-1 shadow-lg"
        >
          {filtered.length > 0 ? (
            filtered.map((option, idx) => (
              <button
                key={option.id}
                type="button"
                role="option"
                aria-selected={idx === activeIndex}
                onMouseDown={(event) => {
                  event.preventDefault();
                  selectOption(option);
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-[11px] transition ${
                  idx === activeIndex
                    ? 'bg-[#EEF4FF] font-semibold text-[#3569F6]'
                    : 'text-[#354760] hover:bg-[#F4F7FC]'
                }`}
              >
                <span>{option.nama}</span>
                {selectedId === option.id && (
                  <Check size={12} className="shrink-0 text-[#3569F6]" />
                )}
              </button>
            ))
          ) : (
            <div className="px-3 py-2.5 text-[11px] text-[#8291A8]">
              Dosen tidak ditemukan
            </div>
          )}
        </div>
      )}
    </div>
  );
}
