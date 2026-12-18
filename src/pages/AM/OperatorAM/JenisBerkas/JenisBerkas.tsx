import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';
import { setDummyFallbackStatus } from '../../../../services/api';

type StatusBerkas = 'Aktif' | 'Tidak Aktif';

type JenisBerkasItem = {
  id: number;
  nama: string;
  keterangan: string;
  status: StatusBerkas;
  diperbarui: string;
  file: File | null;
  namaFile: string;
};

type FormData = {
  nama: string;
  keterangan: string;
  status: StatusBerkas;
  file: File | null;
};

const initialData: JenisBerkasItem[] = [
  {
    id: 1,
    nama: 'APKCG',
    keterangan: 'APKCG',
    status: 'Tidak Aktif',
    diperbarui: '2019-09-27 01:49:55',
    file: null,
    namaFile: 'APKCG.pdf',
  },
  {
    id: 2,
    nama: 'TUGAS INDIVIDU',
    keterangan:
      'Bacalah dan tontonlah materi pembekalan PLP Adaptif dengan baik. Berikanlah jawaban atas pertanyaan',
    status: 'Tidak Aktif',
    diperbarui: '2024-03-19 07:48:32',
    file: null,
    namaFile: 'Tugas_Individu.pdf',
  },
  {
    id: 3,
    nama: 'draft laporan akhir kegiatan mengajar dan non meng',
    keterangan:
      'draft laporan akhir kegiatan mengajar dan non mengajar (file bentuk pdf maksimal 5 Mb)',
    status: 'Aktif',
    diperbarui: '2022-09-12 02:46:48',
    file: null,
    namaFile: 'Draft_Laporan_Akhir.pdf',
  },
  {
    id: 4,
    nama: 'Jurnal Mingguan',
    keterangan: 'Jurnal Mingguan',
    status: 'Aktif',
    diperbarui: '2023-03-07 01:23:13',
    file: null,
    namaFile: 'Jurnal_Mingguan.pdf',
  },
  {
    id: 5,
    nama: 'Laporan hasil Observasi PLP 1',
    keterangan:
      'Laporan Akhir hasil Pelaksanaan PLP 1 (dalam bentuk pdf maksimal 5 Mb)',
    status: 'Tidak Aktif',
    diperbarui: '2024-03-19 07:48:19',
    file: null,
    namaFile: 'Laporan_Observasi_PLP1.pdf',
  },
  {
    id: 6,
    nama: 'Laporan Kegiatan Mengajar',
    keterangan:
      'Laporan Akhir individu kegiatan Mengajar (file bentuk pdf maksimal 5 Mb)',
    status: 'Aktif',
    diperbarui: '2021-09-24 07:21:47',
    file: null,
    namaFile: 'Laporan_Kegiatan_Mengajar.pdf',
  },
  {
    id: 7,
    nama: 'Laporan Kegiatan Nonmengajar',
    keterangan:
      'Laporan Akhir individu kegiatan nonmengajar (file bentuk pdf maksimal 5 Mb)',
    status: 'Aktif',
    diperbarui: '2021-09-24 07:22:00',
    file: null,
    namaFile: 'Laporan_Kegiatan_Nonmengajar.pdf',
  },
  {
    id: 8,
    nama: 'Laporan Aktivitas Orientasi dan Observasi',
    keterangan: 'Laporan Aktivitas Orientasi dan Observasi',
    status: 'Aktif',
    diperbarui: '2026-09-22 00:50:43',
    file: null,
    namaFile: 'Laporan_Orientasi_Observasi.pdf',
  },
  {
    id: 9,
    nama: 'Laporan hasil observasi (PLP I)',
    keterangan: 'Laporan hasil observasi (PLP I)',
    status: 'Tidak Aktif',
    diperbarui: '2023',
    file: null,
    namaFile: 'Laporan_Hasil_Observasi_PLP1.pdf',
  },
];

const emptyForm: FormData = {
  nama: '',
  keterangan: '',
  status: 'Aktif',
  file: null,
};

const inputClass =
  'mt-1.5 h-10 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[11px] text-[#354760] outline-none transition focus:border-[#3569F6]';

export default function JenisBerkasAM() {
  const [data, setData] = useState<JenisBerkasItem[]>(initialData);
  const [pendingDeleteAction, setPendingDeleteAction] = useState<
    (() => void | Promise<void>) | null
  >(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [viewingItem, setViewingItem] = useState<JenisBerkasItem | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormData>({ ...emptyForm });

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [syncing, setSyncing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const pageSize = 10;

  useEffect(() => {
    setDummyFallbackStatus(
      true,
      'Menampilkan data dummy dari FE karena endpoint Jenis Berkas Asistensi Mengajar di BE belum tersedia.',
    );
    return () => {
      setDummyFallbackStatus(false);
    };
  }, []);

  // PENCARIAN DATA
  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) =>
      [item.nama, item.keterangan, item.status, item.namaFile, item.diperbarui]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [data, search]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));

  const safePage = Math.min(page, totalPages);

  const visibleData = filteredData.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  // NOTIFIKASI
  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3500);
  }

  // TAMBAH DATA
  function openAdd() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    setModalOpen(true);
  }

  // EDIT DATA
  function openEdit(item: JenisBerkasItem) {
    setEditingId(item.id);

    setForm({
      nama: item.nama,
      keterangan: item.keterangan,
      status: item.status,
      file: null,
    });

    setError('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    setModalOpen(true);
  }

  // LIHAT DETAIL JENIS BERKAS
  function openView(item: JenisBerkasItem) {
    setViewingItem(item);
  }

  // TUTUP DETAIL
  function closeView() {
    setViewingItem(null);
  }

  // TUTUP MODAL
  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setError('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  // PILIH FILE
  function handleFileChange(file: File | undefined) {
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran file maksimal 5 MB.');

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      return;
    }

    setError('');

    setForm((current) => ({
      ...current,
      file,
    }));
  }

  // SIMPAN DATA
  function saveData(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.nama.trim()) {
      setError('Nama jenis berkas wajib diisi.');
      return;
    }

    if (!form.keterangan.trim()) {
      setError('Keterangan wajib diisi.');
      return;
    }

    const waktu = new Date().toLocaleString('sv-SE').replace('T', ' ');
    const existingItem = data.find((item) => item.id === editingId);

    const newData = {
      nama: form.nama.trim(),
      keterangan: form.keterangan.trim(),
      status: form.status,
      diperbarui: waktu,
      file: form.file ?? existingItem?.file ?? null,
      namaFile: form.file?.name ?? existingItem?.namaFile ?? '',
    };

    if (editingId !== null) {
      setData((current) =>
        current.map((item) =>
          item.id === editingId ? { ...item, ...newData } : item,
        ),
      );

      showNotice('Jenis berkas berhasil diperbarui.');
    } else {
      setData((current) => [
        {
          id: Date.now(),
          ...newData,
        },
        ...current,
      ]);

      setPage(1);
      showNotice('Jenis berkas berhasil ditambahkan.');
    }

    closeModal();
  }

  // HAPUS DATA
  function deleteData(id: number) {
    setPendingDeleteAction(() => () => executeDeleteData(id));
    return;
  }

  function executeDeleteData(id: number) {
    setData((current) => current.filter((item) => item.id !== id));

    setPage(1);
    showNotice('Jenis berkas berhasil dihapus.');
  }

  // DOWNLOAD FILE
  function downloadFile(item: JenisBerkasItem) {
    if (!item.file) {
      showNotice('File contoh belum tersedia untuk diunduh.');
      return;
    }

    const url = URL.createObjectURL(item.file);
    const link = document.createElement('a');

    link.href = url;
    link.download = item.namaFile;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // REFRESH DATA
  function handleRefresh() {
    if (syncing) return;

    setSyncing(true);
    setSearch('');
    setPage(1);

    window.setTimeout(() => {
      setSyncing(false);
      showNotice('Data jenis berkas berhasil diperbarui.');
    }, 1000);
  }

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Jenis Berkas Asistensi Mengajar
          </h1>

          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola jenis berkas dan dokumen yang digunakan dalam kegiatan
            Asistensi Mengajar.
          </p>
        </div>

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Jenis Berkas Asistensi Mengajar
            </h2>

            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan kelola jenis berkas, keterangan, lampiran, dan status
              berkas.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            <div className="flex h-9 w-full max-w-130 min-w-0 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama berkas, keterangan, atau status..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="ml-auto flex shrink-0 items-center justify-end gap-2">
              <button
                type="button"
                onClick={openAdd}
                className="items-center bg-[#3569F6] text-white transition hover:bg-[#2857E4] inline-flex h-9 min-w-35 justify-center gap-1.5 whitespace-nowrap rounded-md px-4 text-[11px] font-semibold"
              >
                <Plus size={15} />
                Tambah Data
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={syncing}
                title="Refresh data"
                aria-label="Refresh data"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={15}
                  className={syncing ? 'animate-spin' : ''}
                />
              </button>
            </div>
          </div>
        </div>

        {/* NOTIFIKASI */}
        {notice && (
          <div
            role="status"
            className="fixed right-5 top-5 z-70 flex w-81.5 max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-lg"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-[#24334D]">
                Berhasil
              </p>

              <p className="mt-1 text-[11px] leading-4 text-[#71819B]">
                {notice}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Tutup notifikasi"
              className="text-[#52627A] hover:text-[#172943]"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* TABEL */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-262.5 border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[6%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO
                  </th>

                  <th className="w-[21%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    NAMA JENIS BERKAS
                  </th>

                  <th className="w-[29%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    KETERANGAN
                  </th>

                  <th className="w-[13%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    BERKAS
                  </th>

                  <th className="w-[11%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    STATUS
                  </th>

                  <th className="w-[13%] px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    DIPERBARUI
                  </th>

                  <th className="w-[7%] px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    AKSI
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleData.length > 0 ? (
                  visibleData.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF1F7] transition last:border-b-0 hover:bg-[#FCFDFF]"
                    >
                      <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                        {(safePage - 1) * pageSize + index + 1}
                      </td>

                      <td className="px-3 py-4 text-[10px] font-semibold text-[#273750]">
                        {item.nama}
                      </td>

                      <td className="px-3 py-4 text-[10px] leading-5 text-[#465670]">
                        <span className="line-clamp-3">{item.keterangan}</span>
                      </td>

                      {/* BERKAS - TULISAN BIASA */}
                      <td className="px-3 py-4">
                        {item.namaFile ? (
                          <div className="mx-auto grid w-full max-w-37.5 grid-cols-[16px_minmax(0,1fr)] items-center gap-2">
                            <FileText
                              size={15}
                              className="shrink-0 text-[#3569F6]"
                            />

                            <span
                              className="truncate text-left text-[10px] text-[#52627A]"
                              title={item.namaFile}
                            >
                              {item.namaFile}
                            </span>
                          </div>
                        ) : (
                          <span className="block text-center text-[10px] text-[#A0AEC0]">
                            -
                          </span>
                        )}
                      </td>

                      {/* STATUS */}
                      <td className="px-3 py-4 text-center">
                        {item.status === 'Aktif' ? (
                          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-600">
                            Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-1 text-[9px] font-semibold text-red-600">
                            Tidak Aktif
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-4 text-[10px] text-[#465670]">
                        {item.diperbarui}
                      </td>

                      {/* AKSI: LIHAT, EDIT, HAPUS */}
                      <td className="px-3 py-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openView(item)}
                            title="Lihat detail jenis berkas"
                            aria-label="Lihat detail jenis berkas"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            title="Edit jenis berkas"
                            aria-label="Edit jenis berkas"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteData(item.id)}
                            title="Hapus jenis berkas"
                            aria-label="Hapus jenis berkas"
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#FFB8B8] bg-white text-[#FF3333] transition hover:bg-red-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-12 text-center text-[11px] text-[#91A0B5]"
                    >
                      Tidak ada data jenis berkas yang sesuai dengan pencarian.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredData.length > 0 ? (safePage - 1) * pageSize + 1 : 0}
                {'–'}
                {Math.min(safePage * pageSize, filteredData.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredData.length}
              </span>{' '}
              data
            </p>

            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={safePage === 1}
                aria-label="Halaman sebelumnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setPage(number)}
                    className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                      safePage === number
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
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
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

      {/* MODAL LIHAT DETAIL */}
      {viewingItem && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeView();
          }}
        >
          <div className="w-full max-w-130 overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <Eye size={17} />
                </div>
                <div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    Detail Jenis Berkas
                  </h2>
                  <p className="mt-1 text-[10px] text-[#8291A8]">
                    Informasi lengkap jenis berkas Asistensi Mengajar.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeView}
                aria-label="Tutup detail"
                className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={17} />
              </button>
            </div>

            <div className="space-y-4 px-5 py-5">
              <div>
                <p className="text-[10px] font-semibold text-[#8291A8]">
                  Nama Jenis Berkas
                </p>
                <p className="mt-1 text-[12px] font-semibold text-[#273750]">
                  {viewingItem.nama}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold text-[#8291A8]">
                  Keterangan
                </p>
                <p className="mt-1 whitespace-pre-wrap text-[11px] leading-5 text-[#465670]">
                  {viewingItem.keterangan}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-semibold text-[#8291A8]">
                    Status
                  </p>
                  <div className="mt-1">
                    {viewingItem.status === 'Aktif' ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-600">
                        Aktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-1 text-[9px] font-semibold text-red-600">
                        Tidak Aktif
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-semibold text-[#8291A8]">
                    Terakhir Diperbarui
                  </p>
                  <p className="mt-1 text-[11px] text-[#465670]">
                    {viewingItem.diperbarui}
                  </p>
                </div>
              </div>

              {/* NAMA FILE DAN IKON DOWNLOAD */}
              <div className="border-t border-[#E8EEF7] pt-4">
                <p className="mb-2 text-[10px] font-semibold text-[#8291A8]">
                  Berkas
                </p>

                <div className="flex items-center justify-between gap-3 rounded-md border border-[#E3EAF5] bg-[#F8FAFF] px-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <FileText size={16} className="shrink-0 text-[#3569F6]" />

                    <span
                      className="truncate text-[11px] text-[#465670]"
                      title={viewingItem.namaFile}
                    >
                      {viewingItem.namaFile || 'Belum ada berkas'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => downloadFile(viewingItem)}
                    title="Unduh berkas"
                    aria-label="Unduh berkas"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF] active:bg-blue-100"
                  >
                    <Download size={15} />
                  </button>
                </div>
              </div>

              {/* TOMBOL TUTUP SAJA */}
              <div className="flex justify-end border-t border-[#E8EEF7] pt-3">
                <button
                  type="button"
                  onClick={closeView}
                  className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-slate-50"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="max-h-[92vh] w-full max-w-130 overflow-y-auto rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    {editingId !== null ? (
                      <Pencil size={17} />
                    ) : (
                      <Plus size={17} />
                    )}
                  </div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    {editingId !== null
                      ? 'Edit Jenis Berkas'
                      : 'Tambah Jenis Berkas'}
                  </h2>
                </div>

                <p className="mt-1 text-[10px] text-[#8291A8]">
                  Lengkapi informasi jenis berkas Asistensi Mengajar.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal"
                className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={saveData} className="space-y-4 px-5 py-5">
              {/* NAMA JENIS BERKAS */}
              <div>
                <label
                  htmlFor="nama-berkas"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Nama Jenis Berkas <span className="text-red-500">*</span>
                </label>

                <input
                  id="nama-berkas"
                  type="text"
                  required
                  value={form.nama}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      nama: event.target.value,
                    }))
                  }
                  placeholder="Masukkan nama jenis berkas"
                  className={inputClass}
                />
              </div>

              {/* STATUS */}
              <div>
                <label
                  htmlFor="status-berkas"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Status <span className="text-red-500">*</span>
                </label>

                <select
                  id="status-berkas"
                  value={form.status}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      status: event.target.value as StatusBerkas,
                    }))
                  }
                  className={inputClass}
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Tidak Aktif">Tidak Aktif</option>
                </select>
              </div>

              {/* KETERANGAN */}
              <div>
                <label
                  htmlFor="keterangan-berkas"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Keterangan <span className="text-red-500">*</span>
                </label>

                <textarea
                  id="keterangan-berkas"
                  required
                  rows={3}
                  value={form.keterangan}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      keterangan: event.target.value,
                    }))
                  }
                  placeholder="Masukkan keterangan jenis berkas"
                  className="mt-1.5 w-full resize-none rounded-md border border-[#DCE5F1] bg-white px-3 py-2.5 text-[11px] leading-5 text-[#354760] outline-none transition placeholder:text-[#91A0B5] focus:border-[#3569F6]"
                />
              </div>

              {/* LAMPIRKAN FILE */}
              <div>
                <label
                  htmlFor="upload-berkas"
                  className="text-[10px] font-semibold text-[#43536B]"
                >
                  Lampirkan File
                </label>

                <div className="mt-1.5 rounded-md border border-dashed border-[#B8CCFF] bg-[#F8FAFF] p-3">
                  <input
                    ref={fileInputRef}
                    id="upload-berkas"
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={(event) =>
                      handleFileChange(event.target.files?.[0])
                    }
                    className="w-full text-[10px] text-[#52627A] file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#EEF4FF] file:px-3 file:py-2 file:text-[10px] file:font-semibold file:text-[#3569F6] hover:file:bg-blue-100"
                  />

                  <p className="mt-2 text-[9px] text-[#91A0B5]">
                    Maksimal ukuran file 5 MB.
                  </p>

                  {form.file && (
                    <div className="mt-3 flex items-center gap-2 rounded-md border border-blue-100 bg-blue-50 px-3 py-2">
                      <FileText size={15} className="shrink-0 text-blue-600" />

                      <span className="min-w-0 flex-1 truncate text-[10px] text-blue-700">
                        {form.file.name}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          setForm((current) => ({
                            ...current,
                            file: null,
                          }));

                          if (fileInputRef.current) {
                            fileInputRef.current.value = '';
                          }
                        }}
                        className="text-red-500 hover:text-red-700"
                        title="Batalkan file baru"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* ERROR */}
              {error && (
                <p
                  role="alert"
                  className="rounded-md border border-red-100 bg-red-50 px-3 py-2 text-[10px] text-red-600"
                >
                  {error}
                </p>
              )}

              {/* TOMBOL */}
              <div className="flex justify-end gap-2 border-t border-[#E8EEF7] pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="inline-flex h-9 items-center rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4] justify-center gap-1.5"
                >
                  <Check size={14} />
                  {editingId !== null ? 'Simpan Perubahan' : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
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
