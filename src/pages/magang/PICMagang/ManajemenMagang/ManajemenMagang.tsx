import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Lock,
  Pencil,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ApiError,
  akademikService,
  pendaftaranService,
  periodeService,
  tempatService,
  userService,
} from '../../../../services';

export type MahasiswaMagang = {
  id: number;
  nama: string;
  prodi: string;
  nim: string;
  tempat: string;
  dosen: string;
  mentor: string;
  penguji: string;
  status: 'Lengkap' | 'Belum Lengkap';
  statusTempat: 'Menunggu Validasi' | 'Disetujui' | 'Ditolak' | 'Belum Diajukan';
  statusDosen: 'Telah Ditetapkan' | 'Belum Ditentukan' | 'Menunggu Validasi';
  statusMentor: 'Ditetapkan' | 'Belum Ditetapkan';
  statusPenguji: 'Telah Ditetapkan' | 'Belum Ditentukan' | 'Menunggu Validasi';
};

const inputClass =
  'h-9 rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] text-[#354760] outline-none transition focus:border-[#3569F6] focus:ring-2 focus:ring-blue-100';

function isDitetapkan(val?: string) {
  if (!val) return false;
  const lower = val.trim().toLowerCase();
  return (
    lower !== '' &&
    lower !== 'belum ditentukan' &&
    lower !== 'belum dipilih' &&
    lower !== 'belum ditetapkan'
  );
}

export default function ManajemenMagang() {
  const [data, setData] = useState<MahasiswaMagang[]>([]);
  const [periodeOptions, setPeriodeOptions] = useState<string[]>([]);
  const [prodiOptions, setProdiOptions] = useState<string[]>([]);
  const [tempatOptions, setTempatOptions] = useState<Array<{ id: number; nama: string }>>([]);
  const [mentorOptions, setMentorOptions] = useState<Array<{ id: number; nama: string }>>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [search, setSearch] = useState('');
  const [periode, setPeriode] = useState('');
  const [prodi, setProdi] = useState('');
  const [appliedProdi, setAppliedProdi] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(6);
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async (notifyOnDone = false) => {
    try {
      const [daftarRes, periodeRes, prodiRes, tempatRes, mentorRes] = await Promise.all([
        pendaftaranService.list({ jenis_program: 'magang', limit: 100 }),
        periodeService.list({ jenis_program: 'magang', limit: 50 }),
        akademikService.listProgramStudi(),
        tempatService.list({ jenis_program: 'magang', limit: 100 }).catch(() => null),
        userService.admin.listPembimbingLapangan({ limit: 100 }).catch(() => null),
      ]);
      setPeriodeOptions(periodeRes.data.map((p) => p.nama));
      setProdiOptions(prodiRes.data.map((p) => p.nama));
      if (tempatRes) {
        setTempatOptions(tempatRes.data.map((t) => ({ id: t.id, nama: t.nama })));
      }
      if (mentorRes) {
        setMentorOptions(
          mentorRes.data
            .filter((m) => m.jenis === 'mentor')
            .map((m) => ({ id: m.id, nama: m.nama }))
        );
      }
      const details = await Promise.all(
        daftarRes.data.map((item) => pendaftaranService.getById(item.id).catch(() => null))
      );
      setData(
        daftarRes.data.map((item, idx) => {
          const d = details[idx];
          return {
            id: item.id,
            nama: d?.mahasiswa.nama || item.nama_mahasiswa,
            prodi: d?.mahasiswa.prodi || '-',
            nim: d?.mahasiswa.nim || item.nim_mahasiswa,
            tempat: d?.tempat_program?.nama || 'Belum diajukan',
            dosen: d?.dosen_pembimbing?.nama || 'Belum ditetapkan',
            mentor: d?.pembimbing_lapangan?.nama || 'Belum ditetapkan',
            penguji: d?.dosen_penguji?.nama || 'Belum ditetapkan',
            statusTempat: d?.tempat_program?.nama ? 'Disetujui' : 'Belum Diajukan',
            statusDosen: d?.dosen_pembimbing?.nama ? 'Telah Ditetapkan' : 'Belum Ditentukan',
            statusMentor: d?.pembimbing_lapangan?.nama ? 'Ditetapkan' : 'Belum Ditetapkan',
            statusPenguji: d?.dosen_penguji?.nama ? 'Telah Ditetapkan' : 'Belum Ditentukan',
            status: d?.kesiapan.siap ? 'Lengkap' : 'Belum Lengkap',
          };
        })
      );
      if (notifyOnDone) {
        setNotice('Data penempatan mahasiswa berhasil disinkronkan dari server.');
      }
    } catch (err) {
      setNotice(err instanceof ApiError ? err.message : 'Gagal memuat data manajemen magang.');
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData(false);
  }, [loadData]);

  // Modals state
  const [editTarget, setEditTarget] = useState<MahasiswaMagang | null>(null);
  const [detailTarget, setDetailTarget] = useState<MahasiswaMagang | null>(null);

  // Form edit penempatan PIC (hanya Tempat Magang & Mentor)
  const [editTempat, setEditTempat] = useState('');
  const [editStatusTempat, setEditStatusTempat] = useState<
    'Menunggu Validasi' | 'Disetujui' | 'Ditolak' | 'Belum Diajukan'
  >('Menunggu Validasi');
  const [editCatatan, setEditCatatan] = useState('');
  const [editMentor, setEditMentor] = useState('');

  useEffect(() => {
    if (!notice) return;
    const timeoutId = window.setTimeout(() => setNotice(''), 3500);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  const filteredData = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data.filter((item) => {
      const matchesSearch =
        !query || item.nama.toLowerCase().includes(query) || item.nim.toLowerCase().includes(query);
      const matchesProdi =
        appliedProdi === 'Sistem Informasi (S1)' ? item.prodi === 'Sistem Informasi' : true;
      return matchesSearch && matchesProdi;
    });
  }, [data, search, appliedProdi]);

  const pageCount = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visibleData = filteredData.slice((safePage - 1) * pageSize, safePage * pageSize);
  const allVisibleSelected =
    visibleData.length > 0 && visibleData.every((item) => selectedIds.includes(item.id));

  const toggleOne = (id: number) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const toggleVisible = () => {
    setSelectedIds((current) =>
      allVisibleSelected
        ? current.filter((id) => !visibleData.some((item) => item.id === id))
        : [...new Set([...current, ...visibleData.map((item) => item.id)])]
    );
  };

  const handleSync = () => {
    void loadData(true);
  };

  const handleExport = () => {
    const rows = [
      [
        'No',
        'Mahasiswa',
        'NIM',
        'Tempat Magang',
        'Dosen Pembimbing (Admin)',
        'Dosen Penguji (Admin)',
        'Mentor Lapangan',
        'Status Tempat Magang',
        'Status Dosen Pembimbing',
        'Status Dosen Penguji',
        'Status Mentor',
        'Status Kelengkapan',
      ],
      ...filteredData.map((item, index) => [
        String(index + 1),
        item.nama,
        item.nim,
        item.tempat,
        isDitetapkan(item.dosen) ? item.dosen : 'Belum ditetapkan',
        isDitetapkan(item.penguji) ? item.penguji : 'Belum ditetapkan',
        isDitetapkan(item.mentor) ? item.mentor : 'Belum ditetapkan',
        item.statusTempat,
        item.statusDosen,
        item.statusPenguji,
        item.statusMentor,
        item.status,
      ]),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(','))
      .join('\r\n');
    const url = URL.createObjectURL(
      new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-manajemen-magang-pic-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice('Laporan berhasil diekspor ke file CSV.');
  };

  // Buka modal Edit untuk PIC
  const handleOpenEdit = (item: MahasiswaMagang) => {
    setEditTarget(item);
    setEditTempat(item.tempat || '');
    setEditStatusTempat(item.statusTempat);
    setEditCatatan('');
    setEditMentor(isDitetapkan(item.mentor) ? item.mentor : '');
  };

  // Simpan hasil edit PIC (hanya Tempat & Mentor, Dosen Pembimbing & Penguji tetap dari Admin)
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;

    if (!editTempat.trim()) {
      setNotice('Nama tempat magang tidak boleh kosong.');
      return;
    }

    try {
      const targetTempat = tempatOptions.find(
        (t) => t.nama.toLowerCase() === editTempat.trim().toLowerCase()
      );
      if (!targetTempat) {
        setNotice('Pilih nama tempat magang yang terdaftar di sistem.');
        return;
      }
      const targetMentor = mentorOptions.find(
        (m) => m.nama.toLowerCase() === editMentor.trim().toLowerCase()
      );
      await pendaftaranService.admin.setPenempatan(editTarget.id, {
        id_tempat_program: targetTempat.id,
        id_pembimbing_lapangan: targetMentor?.id,
      });
      await loadData(false);
      setNotice(`Data penempatan untuk mahasiswa ${editTarget.nama} berhasil diperbarui.`);
      setEditTarget(null);
    } catch (err) {
      setNotice(err instanceof ApiError ? err.message : 'Gagal memperbarui penempatan mahasiswa.');
    }
  };

  return (
    <div className='px-4 py-6 sm:px-8 sm:py-8'>
      <div className='w-full'>
        <div className='min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 font-sans text-[#24334D] sm:p-6 lg:p-7'>
          <div className='w-full'>
            {/* Header Manajemen Magang PIC */}
            <header className='mb-5'>
              <h1 className='text-[22px] font-bold tracking-[-0.4px] text-[#172943]'>
                Manajemen Magang
              </h1>
              <p className='mt-2 text-[12px] leading-5 text-[#71819B]'>
                Pantau status tempat magang mahasiswa serta informasi penetapan dosen pembimbing,
                mentor, dan penguji oleh Admin.
              </p>
            </header>

            {/* Notifikasi Toast */}
            {notice && (
              <div
                role='status'
                aria-live='polite'
                className='fixed right-5 top-20 z-100 flex w-81.5 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]'
              >
                <span className='mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600'>
                  <Check size={19} strokeWidth={2} />
                </span>
                <div className='min-w-0 flex-1 pr-1'>
                  <p className='text-[12px] font-semibold text-[#172943]'>Pemberitahuan</p>
                  <p className='mt-1 text-[11px] leading-4 text-[#71819B]'>{notice}</p>
                </div>
                <button
                  type='button'
                  onClick={() => setNotice('')}
                  aria-label='Tutup pemberitahuan'
                  className='shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {/* Card 1: Filter Periode & Prodi */}
            <section className='mb-4 rounded-[10px] border-[1.5px] border-[#B8CCFF] bg-white p-4 shadow-[0_3px_7px_rgba(31,52,80,0.08)]'>
              <div className='grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end'>
                <div className='grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2'>
                  <label className='block min-w-0 w-full text-[10px] font-semibold text-[#52627A]'>
                    Periode Magang
                    <select
                      value={periode}
                      onChange={(event) => setPeriode(event.target.value)}
                      className={`${inputClass} mt-1.5 w-full`}
                    >
                      <option value='' disabled>
                        Pilih Periode Magang
                      </option>
                      {periodeOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className='block min-w-0 w-full text-[10px] font-semibold text-[#52627A]'>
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
                      <option value=''>Semua Program Studi</option>
                      {prodiOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className='flex flex-wrap items-center gap-2 lg:justify-end'>
                  <button
                    type='button'
                    onClick={handleSync}
                    title='Sinkronisasi data penetapan'
                    aria-label='Sinkronisasi data penetapan'
                    className='inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] text-[#52627A] transition hover:bg-blue-50 hover:text-[#3569F6]'
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              </div>
            </section>

            {/* Card 2: Daftar Mahasiswa & Penetapan */}
            <section className='overflow-hidden rounded-[10px] border-[1.5px] border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.04)]'>
              <div className='border-b border-[#E8EEF7] px-4 py-3'>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <h2 className='text-[12px] font-semibold text-[#172943]'>
                      Daftar Mahasiswa &amp; Penetapan
                    </h2>
                    <span className='rounded-full bg-[#EEF4FF] px-2 py-0.5 text-[9px] font-medium text-[#3569F6]'>
                      {filteredData.length} mahasiswa
                    </span>
                  </div>
                  <span className='inline-flex items-center gap-1 rounded bg-[#F0F5FF] px-2 py-1 text-[9px] font-medium text-[#3569F6]'>
                    <ShieldCheck size={12} />
                    Penetapan Dosen Pembimbing &amp; Penguji oleh Admin
                  </span>
                </div>
                <p className='mt-1 text-[10px] text-[#71819B]'>
                  Daftar penempatan mahasiswa magang. Status dosen pembimbing, penguji, dan mentor
                  ditampilkan berdasarkan penetapan Admin.
                </p>
              </div>

              <div className='border-b border-[#E8EEF7] p-4'>
                <div className='flex flex-col gap-3 sm:flex-row sm:items-center'>
                  <div className='relative min-w-0 w-full sm:max-w-120'>
                    <div className='flex h-10 min-w-0 w-full items-center gap-3 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3'>
                      <Search size={16} className='shrink-0 text-[#8EA3C0]' />
                      <input
                        value={search}
                        onChange={(event) => {
                          setSearch(event.target.value);
                          setPage(1);
                        }}
                        placeholder='Cari nama mahasiswa / NIM...'
                        className='w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]'
                      />
                    </div>
                  </div>
                  <div className='flex flex-wrap items-center gap-2 sm:ml-auto'>
                    <button
                      type='button'
                      onClick={handleExport}
                      className='inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-3.5 text-[11px] font-semibold text-white transition hover:bg-[#2457DF]'
                    >
                      <Download size={13} />
                      Export Laporan CSV
                    </button>
                  </div>
                </div>

                <div className='mt-3 flex flex-wrap items-center justify-between gap-2'>
                  <div className='flex items-center gap-2'>
                    <span className='text-[10px] text-[#71819B]'>
                      {selectedIds.length} mahasiswa dipilih
                    </span>
                    {selectedIds.length > 0 && (
                      <button
                        type='button'
                        onClick={() => setSelectedIds([])}
                        className='text-[10px] text-[#8291A8] hover:text-[#3569F6]'
                      >
                        Batalkan pilihan
                      </button>
                    )}
                  </div>
                  <span className='text-[10px] text-[#8291A8]'>
                    {filteredData.length} total entri
                  </span>
                </div>
              </div>

              {/* Tabel Data Penempatan PIC Magang */}
              <div className='overflow-x-auto'>
                <table className='w-full min-w-345 border-collapse text-left'>
                  <thead>
                    <tr className='border-b border-[#E8EEF7] bg-[#EEF4FF]'>
                      <th className='w-10 px-3 py-3'>
                        <input
                          type='checkbox'
                          checked={allVisibleSelected}
                          onChange={toggleVisible}
                          aria-label='Pilih semua mahasiswa yang terlihat'
                          className='h-3 w-3 accent-[#3569F6]'
                        />
                      </th>
                      <th className='w-12 px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                        NO.
                      </th>
                      <th className='min-w-45 px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                        MAHASISWA
                      </th>
                      <th className='w-28 px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                        NIM
                      </th>
                      <th className='min-w-50 px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                        TEMPAT MAGANG
                      </th>
                      <th className='min-w-50 px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                        DOSEN PEMBIMBING (ADMIN)
                      </th>
                      <th className='min-w-47.5 px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                        DOSEN PENGUJI (ADMIN)
                      </th>
                      <th className='min-w-47.5 px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                        MENTOR LAPANGAN
                      </th>
                      <th className='w-28 px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'>
                        STATUS
                      </th>
                      <th className='w-32 px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]'>
                        AKSI
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleData.length ? (
                      visibleData.map((item, index) => {
                        const dosenAssigned = isDitetapkan(item.dosen);
                        const pengujiAssigned = isDitetapkan(item.penguji);
                        const mentorAssigned = isDitetapkan(item.mentor);

                        return (
                          <tr
                            key={item.id}
                            className='border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#FCFDFF]'
                          >
                            {/* Checkbox */}
                            <td className='px-3 py-3.5'>
                              <input
                                type='checkbox'
                                checked={selectedIds.includes(item.id)}
                                onChange={() => toggleOne(item.id)}
                                aria-label={`Pilih ${item.nama}`}
                                className='h-3 w-3 accent-[#3569F6]'
                              />
                            </td>

                            {/* No */}
                            <td className='px-3 py-3.5 text-[10px] text-[#465670]'>
                              {(safePage - 1) * pageSize + index + 1}
                            </td>

                            {/* Mahasiswa */}
                            <td className='max-w-46.25 px-3 py-3.5'>
                              <p className='text-[10px] font-semibold leading-4 text-[#273750]'>
                                {item.nama}
                              </p>
                              <p className='mt-0.5 text-[9px] text-[#8291A8]'>{item.prodi}</p>
                            </td>

                            {/* NIM */}
                            <td className='px-3 py-3.5 font-mono text-[10px] text-[#465670]'>
                              {item.nim}
                            </td>

                            {/* Tempat Magang (Dikelola PIC) */}
                            <td className='max-w-52.5 px-3 py-3.5'>
                              <p className='text-[10px] font-medium leading-4 text-[#354760]'>
                                {item.tempat || 'Belum diajukan'}
                              </p>
                              <span
                                className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[8.5px] font-medium ${
                                  item.statusTempat === 'Disetujui'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : item.statusTempat === 'Ditolak'
                                      ? 'bg-red-50 text-red-600'
                                      : 'bg-amber-50 text-amber-700'
                                }`}
                              >
                                {item.statusTempat}
                              </span>
                            </td>

                            {/* Dosen Pembimbing (Read-only penetapan Admin) */}
                            <td className='max-w-52.5 px-3 py-3.5'>
                              <p
                                className={`text-[10px] font-medium leading-4 ${
                                  dosenAssigned ? 'text-[#273750]' : 'italic text-[#91A4BF]'
                                }`}
                              >
                                {dosenAssigned ? item.dosen : 'Belum ditetapkan'}
                              </p>
                              <span
                                className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[8.5px] font-medium ${
                                  dosenAssigned
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                <Lock size={8} />
                                {dosenAssigned ? 'Ditetapkan Admin' : 'Belum Ditetapkan'}
                              </span>
                            </td>

                            {/* Dosen Penguji (Read-only penetapan Admin) */}
                            <td className='max-w-47.5 px-3 py-3.5'>
                              <p
                                className={`text-[10px] font-medium leading-4 ${
                                  pengujiAssigned ? 'text-[#273750]' : 'italic text-[#91A4BF]'
                                }`}
                              >
                                {pengujiAssigned ? item.penguji : 'Belum ditetapkan'}
                              </p>
                              <span
                                className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[8.5px] font-medium ${
                                  pengujiAssigned
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                <Lock size={8} />
                                {pengujiAssigned ? 'Ditetapkan Admin' : 'Belum Ditetapkan'}
                              </span>
                            </td>

                            {/* Mentor Lapangan */}
                            <td className='max-w-47.5 px-3 py-3.5'>
                              <p
                                className={`text-[10px] font-medium leading-4 ${
                                  mentorAssigned ? 'text-[#273750]' : 'italic text-[#91A4BF]'
                                }`}
                              >
                                {mentorAssigned ? item.mentor : 'Belum ditetapkan'}
                              </p>
                              <span
                                className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[8.5px] font-medium ${
                                  mentorAssigned
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {mentorAssigned ? 'Ditetapkan' : 'Belum Ditetapkan'}
                              </span>
                            </td>

                            {/* Status Kelengkapan */}
                            <td className='px-3 py-3.5'>
                              <span
                                className={`inline-flex items-center gap-1 text-[9px] font-medium ${
                                  item.status === 'Lengkap' ? 'text-emerald-600' : 'text-amber-600'
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    item.status === 'Lengkap' ? 'bg-emerald-500' : 'bg-amber-500'
                                  }`}
                                />
                                {item.status}
                              </span>
                            </td>

                            {/* Kolom Aksi: Tombol Edit & Detail */}
                            <td className='px-3 py-3.5 text-center'>
                              <div className='flex items-center justify-center gap-1.5'>
                                <button
                                  type='button'
                                  onClick={() => handleOpenEdit(item)}
                                  title={`Edit tempat & mentor ${item.nama}`}
                                  className='inline-flex items-center gap-1 rounded-md border border-[#B8CCFF] bg-white px-2.5 py-1 text-[9px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]'
                                >
                                  <Pencil size={11} /> Edit
                                </button>
                                <button
                                  type='button'
                                  onClick={() => setDetailTarget(item)}
                                  title={`Lihat detail ${item.nama}`}
                                  className='inline-flex items-center gap-1 rounded-md border border-[#E1E8F2] bg-white px-2 py-1 text-[9px] font-medium text-[#52627A] transition hover:bg-slate-50'
                                >
                                  <Eye size={11} /> Detail
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan={10}
                          className='px-4 py-12 text-center text-[11px] text-[#8291A8]'
                        >
                          Tidak ada data mahasiswa yang sesuai dengan pencarian.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Footer Pagination */}
              <div className='flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between'>
                <p className='text-[10px] text-[#8291A8]'>
                  Menampilkan{' '}
                  <span className='font-semibold text-[#52627A]'>
                    {filteredData.length ? (safePage - 1) * pageSize + 1 : 0}
                    {'–'}
                    {Math.min(safePage * pageSize, filteredData.length)}
                  </span>{' '}
                  dari <span className='font-semibold text-[#52627A]'>{filteredData.length}</span>{' '}
                  mahasiswa
                </p>
                <div className='flex items-center justify-end gap-1.5'>
                  <button
                    type='button'
                    disabled={safePage === 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className='flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40'
                    aria-label='Halaman sebelumnya'
                  >
                    <ChevronLeft size={14} />
                  </button>
                  {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                    <button
                      type='button'
                      key={pageNumber}
                      onClick={() => setPage(pageNumber)}
                      className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                        safePage === pageNumber
                          ? 'bg-[#3569F6] text-white'
                          : 'border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC]'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  ))}
                  <button
                    type='button'
                    disabled={safePage === pageCount}
                    onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                    className='flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40'
                    aria-label='Halaman berikutnya'
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </section>

            {/* ========================================================= */}
            {/* MODAL 1: EDIT PENEMPATAN OLEH PIC MAGANG                   */}
            {/* PIC hanya boleh mengedit: Tempat Magang & Mentor           */}
            {/* Dosen Pembimbing & Penguji TAMPIL SEBAGAI INFORMASI TETAP  */}
            {/* ========================================================= */}
            {editTarget && (
              <div className='fixed inset-0 z-60 flex items-center justify-center bg-[#14233A]/50 p-4'>
                <div className='w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl'>
                  {/* Header Modal */}
                  <div className='flex items-start justify-between border-b border-[#E8EEF7] px-5 py-4'>
                    <div className='flex items-center gap-2.5'>
                      <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]'>
                        <Pencil size={17} />
                      </div>
                      <div>
                        <h2 className='text-[15px] font-bold text-[#172943]'>
                          Edit Data Penempatan Mahasiswa
                        </h2>
                        <p className='mt-1 text-[11px] text-[#71819B]'>
                          {editTarget.nama} · NIM: {editTarget.nim} ({editTarget.prodi})
                        </p>
                      </div>
                    </div>
                    <button
                      type='button'
                      onClick={() => setEditTarget(null)}
                      aria-label='Tutup'
                      className='rounded-md p-1 text-[#8291A8] hover:bg-slate-100'
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* Form Body */}
                  <form onSubmit={handleSaveEdit} className='space-y-4 p-5'>
                    {/* 1. INFORMASI TETAP PENETAPAN ADMIN (READ-ONLY) */}
                    <div className='rounded-lg border border-[#B8CCFF] bg-[#EEF4FF]/70 p-3.5 space-y-2.5'>
                      <div className='flex items-center gap-1.5 text-[11px] font-bold text-[#1F4172]'>
                        <Lock size={13} className='text-[#3569F6]' />
                        <span>Hasil Penetapan oleh Admin (Tetap / Read-Only)</span>
                      </div>

                      <div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-[10px]'>
                        {/* Dosen Pembimbing */}
                        <div className='rounded-md bg-white p-2.5 border border-[#D5E2F7]'>
                          <span className='block font-semibold text-[#52627A]'>
                            Dosen Pembimbing:
                          </span>
                          <p className='mt-1 font-medium text-[#1E293B]'>
                            {isDitetapkan(editTarget.dosen) ? editTarget.dosen : 'Belum ditetapkan'}
                          </p>
                          <span
                            className={`mt-1 inline-flex rounded px-1.5 py-0.5 text-[8.5px] font-medium ${
                              isDitetapkan(editTarget.dosen)
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {isDitetapkan(editTarget.dosen)
                              ? 'Ditetapkan Admin'
                              : 'Belum Ditetapkan'}
                          </span>
                        </div>

                        {/* Dosen Penguji */}
                        <div className='rounded-md bg-white p-2.5 border border-[#D5E2F7]'>
                          <span className='block font-semibold text-[#52627A]'>Dosen Penguji:</span>
                          <p className='mt-1 font-medium text-[#1E293B]'>
                            {isDitetapkan(editTarget.penguji)
                              ? editTarget.penguji
                              : 'Belum ditetapkan'}
                          </p>
                          <span
                            className={`mt-1 inline-flex rounded px-1.5 py-0.5 text-[8.5px] font-medium ${
                              isDitetapkan(editTarget.penguji)
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {isDitetapkan(editTarget.penguji)
                              ? 'Ditetapkan Admin'
                              : 'Belum Ditetapkan'}
                          </span>
                        </div>
                      </div>

                      <p className='text-[9.5px] leading-3.5 text-[#5D7290]'>
                        * Dosen Pembimbing dan Dosen Penguji merupakan kewenangan penuh Admin dan
                        tidak dapat diubah oleh PIC Magang.
                      </p>
                    </div>

                    {/* 2. DATA YANG DAPAT DIUBAH PIC: TEMPAT MAGANG & MENTOR */}
                    <div className='space-y-3'>
                      {/* Nama Tempat Magang */}
                      <div>
                        <label className='text-[11px] font-semibold text-[#354760]'>
                          Nama Tempat Magang <span className='text-red-500'>*</span>
                        </label>
                        <input
                          type='text'
                          required
                          value={editTempat}
                          onChange={(e) => setEditTempat(e.target.value)}
                          placeholder='Contoh: PT Telekomunikasi Indonesia'
                          className={`${inputClass} mt-1 w-full`}
                        />
                      </div>

                      {/* Status Tempat Magang */}
                      <div>
                        <label className='text-[11px] font-semibold text-[#354760]'>
                          Status Persetujuan Tempat Magang
                        </label>
                        <select
                          value={editStatusTempat}
                          onChange={(e) =>
                            setEditStatusTempat(
                              e.target.value as
                                | 'Menunggu Validasi'
                                | 'Disetujui'
                                | 'Ditolak'
                                | 'Belum Diajukan'
                            )
                          }
                          className={`${inputClass} mt-1 w-full`}
                        >
                          <option value='Menunggu Validasi'>Menunggu Validasi</option>
                          <option value='Disetujui'>Disetujui</option>
                          <option value='Ditolak'>Ditolak</option>
                          <option value='Belum Diajukan'>Belum Diajukan</option>
                        </select>
                      </div>

                      {/* Catatan Tempat (Opsional) */}
                      <div>
                        <label className='text-[11px] font-semibold text-[#354760]'>
                          Catatan Tempat Magang (Opsional)
                        </label>
                        <input
                          type='text'
                          value={editCatatan}
                          onChange={(e) => setEditCatatan(e.target.value)}
                          placeholder='Catatan verifikasi tempat penempatan'
                          className={`${inputClass} mt-1 w-full`}
                        />
                      </div>

                      {/* Mentor Lapangan */}
                      <div>
                        <label className='text-[11px] font-semibold text-[#354760]'>
                          Nama Mentor Lapangan Mitra
                        </label>
                        <input
                          type='text'
                          value={editMentor}
                          onChange={(e) => setEditMentor(e.target.value)}
                          placeholder='Nama mentor pendamping di instansi/perusahaan'
                          className={`${inputClass} mt-1 w-full`}
                        />
                        <p className='mt-1 text-[9.5px] text-[#71819B]'>
                          Perbarui nama mentor lapangan mitra yang mendampingi mahasiswa di lokasi
                          magang.
                        </p>
                      </div>
                    </div>

                    {/* Footer Modal Edit */}
                    <div className='flex justify-end gap-2 border-t border-[#E8EEF7] pt-4'>
                      <button
                        type='button'
                        onClick={() => setEditTarget(null)}
                        className='h-9 rounded-md border border-[#E1E8F2] px-3.5 text-[11px] font-medium text-[#71819B] hover:bg-slate-50'
                      >
                        Batal
                      </button>
                      <button
                        type='submit'
                        className='inline-flex h-9 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#2457DF] items-center justify-center gap-1.5'
                      >
                        <Check size={14} />
                        Simpan Perubahan
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* MODAL 2: DETAIL MAHASISWA & PENETAPAN ADMIN               */}
            {/* ========================================================= */}
            {detailTarget && (
              <div className='fixed inset-0 z-60 flex items-center justify-center bg-[#14233A]/50 p-4'>
                <div className='w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl'>
                  <div className='flex items-start justify-between border-b border-[#E8EEF7] px-5 py-4'>
                    <div className='flex items-center gap-2.5'>
                      <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]'>
                        <Pencil size={17} />
                      </div>
                      <div>
                        <h2 className='text-[15px] font-bold text-[#172943]'>
                          Detail Penetapan Mahasiswa
                        </h2>
                        <p className='mt-1 text-[11px] text-[#71819B]'>
                          {detailTarget.nama} · NIM: {detailTarget.nim}
                        </p>
                      </div>
                    </div>
                    <button
                      type='button'
                      onClick={() => setDetailTarget(null)}
                      className='rounded-md p-1 text-[#8291A8] hover:bg-slate-100'
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className='space-y-3.5 p-5 text-[11px]'>
                    <div className='rounded-lg bg-slate-50 p-3.5 space-y-2 border border-slate-100'>
                      <div className='flex justify-between items-start'>
                        <span className='text-slate-500 font-medium'>Program Studi:</span>
                        <span className='font-semibold text-slate-800'>{detailTarget.prodi}</span>
                      </div>
                      <div className='flex justify-between items-start'>
                        <span className='text-slate-500 font-medium'>Tempat Magang:</span>
                        <span className='font-semibold text-slate-800 text-right'>
                          {detailTarget.tempat || 'Belum diajukan'}
                          <span className='block text-[9px] font-normal text-[#3569F6]'>
                            Status: {detailTarget.statusTempat}
                          </span>
                        </span>
                      </div>
                      <div className='flex justify-between items-start'>
                        <span className='text-slate-500 font-medium'>Dosen Pembimbing:</span>
                        <span className='font-semibold text-slate-800 text-right'>
                          {isDitetapkan(detailTarget.dosen)
                            ? detailTarget.dosen
                            : 'Belum ditetapkan'}
                          <span className='block text-[9px] font-normal text-slate-500'>
                            {isDitetapkan(detailTarget.dosen)
                              ? 'Ditetapkan Admin'
                              : 'Belum Ditetapkan'}
                          </span>
                        </span>
                      </div>
                      <div className='flex justify-between items-start'>
                        <span className='text-slate-500 font-medium'>Dosen Penguji:</span>
                        <span className='font-semibold text-slate-800 text-right'>
                          {isDitetapkan(detailTarget.penguji)
                            ? detailTarget.penguji
                            : 'Belum ditetapkan'}
                          <span className='block text-[9px] font-normal text-slate-500'>
                            {isDitetapkan(detailTarget.penguji)
                              ? 'Ditetapkan Admin'
                              : 'Belum Ditetapkan'}
                          </span>
                        </span>
                      </div>
                      <div className='flex justify-between items-start'>
                        <span className='text-slate-500 font-medium'>Mentor Lapangan:</span>
                        <span className='font-semibold text-slate-800 text-right'>
                          {isDitetapkan(detailTarget.mentor)
                            ? detailTarget.mentor
                            : 'Belum ditetapkan'}
                        </span>
                      </div>
                      <div className='flex justify-between items-center pt-1 border-t border-slate-200'>
                        <span className='text-slate-500 font-medium'>Status Kelengkapan:</span>
                        <span
                          className={`font-semibold ${
                            detailTarget.status === 'Lengkap'
                              ? 'text-emerald-600'
                              : 'text-amber-600'
                          }`}
                        >
                          {detailTarget.status}
                        </span>
                      </div>
                    </div>

                    <div className='rounded-md border border-[#B8CCFF] bg-[#EEF4FF] p-3 text-[10px] text-[#2D4566] leading-relaxed'>
                      <strong>Catatan Hak Akses PIC Magang:</strong> Data Dosen Pembimbing dan Dosen
                      Penguji ditetapkan secara resmi oleh Admin dan bersifat tetap (read-only)
                      untuk role PIC. PIC Magang berfokus pada verifikasi kelayakan tempat magang
                      dan koordinasi data mentor lapangan.
                    </div>

                    <div className='flex justify-end pt-2'>
                      <button
                        type='button'
                        onClick={() => setDetailTarget(null)}
                        className='h-8 rounded-md bg-[#3569F6] px-4 text-xs font-semibold text-white hover:bg-[#2457DF]'
                      >
                        Tutup
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
