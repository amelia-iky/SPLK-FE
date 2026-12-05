import {
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';
import { ApiError, spdService } from '../../../../services';

type SPDItem = {
  id: number;
  tahunSemester: string;
  tanggal: string;
  nomorSPD: string;
  nama: string;
  nip: string;
  uraian: string;
};

const tahunSemesterOptions = ['2026/2027 Ganjil', '2025/2026 Genap', '2025/2026 Ganjil'];

export default function SPDMagang() {
  const [data, setData] = useState<SPDItem[]>([]);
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
  const [editingItem, setEditingItem] = useState<SPDItem | null>(null);
  const [formEdit, setFormEdit] = useState({
    tahunSemester: tahunSemesterOptions[0],
    tanggalMulai: '',
    tanggalSelesai: '',
    nomorSPD: '',
    nama: '',
    nip: '',
    uraian: '',
  });
  const [pendingDeleteAction, setPendingDeleteAction] = useState<
    (() => void | Promise<void>) | null
  >(null);

  const fetchSPD = useCallback(async (notifyOnDone = false) => {
    try {
      const res = await spdService.list({ limit: 100 });
      setData(
        res.data
          .filter((s) => s.jenis_program === 'magang')
          .map((s) => ({
            id: s.id,
            tahunSemester: s.tanggal_berangkat.slice(0, 4),
            tanggal:
              s.tanggal_kembali && s.tanggal_kembali !== s.tanggal_berangkat
                ? `${s.tanggal_berangkat} s.d. ${s.tanggal_kembali}`
                : s.tanggal_berangkat,
            nomorSPD: `SPD/${s.id}/${s.tanggal_berangkat.slice(0, 4)}`,
            nama: s.nama_dosen,
            nip: s.nip_dosen,
            uraian: s.tujuan,
          }))
      );
      if (notifyOnDone) {
        setNotice({
          title: 'Sinkronisasi berhasil',
          message: 'Data SPD Magang berhasil diperbarui dari server.',
        });
      }
    } catch (err) {
      setNotice({
        title: 'Gagal memuat SPD',
        message: err instanceof ApiError ? err.message : 'Gagal memuat data SPD dari server.',
      });
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
        tahunSemester === 'Semua Semester' || item.tahunSemester === tahunSemester;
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
  const visibleData = filteredData.slice((safePage - 1) * pageSize, safePage * pageSize);

  function syncData() {
    setSearch('');
    setPage(1);
    void fetchSPD(true);
  }

  function importData(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    // Frontend demo: CSV is parsed locally. Excel files show an explanatory notice.
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setNotice({
        title: 'Format belum didukung',
        message: 'Untuk demo ini, impor data menggunakan file CSV.',
      });
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const lines = text.split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) {
        setNotice({
          title: 'File kosong',
          message: 'File CSV tidak berisi data SPD yang dapat diimpor.',
        });
        return;
      }

      const headers = lines[0].split(',').map((header) => header.trim().toLowerCase());
      const getIndex = (...aliases: string[]) =>
        headers.findIndex((header) => aliases.includes(header));
      const indexes = {
        tahunSemester: getIndex('tahun semester', 'tahunsemester', 'tahun_semester'),
        tanggal: getIndex('tanggal'),
        nomorSPD: getIndex('nomor spd', 'nomorspd', 'nomor_spd'),
        nama: getIndex('nama'),
        nip: getIndex('nip'),
        uraian: getIndex('uraian'),
      };

      const parsed = lines
        .slice(1)
        .map((line, index) => {
          const values = line.split(',').map((value) => value.trim().replace(/^"|"$/g, ''));
          return {
            id: Date.now() + index,
            tahunSemester: values[indexes.tahunSemester] || tahunSemester,
            tanggal: values[indexes.tanggal] || '',
            nomorSPD: values[indexes.nomorSPD] || '',
            nama: values[indexes.nama] || '',
            nip: values[indexes.nip] || '',
            uraian: values[indexes.uraian] || '',
          };
        })
        .filter((item) => item.nomorSPD || item.nama || item.nip);

      setData((current) => [...parsed, ...current]);
      setPage(1);
      setNotice({
        title: 'Impor selesai',
        message: `${parsed.length} data SPD berhasil dibaca dari file CSV.`,
      });
      event.target.value = '';
    };
    reader.readAsText(file);
  }

  function toggleSort(key: keyof SPDItem) {
    setSort((current) => ({
      key,
      direction: current?.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }));
  }

  function bukaEdit(item: SPDItem) {
    const [mulai, selesai] = item.tanggal.includes(' s.d. ')
      ? item.tanggal.split(' s.d. ').map((s) => s.trim())
      : [item.tanggal, item.tanggal];
    setEditingItem(item);
    setFormEdit({
      tahunSemester: item.tahunSemester || tahunSemesterOptions[0],
      tanggalMulai: mulai === '-' ? '' : mulai,
      tanggalSelesai: selesai === '-' ? '' : selesai,
      nomorSPD: item.nomorSPD,
      nama: item.nama,
      nip: item.nip,
      uraian: item.uraian,
    });
  }

  async function simpanEdit(event: FormEvent) {
    event.preventDefault();
    if (!editingItem) return;
    const tanggalStr =
      formEdit.tanggalMulai && formEdit.tanggalSelesai
        ? formEdit.tanggalMulai === formEdit.tanggalSelesai
          ? formEdit.tanggalMulai
          : `${formEdit.tanggalMulai} s.d. ${formEdit.tanggalSelesai}`
        : formEdit.tanggalMulai || formEdit.tanggalSelesai || editingItem.tanggal;
    try {
      await spdService.update(editingItem.id, {
        tanggal_berangkat: formEdit.tanggalMulai || undefined,
        tanggal_kembali: formEdit.tanggalSelesai || undefined,
        tujuan: formEdit.uraian.trim() || undefined,
      });
      setData((current) =>
        current.map((row) =>
          row.id === editingItem.id
            ? {
                ...row,
                tahunSemester: formEdit.tahunSemester,
                tanggal: tanggalStr,
                nomorSPD: formEdit.nomorSPD.trim() || row.nomorSPD,
                nama: formEdit.nama.trim() || row.nama,
                nip: formEdit.nip.trim() || row.nip,
                uraian: formEdit.uraian.trim() || row.uraian,
              }
            : row
        )
      );
      setEditingItem(null);
      setNotice({
        title: 'Data berhasil diperbarui',
        message: 'Perubahan data SPD telah disimpan.',
      });
    } catch (err) {
      setNotice({
        title: 'Gagal memperbarui SPD',
        message: err instanceof ApiError ? err.message : 'Gagal memperbarui data SPD.',
      });
    }
  }

  function hapusData(item: SPDItem) {
    setPendingDeleteAction(() => () => executeHapusData(item));
  }

  async function executeHapusData(item: SPDItem) {
    try {
      await spdService.delete(item.id);
      setData((current) => current.filter((row) => row.id !== item.id));
      setNotice({
        title: 'Data berhasil dihapus',
        message: 'Data SPD telah dihapus.',
      });
    } catch (err) {
      setNotice({
        title: 'Gagal menghapus SPD',
        message: err instanceof ApiError ? err.message : 'Gagal menghapus data SPD.',
      });
    }
  }

  return (
    <div className='px-4 py-6 sm:px-8 sm:py-8'>
      <div className='w-full'>
        <div className='min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7'>
          {notice && (
            <div
              role='status'
              aria-live='polite'
              className='fixed right-5 top-5 z-70 flex w-81.5 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]'
            >
              <div className='mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600'>
                <Check size={19} strokeWidth={2} />
              </div>
              <div className='min-w-0 flex-1 pr-1'>
                <p className='text-[12px] font-semibold text-[#24334D]'>{notice.title}</p>
                <p className='mt-1 text-[11px] leading-4 text-[#71819B]'>{notice.message}</p>
              </div>
              <button
                type='button'
                onClick={() => setNotice(null)}
                aria-label='Tutup notifikasi'
                className='shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100'
              >
                <X size={16} />
              </button>
            </div>
          )}

          <div className='w-full'>
            <div className='mb-5'>
              <h1 className='text-[22px] font-bold tracking-[-0.4px] text-[#172943]'>
                Surat Perjalanan Dinas Magang
              </h1>
              <p className='mt-2 text-[12px] leading-5 text-[#71819B]'>
                Kelola data Surat Perjalanan Dinas untuk kegiatan Magang.
              </p>
            </div>

            <section className='mb-6 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_3px_7px_rgba(31,52,80,0.08)]'>
              <div className='mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center'>
                <div className='min-w-0'>
                  <h2 className='text-[13px] font-bold text-[#172943]'>
                    Data Surat Perjalanan Dinas
                  </h2>
                  <p className='mt-1 text-[10px] text-[#8291A8]'>
                    Daftar dan kelola data SPD untuk kegiatan Magang.
                  </p>
                </div>
                <div className='flex flex-wrap items-center gap-2'>
                  <label className='inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#3569F6] px-3 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]'>
                    <Upload size={14} />
                    Impor Data SPD
                    <input type='file' accept='.csv' onChange={importData} className='hidden' />
                  </label>
                  <button
                    type='button'
                    onClick={syncData}
                    title='Sinkronisasi data'
                    aria-label='Sinkronisasi data'
                    className='flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] text-[#8295B0] transition hover:bg-blue-50 hover:text-[#3569F6]'
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              </div>
              <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
                <div className='flex h-9 min-w-0 max-w-130 flex-1 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3'>
                  <Search size={15} className='shrink-0 text-[#8EA3C0]' />
                  <input
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPage(1);
                    }}
                    placeholder='Cari nomor SPD, nama, NIP, atau uraian...'
                    className='w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]'
                  />
                </div>

                <select
                  value={tahunSemester}
                  onChange={(event) => {
                    setTahunSemester(event.target.value);
                    setPage(1);
                  }}
                  aria-label='Filter semester'
                  className='h-9 min-w-38.75 rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] text-[#52627A] outline-none focus:border-[#3569F6]'
                >
                  <option>Semua Semester</option>
                  {tahunSemesterOptions.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>
            </section>

            <div className='overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.04)]'>
              <div className='overflow-x-auto'>
                <table className='w-full min-w-237.5 border-collapse text-left'>
                  <thead>
                    <tr className='border-b border-[#E8EEF7] bg-[#EEF4FF]'>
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
                          className='px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]'
                        >
                          <button
                            type='button'
                            disabled={key === 'aksi'}
                            onClick={() => toggleSort(key === 'id' ? 'id' : (key as keyof SPDItem))}
                            className='inline-flex items-center gap-1.5 disabled:cursor-default'
                          >
                            {label}
                            {key !== 'aksi' && <ArrowUpDown size={11} className='text-[#8295B0]' />}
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
                          className='border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#FCFDFF]'
                        >
                          <td className='px-3 py-3 text-[10px] text-[#465670]'>
                            {(safePage - 1) * pageSize + index + 1}
                          </td>
                          <td className='px-3 py-3 text-[10px] text-[#465670]'>
                            {item.tahunSemester}
                          </td>
                          <td className='px-3 py-3 text-[10px] text-[#465670]'>
                            {item.tanggal || '-'}
                          </td>
                          <td className='px-3 py-3 text-[10px] text-[#465670]'>
                            {item.nomorSPD || '-'}
                          </td>
                          <td className='px-3 py-3 text-[10px] text-[#465670]'>
                            {item.nama || '-'}
                          </td>
                          <td className='px-3 py-3 text-[10px] text-[#465670]'>
                            {item.nip || '-'}
                          </td>
                          <td className='px-3 py-3 text-[10px] text-[#465670]'>
                            {item.uraian || '-'}
                          </td>
                          <td className='px-3 py-3'>
                            <div className='flex items-center gap-1.5'>
                              <button
                                type='button'
                                onClick={() => bukaEdit(item)}
                                title='Edit SPD'
                                aria-label={`Edit SPD ${item.nama}`}
                                className='inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]'
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type='button'
                                onClick={() => hapusData(item)}
                                title='Hapus SPD'
                                aria-label={`Hapus SPD ${item.nama}`}
                                className='inline-flex h-8 w-8 items-center justify-center rounded-md border border-red-200 bg-white text-red-500 transition hover:bg-red-50'
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={8}
                          className='px-4 py-12 text-center text-[12px] text-[#8A99B0]'
                        >
                          Tidak ada data SPD yang sesuai.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className='flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between'>
                <p className='text-[10px] text-[#8291A8]'>
                  Menampilkan{' '}
                  <span className='font-semibold text-[#52627A]'>
                    {filteredData.length === 0 ? 0 : (safePage - 1) * pageSize + 1}
                    {'–'}
                    {Math.min(safePage * pageSize, filteredData.length)}
                  </span>{' '}
                  dari <span className='font-semibold text-[#52627A]'>{filteredData.length}</span>{' '}
                  data SPD
                </p>
                <div className='flex items-center justify-end gap-1.5'>
                  <button
                    type='button'
                    disabled={safePage <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    aria-label='Halaman sebelumnya'
                    className='flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40'
                  >
                    <ChevronLeft size={14} />
                  </button>
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                    <button
                      key={number}
                      type='button'
                      onClick={() => setPage(number)}
                      className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                        safePage === number
                          ? 'bg-[#3569F6] text-white'
                          : 'border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC]'
                      }`}
                    >
                      {number}
                    </button>
                  ))}
                  <button
                    type='button'
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                    aria-label='Halaman berikutnya'
                    className='flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40'
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* MODAL EDIT SPD */}
          {editingItem && (
            <div
              className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4'
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) setEditingItem(null);
              }}
            >
              <form
                onSubmit={simpanEdit}
                className='w-full max-w-lg rounded-xl border border-[#DCE5F1] bg-white shadow-2xl'
              >
                <div className='flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4'>
                  <div className='flex items-center gap-2.5'>
                    <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]'>
                      <Pencil size={16} />
                    </div>
                    <h2 className='text-[14px] font-bold text-[#172943]'>Edit Data SPD</h2>
                  </div>
                  <button
                    type='button'
                    onClick={() => setEditingItem(null)}
                    aria-label='Tutup modal'
                    className='rounded-md p-1 text-[#8291A8] hover:bg-[#F4F7FC] hover:text-[#172943]'
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className='space-y-3.5 p-5'>
                  <div>
                    <label className='mb-1 block text-[11px] font-semibold text-[#52627A]'>
                      Tahun Semester
                    </label>
                    <input
                      type='text'
                      value={formEdit.tahunSemester}
                      onChange={(e) => setFormEdit({ ...formEdit, tahunSemester: e.target.value })}
                      className='h-9 w-full rounded-md border border-[#DCE5F1] px-3 text-[12px] text-[#172943] outline-none focus:border-[#3569F6]'
                    />
                  </div>

                  <div className='grid grid-cols-2 gap-3'>
                    <div>
                      <label className='mb-1 block text-[11px] font-semibold text-[#52627A]'>
                        Tanggal Mulai
                      </label>
                      <input
                        type='date'
                        value={formEdit.tanggalMulai}
                        onChange={(e) => setFormEdit({ ...formEdit, tanggalMulai: e.target.value })}
                        className='h-9 w-full rounded-md border border-[#DCE5F1] px-3 text-[12px] text-[#172943] outline-none focus:border-[#3569F6]'
                      />
                    </div>
                    <div>
                      <label className='mb-1 block text-[11px] font-semibold text-[#52627A]'>
                        Tanggal Selesai
                      </label>
                      <input
                        type='date'
                        value={formEdit.tanggalSelesai}
                        onChange={(e) =>
                          setFormEdit({ ...formEdit, tanggalSelesai: e.target.value })
                        }
                        className='h-9 w-full rounded-md border border-[#DCE5F1] px-3 text-[12px] text-[#172943] outline-none focus:border-[#3569F6]'
                      />
                    </div>
                  </div>

                  <div>
                    <label className='mb-1 block text-[11px] font-semibold text-[#52627A]'>
                      Nomor SPD
                    </label>
                    <input
                      type='text'
                      value={formEdit.nomorSPD}
                      onChange={(e) => setFormEdit({ ...formEdit, nomorSPD: e.target.value })}
                      className='h-9 w-full rounded-md border border-[#DCE5F1] px-3 text-[12px] text-[#172943] outline-none focus:border-[#3569F6]'
                    />
                  </div>

                  <div className='grid grid-cols-2 gap-3'>
                    <div>
                      <label className='mb-1 block text-[11px] font-semibold text-[#52627A]'>
                        Nama Dosen
                      </label>
                      <input
                        type='text'
                        value={formEdit.nama}
                        onChange={(e) => setFormEdit({ ...formEdit, nama: e.target.value })}
                        className='h-9 w-full rounded-md border border-[#DCE5F1] px-3 text-[12px] text-[#172943] outline-none focus:border-[#3569F6]'
                      />
                    </div>
                    <div>
                      <label className='mb-1 block text-[11px] font-semibold text-[#52627A]'>
                        NIP
                      </label>
                      <input
                        type='text'
                        value={formEdit.nip}
                        onChange={(e) => setFormEdit({ ...formEdit, nip: e.target.value })}
                        className='h-9 w-full rounded-md border border-[#DCE5F1] px-3 text-[12px] text-[#172943] outline-none focus:border-[#3569F6]'
                      />
                    </div>
                  </div>

                  <div>
                    <label className='mb-1 block text-[11px] font-semibold text-[#52627A]'>
                      Uraian
                    </label>
                    <textarea
                      rows={2}
                      value={formEdit.uraian}
                      onChange={(e) => setFormEdit({ ...formEdit, uraian: e.target.value })}
                      className='w-full rounded-md border border-[#DCE5F1] p-3 text-[12px] text-[#172943] outline-none focus:border-[#3569F6]'
                    />
                  </div>
                </div>

                <div className='flex justify-end gap-2 border-t border-[#E8EEF7] px-5 py-3.5'>
                  <button
                    type='button'
                    onClick={() => setEditingItem(null)}
                    className='h-9 rounded-md border border-[#DCE5F1] bg-white px-4 text-[11px] font-semibold text-[#52627A] hover:bg-[#F4F7FC]'
                  >
                    Batal
                  </button>
                  <button
                    type='submit'
                    className='inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white hover:bg-[#2857E4]'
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
            title='Konfirmasi Hapus'
            description='Apakah Anda yakin ingin menghapus data ini?'
            confirmLabel='Hapus'
            cancelLabel='Batal'
            onClose={() => setPendingDeleteAction(null)}
            onConfirm={() => {
              const action = pendingDeleteAction;
              setPendingDeleteAction(null);
              if (action) void action();
            }}
          />
        </div>
      </div>
    </div>
  );
}
