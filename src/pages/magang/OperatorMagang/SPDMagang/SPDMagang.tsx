import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Search, RefreshCw, Upload, ChevronLeft, ChevronRight, ArrowUpDown, Check, X, Pencil, Trash2 } from 'lucide-react';
import { ApiError, spdService } from '../../../../services';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';

type SPDItem = {
  id: number;
  idDosen?: number;
  idPesertaProgram?: number;
  tahunSemester: string;
  tanggal: string;
  nomorSPD: string;
  nama: string;
  nip: string;
  uraian: string;
};

const tahunSemesterOptions = [
  '2026/2027 Ganjil',
  '2025/2026 Genap',
  '2025/2026 Ganjil',
];

const inputClass =
  'mt-1.5 h-10 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[11px] font-normal text-[#354760] outline-none transition focus:border-blue-400';

export default function SPDMagang() {
  const [data, setData] = useState<SPDItem[]>([]);
  const [pendingDeleteAction, setPendingDeleteAction] = useState<(() => void | Promise<void>) | null>(null);

  const [tahunSemester, setTahunSemester] = useState('Semua Semester');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [notice, setNotice] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const [sort, setSort] = useState<{
    key: keyof SPDItem;
    direction: 'asc' | 'desc';
  } | null>(null);

  // State untuk form Edit SPD
  const [editingItem, setEditingItem] = useState<SPDItem | null>(null);
  const [formEdit, setFormEdit] = useState({
    tahunSemester: '',
    tanggalMulai: '',
    tanggalSelesai: '',
    nomorSPD: '',
    nama: '',
    nip: '',
    uraian: '',
  });

  const fetchSPD = useCallback(async (notifyOnDone = false) => {
    try {
      const res = await spdService.list({ limit: 100 });
      setData(
        res.data
          .filter((s) => s.jenis_program === 'magang')
          .map((s) => ({
            id: s.id,
            idDosen: s.id_dosen,
            idPesertaProgram: s.id_peserta_program,
            tahunSemester: s.tanggal_berangkat.slice(0, 4),
            tanggal:
              s.tanggal_kembali && s.tanggal_kembali !== s.tanggal_berangkat
                ? `${s.tanggal_berangkat} s.d. ${s.tanggal_kembali}`
                : s.tanggal_berangkat,
            nomorSPD: `SPD/${s.id}/${s.tanggal_berangkat.slice(0, 4)}`,
            nama: s.nama_dosen,
            nip: s.nip_dosen,
            uraian: s.tujuan,
          })),
      );
      if (notifyOnDone) {
        setNotice({
          title: 'Sinkronisasi berhasil',
          message: 'Data SPD Magang berhasil disinkronkan dari server.',
        });
      }
    } catch (err) {
      setNotice({
        title: 'Gagal memuat SPD',
        message:
          err instanceof ApiError
            ? err.message
            : 'Gagal memuat data SPD dari server.',
      });
    }
  }, []);

  useEffect(() => {
    void fetchSPD(false);
  }, [fetchSPD]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    let result = data.filter((item) => {
      const matchesSemester =
        tahunSemester === 'Semua Semester' ||
        item.tahunSemester === tahunSemester;
      const matchesSearch =
        !keyword ||
        `${item.tahunSemester} ${item.tanggal} ${item.nomorSPD} ${item.nama} ${item.nip} ${item.uraian}`
          .toLowerCase()
          .includes(keyword);
      return matchesSemester && matchesSearch;
    });

    if (sort) {
      result = [...result].sort((a, b) => {
        const aValue = String(a[sort.key]).toLowerCase();
        const bValue = String(b[sort.key]).toLowerCase();
        const compare = aValue.localeCompare(bValue, 'id');
        return sort.direction === 'asc' ? compare : -compare;
      });
    }
    return result;
  }, [data, tahunSemester, search, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleData = filteredData.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  function syncData() {
    setSearch('');
    setPage(1);
    void fetchSPD(true);
  }

  function importData(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setNotice({
        title: 'Format belum didukung',
        message: 'Gunakan file format .csv untuk mengimpor data SPD.',
      });
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        setNotice({
          title: 'File kosong',
          message: 'File CSV tidak berisi data SPD yang valid.',
        });
        return;
      }

      const parseLine = (line: string) =>
        line
          .split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)
          .map((value) =>
            value.trim().replace(/^"|"$/g, '').replace(/""/g, '"'),
          );

      const headers = parseLine(lines[0]).map((h) =>
        h.toLowerCase().replace(/[\s_-]/g, ''),
      );

      const getVal = (vals: string[], ...keys: string[]) => {
        const idx = headers.findIndex((h) => keys.includes(h));
        return idx >= 0 ? (vals[idx] ?? '') : '';
      };

      const parsed: SPDItem[] = lines
        .slice(1)
        .map((line, index) => {
          const vals = parseLine(line);
          const nomorSPD = getVal(vals, 'nomorspd', 'nospd', 'nomor');
          const nama = getVal(vals, 'nama', 'namadosen', 'pegawai');
          const nip = getVal(vals, 'nip');
          const tgl = getVal(vals, 'tanggal', 'rentangtanggal', 'tgl', 'waktu');
          const sem = getVal(vals, 'tahunsemester', 'semester', 'tahun');
          const uraian = getVal(vals, 'uraian', 'kegiatan', 'tugas', 'perihal');

          return {
            id: Date.now() + index,
            tahunSemester: sem || (tahunSemester !== 'Semua Semester' ? tahunSemester : tahunSemesterOptions[0]),
            tanggal: tgl || '2026-08-24 s.d. 2026-08-28',
            nomorSPD: nomorSPD || `SPD/MAGANG/${String(index + 10).padStart(3, '0')}/2026`,
            nama: nama || 'Pegawai Terkait',
            nip: nip || '-',
            uraian: uraian || 'Tugas Perjalanan Dinas Magang',
          };
        })
        .filter((item) => item.nomorSPD || item.nama);

      if (parsed.length === 0) {
        setNotice({
          title: 'Impor gagal',
          message: 'Kolom file CSV tidak sesuai atau tidak ada data yang terbaca.',
        });
        return;
      }

      setData((current) => [...parsed, ...current]);
      setPage(1);
      setNotice({
        title: 'Impor berhasil',
        message: `${parsed.length} data SPD berhasil diimpor ke tabel.`,
      });
      event.target.value = '';
    };

    reader.onerror = () => {
      setNotice({
        title: 'Gagal membaca file',
        message: 'Terjadi kesalahan saat memproses file CSV.',
      });
    };

    reader.readAsText(file);
  }

  function bukaEdit(item: SPDItem) {
    setEditingItem(item);
    const parts = item.tanggal.split(/\s*s\.d\.\s*|\s*-\s*|\s*sampai\s*/i);
    setFormEdit({
      tahunSemester: item.tahunSemester || tahunSemesterOptions[0],
      tanggalMulai: parts[0]?.trim() || '',
      tanggalSelesai: parts[1]?.trim() || parts[0]?.trim() || '',
      nomorSPD: item.nomorSPD,
      nama: item.nama,
      nip: item.nip,
      uraian: item.uraian,
    });
  }

  async function simpanEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingItem) return;

    if (formEdit.tanggalSelesai && formEdit.tanggalMulai && formEdit.tanggalSelesai < formEdit.tanggalMulai) {
      window.alert('Tanggal selesai tidak boleh sebelum tanggal mulai.');
      return;
    }

    try {
      await spdService.update(editingItem.id, {
        id_dosen: editingItem.idDosen || 1,
        id_peserta_program: editingItem.idPesertaProgram || 1,
        tujuan: formEdit.uraian.trim(),
        tanggal_berangkat: formEdit.tanggalMulai,
        tanggal_kembali: formEdit.tanggalSelesai || formEdit.tanggalMulai,
      });
      await fetchSPD(false);
      setEditingItem(null);
      setNotice({
        title: 'Perubahan berhasil disimpan',
        message: 'Data SPD berhasil diperbarui di server.',
      });
    } catch (err) {
      setNotice({
        title: 'Gagal menyimpan SPD',
        message:
          err instanceof ApiError
            ? err.message
            : 'Gagal memperbarui data SPD di server.',
      });
    }
  }

  async function hapusData(item: SPDItem) {
    setPendingDeleteAction(() => () => executeHapusData(item));
    return;
  }

  async function executeHapusData(item: SPDItem) {
    try {
      await spdService.delete(item.id);
      await fetchSPD(false);
      setNotice({
        title: 'Data berhasil dihapus',
        message: 'Data SPD telah dihapus dari server.',
      });
    } catch (err) {
      setNotice({
        title: 'Gagal menghapus SPD',
        message:
          err instanceof ApiError
            ? err.message
            : 'Gagal menghapus data SPD dari server.',
      });
    }
  }

  function toggleSort(key: keyof SPDItem) {
    setSort((current) => ({
      key,
      direction:
        current?.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }));
  }

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 top-5 z-[70] flex w-[326px] max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
        >
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <Check size={19} strokeWidth={2} />
          </div>
          <div className="min-w-0 flex-1 pr-1">
            <p className="text-[12px] font-semibold text-[#24334D]">
              {notice.title}
            </p>
            <p className="mt-1 text-[11px] leading-4 text-[#71819B]">
              {notice.message}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Tutup notifikasi"
            className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="w-full">
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Surat Perjalanan Dinas Magang
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola data Surat Perjalanan Dinas untuk kegiatan Magang.
          </p>
        </div>

        <section className="mb-6 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_3px_7px_rgba(31,52,80,0.08)]">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <h2 className="text-[13px] font-bold text-[#172943]">
                Data Surat Perjalanan Dinas
              </h2>
              <p className="mt-1 text-[10px] text-[#8291A8]">
                Daftar dan kelola data SPD untuk kegiatan Magang.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#3569F6] px-3 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]">
                <Upload size={14} />
                Impor Data SPD
                <input
                  type="file"
                  accept=".csv"
                  onChange={importData}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={syncData}
                title="Sinkronisasi data"
                aria-label="Sinkronisasi data"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] text-[#8295B0] transition hover:bg-blue-50 hover:text-[#3569F6]"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex h-9 min-w-0 max-w-[520px] flex-1 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari nomor SPD, nama, NIP, atau uraian..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <select
              value={tahunSemester}
              onChange={(event) => {
                setTahunSemester(event.target.value);
                setPage(1);
              }}
              aria-label="Filter semester"
              className="h-9 min-w-[155px] rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] text-[#52627A] outline-none focus:border-[#3569F6]"
            >
              <option>Semua Semester</option>
              {tahunSemesterOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </div>
        </section>

        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E8EEF7] bg-[#EEF4FF]">
                  {[
                    ['No', 'id'],
                    ['Tahun Semester', 'tahunSemester'],
                    ['Tanggal', 'tanggal'],
                    ['Nomor SPD', 'nomorSPD'],
                    ['Nama', 'nama'],
                    ['NIP', 'nip'],
                    ['Uraian', 'uraian'],
                    ['Aksi', 'aksi'],
                  ].map(([label, key]) => (
                    <th
                      key={key}
                      className="px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]"
                    >
                      <button
                        type="button"
                        disabled={key === 'aksi'}
                        onClick={() =>
                          toggleSort(
                            key === 'id' ? 'id' : (key as keyof SPDItem),
                          )
                        }
                        className="inline-flex items-center gap-1.5 disabled:cursor-default"
                      >
                        {label}
                        {key !== 'aksi' && (
                          <ArrowUpDown size={11} className="text-[#8295B0]" />
                        )}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleData.length > 0 ? (
                  visibleData.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#FCFDFF]"
                    >
                      <td className="px-3 py-3 text-[10px] text-[#465670]">
                        {(safePage - 1) * pageSize + index + 1}
                      </td>
                      <td className="px-3 py-3 text-[10px] text-[#465670]">
                        {item.tahunSemester}
                      </td>
                      <td className="px-3 py-3 text-[10px] text-[#465670]">
                        {item.tanggal || '-'}
                      </td>
                      <td className="px-3 py-3 text-[10px] text-[#465670]">
                        {item.nomorSPD || '-'}
                      </td>
                      <td className="px-3 py-3 text-[10px] text-[#465670]">
                        {item.nama || '-'}
                      </td>
                      <td className="px-3 py-3 text-[10px] text-[#465670]">
                        {item.nip || '-'}
                      </td>
                      <td className="px-3 py-3 text-[10px] text-[#465670]">
                        {item.uraian || '-'}
                      </td>
                      <td className="px-3 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => bukaEdit(item)}
                            title="Edit SPD"
                            aria-label={`Edit SPD ${item.nama}`}
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => hapusData(item)}
                            title="Hapus SPD"
                            aria-label={`Hapus SPD ${item.nama}`}
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#FFB8B8] text-red-500 transition hover:bg-red-50"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-12 text-center text-[12px] text-[#8A99B0]"
                    >
                      Tidak ada data SPD yang sesuai.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3 border-t border-[#EDF1F7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[9px] text-[#8A99B0]">
              Menampilkan{' '}
              {filteredData.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filteredData.length)} dari{' '}
              {filteredData.length} data SPD
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                aria-label="Halaman sebelumnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E1E8F2] text-[#8295B0] disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setPage(number)}
                    className={`h-7 min-w-7 rounded-md border px-2 text-[10px] ${safePage === number ? 'border-[#3569F6] bg-[#3569F6] font-semibold text-white' : 'border-[#E1E8F2] text-[#61718A] hover:bg-blue-50'}`}
                  >
                    {number}
                  </button>
                ),
              )}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                aria-label="Halaman berikutnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E1E8F2] text-[#8295B0] disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL EDIT SPD */}
      {editingItem && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[#14233B]/45 p-4">
          <form
            onSubmit={simpanEdit}
            className="my-auto w-full max-w-[500px] overflow-hidden rounded-xl border border-[#E2EAF5] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <Pencil size={16} />
                </div>
                <div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    Edit Data SPD
                  </h2>
                  <p className="text-[10px] text-[#8291A8]">
                    Perbarui informasi dan rentang tanggal pelaksanaan SPD.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={17} />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-3.5 overflow-y-auto p-5">
              <div>
                <label className="text-[10px] font-semibold text-[#43536B]">
                  Tahun Semester <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formEdit.tahunSemester}
                  onChange={(e) =>
                    setFormEdit({ ...formEdit, tahunSemester: e.target.value })
                  }
                  className={inputClass}
                >
                  {tahunSemesterOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Rentang Tanggal Pelaksanaan SPD */}
              <div>
                <label className="text-[10px] font-semibold text-[#43536B]">
                  Rentang Tanggal Pelaksanaan SPD <span className="text-red-500">*</span>
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[9px] text-[#8291A8]">Tanggal Mulai</span>
                    <input
                      type="date"
                      required
                      value={formEdit.tanggalMulai}
                      onChange={(e) =>
                        setFormEdit({ ...formEdit, tanggalMulai: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <span className="text-[9px] text-[#8291A8]">Tanggal Selesai</span>
                    <input
                      type="date"
                      required
                      value={formEdit.tanggalSelesai}
                      onChange={(e) =>
                        setFormEdit({ ...formEdit, tanggalSelesai: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-semibold text-[#43536B]">
                  Nomor SPD <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  value={formEdit.nomorSPD}
                  onChange={(e) =>
                    setFormEdit({ ...formEdit, nomorSPD: e.target.value })
                  }
                  placeholder="Contoh: SPD/MAGANG/001/2026"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[10px] font-semibold text-[#43536B]">
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    value={formEdit.nama}
                    onChange={(e) =>
                      setFormEdit({ ...formEdit, nama: e.target.value })
                    }
                    placeholder="Nama dosen/pegawai"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-[#43536B]">
                    NIP <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    value={formEdit.nip}
                    onChange={(e) =>
                      setFormEdit({ ...formEdit, nip: e.target.value })
                    }
                    placeholder="18 digit NIP"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-semibold text-[#43536B]">
                  Uraian Tugas / Keperluan <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={formEdit.uraian}
                  onChange={(e) =>
                    setFormEdit({ ...formEdit, uraian: e.target.value })
                  }
                  placeholder="Masukkan uraian kegiatan perjalanan dinas"
                  className="mt-1.5 w-full rounded-md border border-[#DCE5F1] bg-white p-3 text-[11px] font-normal text-[#354760] outline-none transition focus:border-blue-400"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E8EEF7] bg-[#FBFCFE] px-5 py-3">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[11px] font-semibold text-[#52627A] hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex h-9 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white hover:bg-[#2857E4] items-center justify-center gap-1.5"
              >
                <Check size={14} />
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      <DeleteConfirmModal
        isOpen={pendingDeleteAction !== null}
        title="Konfirmasi Hapus"
        description="Apakah Anda yakin ingin menghapus data ini?"
        confirmLabel="Hapus"
        cancelLabel="Batal"
        onClose={() => setPendingDeleteAction(null)}
        onConfirm={() => {
          const action = pendingDeleteAction;
          setPendingDeleteAction(null);
          if (action) void action();
        }}
      />
    </div>
  );
}
