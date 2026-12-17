import {
  Bold,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Italic,
  List,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';
import { amService } from '../../../../services';
import { setDummyFallbackStatus } from '../../../../services/api';

type ViconStatus = 'Aktif' | 'Tidak Aktif';

type ViconFoto = {
  name: string;
  type: string;
  size: number;
  dataUrl: string;
};

type ViconItem = {
  id: number;
  namaKegiatan: string;
  tanggal: string;
  linkVicon: string;
  linkRekaman: string;
  status: ViconStatus;
  deskripsi: string;
  foto: ViconFoto | null;
};

const STORAGE_KEY = 'dosen-am-link-vicon';
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB

const todayIso = () => new Date().toISOString().slice(0, 10);

const INITIAL_VICON_DATA: ViconItem[] = [
  {
    id: 1,
    namaKegiatan: 'Pembekalan & Pengarahan Mahasiswa AM',
    tanggal: '2026-09-14',
    linkVicon: 'https://meet.google.com/und-am26-pbk',
    linkRekaman: 'https://drive.google.com/file/rec-am26-pbk',
    status: 'Aktif',
    deskripsi:
      'Pembekalan awal pelaksanaan Asistensi Mengajar mengenai tata tertib sekolah mitra, penyusunan perangkat ajar, dan pelaporan jurnal harian.',
    foto: null,
  },
  {
    id: 2,
    namaKegiatan: 'Sosialisasi Pelaksanaan Asistensi Mengajar',
    tanggal: '2026-09-16',
    linkVicon: 'https://meet.google.com/und-am26-sos',
    linkRekaman: '',
    status: 'Aktif',
    deskripsi:
      'Koordinasi teknis antara Dosen Pembimbing Lapangan, Guru Pamong, dan mahasiswa peserta AM terkait jadwal observasi dan asistensi.',
    foto: null,
  },
  {
    id: 3,
    namaKegiatan: 'Evaluasi Tengah Semester Asistensi Mengajar',
    tanggal: '2026-10-20',
    linkVicon: 'https://meet.google.com/und-am26-eval',
    linkRekaman: 'https://drive.google.com/file/rec-am26-eval',
    status: 'Tidak Aktif',
    deskripsi:
      'Sesi monitoring progres pembelajaran di kelas serta umpan balik kendala lapangan bersama mahasiswa bimbingan.',
    foto: null,
  },
];

function formatTanggal(isoDate: string): string {
  if (!isoDate) return '-';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function loadStoredVicon(): ViconItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_VICON_DATA;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_VICON_DATA;
  } catch {
    return INITIAL_VICON_DATA;
  }
}

export default function LinkVicon() {
  const [items, setItems] = useState<ViconItem[]>(loadStoredVicon);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formNama, setFormNama] = useState('');
  const [formLinkVicon, setFormLinkVicon] = useState('');
  const [formTanggal, setFormTanggal] = useState(todayIso);
  const [formStatus, setFormStatus] = useState<ViconStatus>('Aktif');
  const [formDeskripsi, setFormDeskripsi] = useState('');
  const [formLinkRekaman, setFormLinkRekaman] = useState('');
  const [formFoto, setFormFoto] = useState<ViconFoto | null>(null);
  const [formError, setFormError] = useState('');

  const [detailItem, setDetailItem] = useState<ViconItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ViconItem | null>(null);
  const [notice, setNotice] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadFromBackend = useCallback(async () => {
    try {
      const res = await amService.listVicon();
      const mapped: ViconItem[] = (res.data ?? []).map((v) => ({
        id: v.id,
        namaKegiatan: v.nama || '-',
        tanggal: (v.tanggal_jadwal || v.created_at || todayIso()).slice(0, 10),
        linkVicon: v.link_vicon || '#',
        linkRekaman: v.link_recording || '',
        status: 'Aktif',
        deskripsi: '-',
        foto: null,
      }));

      if (mapped.length > 0) {
        setItems(mapped);
        setDummyFallbackStatus(false);
      } else {
        setItems(loadStoredVicon());
        setDummyFallbackStatus(true);
      }
    } catch {
      setItems(loadStoredVicon());
      setDummyFallbackStatus(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return loadFromBackend();
    });
    return () => {
      active = false;
      setDummyFallbackStatus(false);
    };
  }, [loadFromBackend]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return items;
    return items.filter((item) =>
      [
        item.namaKegiatan,
        item.tanggal,
        item.linkVicon,
        item.linkRekaman,
        item.status,
      ].some((val) => val.toLowerCase().includes(keyword)),
    );
  }, [items, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const visible = filtered.slice(startIndex, startIndex + pageSize);

  const openAddModal = () => {
    setEditingId(null);
    setFormNama('');
    setFormLinkVicon('');
    setFormTanggal(todayIso());
    setFormStatus('Aktif');
    setFormDeskripsi('');
    setFormLinkRekaman('');
    setFormFoto(null);
    setFormError('');
    setFormModalOpen(true);
  };

  const openEditModal = (item: ViconItem) => {
    setEditingId(item.id);
    setFormNama(item.namaKegiatan);
    setFormLinkVicon(item.linkVicon);
    setFormTanggal(item.tanggal || todayIso());
    setFormStatus(item.status);
    setFormDeskripsi(item.deskripsi);
    setFormLinkRekaman(item.linkRekaman);
    setFormFoto(item.foto);
    setFormError('');
    setFormModalOpen(true);
  };

  const applyFormat = (format: 'bold' | 'italic' | 'list') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = formDeskripsi.slice(start, end);

    let inserted = '';
    if (format === 'bold') {
      inserted = `**${selected || 'teks tebal'}**`;
    } else if (format === 'italic') {
      inserted = `*${selected || 'teks miring'}*`;
    } else {
      const lines = (selected || 'poin kegiatan')
        .split('\n')
        .map((line) => (line.startsWith('- ') ? line : `- ${line}`));
      inserted = lines.join('\n');
    }

    const updated =
      formDeskripsi.slice(0, start) + inserted + formDeskripsi.slice(end);
    setFormDeskripsi(updated);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + inserted.length, start + inserted.length);
    });
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    const isValidType =
      lower.endsWith('.jpg') ||
      lower.endsWith('.jpeg') ||
      lower.endsWith('.png') ||
      lower.endsWith('.pdf');
    if (!isValidType) {
      setFormError('Format file harus .jpg, .jpeg, .png, atau .pdf.');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setFormError('Ukuran file maksimal 2 MB.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormFoto({
        name: file.name,
        type: file.type,
        size: file.size,
        dataUrl: typeof reader.result === 'string' ? reader.result : '',
      });
      setFormError('');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitForm = (event: FormEvent) => {
    event.preventDefault();
    if (!formNama.trim() || !formLinkVicon.trim() || !formTanggal) {
      setFormError('Nama Kegiatan, Link Vicon, dan Tanggal Link wajib diisi.');
      return;
    }

    const normalizedLink = /^https?:\/\//i.test(formLinkVicon.trim())
      ? formLinkVicon.trim()
      : `https://${formLinkVicon.trim()}`;
    const trimmedRekaman = formLinkRekaman.trim();
    const normalizedRekaman =
      trimmedRekaman && !/^https?:\/\//i.test(trimmedRekaman)
        ? `https://${trimmedRekaman}`
        : trimmedRekaman;

    if (editingId !== null) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                namaKegiatan: formNama.trim(),
                tanggal: formTanggal,
                linkVicon: normalizedLink,
                linkRekaman: normalizedRekaman,
                status: formStatus,
                deskripsi: formDeskripsi.trim(),
                foto: formFoto,
              }
            : item,
        ),
      );
      setNotice('Data Link Vicon berhasil diperbarui.');
    } else {
      const nextId =
        items.reduce((max, item) => (item.id > max ? item.id : max), 0) + 1;
      const newItem: ViconItem = {
        id: nextId,
        namaKegiatan: formNama.trim(),
        tanggal: formTanggal,
        linkVicon: normalizedLink,
        linkRekaman: normalizedRekaman,
        status: formStatus,
        deskripsi: formDeskripsi.trim(),
        foto: formFoto,
      };
      setItems((prev) => [newItem, ...prev]);
      setPage(1);
      setNotice('Data Link Vicon berhasil ditambahkan.');
    }

    setFormModalOpen(false);
  };

  const handleRefresh = () => {
    setSearch('');
    setPage(1);
    void loadFromBackend();
    setNotice('Daftar Link Vicon berhasil diperbarui.');
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    setDeleteTarget(null);
    setNotice('Data Link Vicon berhasil dihapus.');
  };

  const handleDownloadFile = (foto: ViconFoto) => {
    const anchor = document.createElement('a');
    anchor.href = foto.dataUrl;
    anchor.download = foto.name;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* Judul & Subjudul Halaman */}
        <header className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Link Vicon
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola jadwal, tautan video conference, dan rekaman kegiatan
            Asistensi Mengajar.
          </p>
        </header>

        {/* Card 1: Card Pencarian & Aksi */}
        <section className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="mb-3">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Daftar Link Video Conference
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari kegiatan video conference atau tambahkan tautan baru untuk
              mahasiswa bimbingan.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex h-9 w-full max-w-130 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={14} className="shrink-0 text-[#7B92B2]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama kegiatan, link, atau status..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#8EA3C0]"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-3.5 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]"
              >
                <Plus size={14} />
                Tambah Data
              </button>
              <button
                type="button"
                title="Refresh data"
                aria-label="Refresh data"
                onClick={handleRefresh}
                className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>
        </section>

        {/* Card 2: Card Tabel */}
        <section className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-230 border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF] text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                  <th className="w-12.5 px-3 py-3">NO.</th>
                  <th className="px-3 py-3">NAMA KEGIATAN</th>
                  <th className="w-35 px-3 py-3">TANGGAL PELAKSANAAN</th>
                  <th className="px-3 py-3">LINK VICON</th>
                  <th className="px-3 py-3">LINK REKAMAN VICON</th>
                  <th className="w-27.5 px-3 py-3 text-center">STATUS</th>
                  <th className="w-32.5 px-3 py-3 text-center">AKSI</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#EDF1F7] text-[10px] text-[#465670] last:border-b-0 hover:bg-[#FCFDFF]"
                  >
                    <td className="px-3 py-3">{startIndex + idx + 1}</td>
                    <td className="px-3 py-3 font-semibold text-[#273750]">
                      {item.namaKegiatan}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {formatTanggal(item.tanggal)}
                    </td>
                    <td className="max-w-55 truncate px-3 py-3">
                      <a
                        href={item.linkVicon}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#3569F6] hover:underline"
                      >
                        <span className="truncate">{item.linkVicon}</span>
                        <ExternalLink size={11} className="shrink-0" />
                      </a>
                    </td>
                    <td className="max-w-55 truncate px-3 py-3">
                      {item.linkRekaman ? (
                        <a
                          href={item.linkRekaman}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#3569F6] hover:underline"
                        >
                          <span className="truncate">{item.linkRekaman}</span>
                          <ExternalLink size={11} className="shrink-0" />
                        </a>
                      ) : (
                        <span className="text-[#91A4BF]">-</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-center">
                      {item.status === 'Aktif' ? (
                        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-700">
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[9px] font-semibold text-rose-600">
                          Tidak Aktif
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          title="Detail"
                          aria-label={`Detail ${item.namaKegiatan}`}
                          onClick={() => setDetailItem(item)}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          type="button"
                          title="Edit data"
                          aria-label={`Edit ${item.namaKegiatan}`}
                          onClick={() => openEditModal(item)}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-blue-200 bg-white text-blue-500 transition hover:bg-blue-50"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          title="Hapus"
                          aria-label={`Hapus ${item.namaKegiatan}`}
                          onClick={() => setDeleteTarget(item)}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-[#FECACA] bg-white text-[#DC2626] transition hover:bg-rose-50"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {visible.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-[11px] text-[#8A99B0]"
                    >
                      Tidak ada data Link Vicon yang sesuai.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer Tabel */}
          <div className="flex flex-col gap-3 border-t border-[#EDF1F7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#71819B]">
              {filtered.length === 0
                ? 'Menampilkan 0 data'
                : `Menampilkan ${startIndex + 1}–${Math.min(startIndex + pageSize, filtered.length)} dari ${filtered.length} data`}
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Halaman sebelumnya"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#52627A] transition hover:bg-[#F4F7FC] disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                      pageNum === currentPage
                        ? 'bg-[#3569F6] text-white'
                        : 'border border-[#DCE5F1] text-[#52627A] hover:bg-[#F4F7FC]'
                    }`}
                  >
                    {pageNum}
                  </button>
                ),
              )}
              <button
                type="button"
                aria-label="Halaman berikutnya"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#52627A] transition hover:bg-[#F4F7FC] disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Modal Tambah & Edit Data */}
      {formModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setFormModalOpen(false);
          }}
        >
          <div className="w-full max-w-145 overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <h2 className="text-[15px] font-bold text-[#172943]">
                {editingId !== null ? 'Edit Link Vicon' : 'Tambah Link Vicon'}
              </h2>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setFormModalOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </header>

            <form
              onSubmit={handleSubmitForm}
              className="max-h-[80vh] overflow-y-auto p-5 space-y-3.5"
            >
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                  Nama Link / Nama Kegiatan{' '}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formNama}
                  onChange={(e) => setFormNama(e.target.value)}
                  placeholder="Masukkan nama kegiatan"
                  className="h-9 w-full rounded-md border border-[#B8CCFF] px-3 text-[12px] text-[#34445E] outline-none focus:border-[#3569F6]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                  Link Vicon <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formLinkVicon}
                  onChange={(e) => setFormLinkVicon(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="h-9 w-full rounded-md border border-[#B8CCFF] px-3 text-[12px] text-[#34445E] outline-none focus:border-[#3569F6]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                    Tanggal Link <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formTanggal}
                    onChange={(e) => setFormTanggal(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#B8CCFF] px-3 text-[12px] text-[#34445E] outline-none focus:border-[#3569F6]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) =>
                      setFormStatus(e.target.value as ViconStatus)
                    }
                    className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#34445E] outline-none focus:border-[#3569F6]"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Tidak Aktif">Tidak Aktif</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                  Deskripsi
                </label>
                <div className="overflow-hidden rounded-md border border-[#B8CCFF]">
                  <div className="flex items-center gap-1 border-b border-[#DCE5F1] bg-[#F8FAFD] px-2 py-1.5">
                    <button
                      type="button"
                      title="Tebal"
                      onClick={() => applyFormat('bold')}
                      className="rounded p-1 text-[#52627A] hover:bg-[#EEF4FF] hover:text-[#3569F6]"
                    >
                      <Bold size={13} />
                    </button>
                    <button
                      type="button"
                      title="Miring"
                      onClick={() => applyFormat('italic')}
                      className="rounded p-1 text-[#52627A] hover:bg-[#EEF4FF] hover:text-[#3569F6]"
                    >
                      <Italic size={13} />
                    </button>
                    <button
                      type="button"
                      title="Daftar"
                      onClick={() => applyFormat('list')}
                      className="rounded p-1 text-[#52627A] hover:bg-[#EEF4FF] hover:text-[#3569F6]"
                    >
                      <List size={13} />
                    </button>
                  </div>
                  <textarea
                    ref={textareaRef}
                    rows={3}
                    value={formDeskripsi}
                    onChange={(e) => setFormDeskripsi(e.target.value)}
                    placeholder="Tulis deskripsi atau catatan pelaksanaan..."
                    className="w-full px-3 py-2 text-[12px] text-[#34445E] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                  Link Rekaman Vicon (Opsional)
                </label>
                <input
                  type="text"
                  value={formLinkRekaman}
                  onChange={(e) => setFormLinkRekaman(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="h-9 w-full rounded-md border border-[#B8CCFF] px-3 text-[12px] text-[#34445E] outline-none focus:border-[#3569F6]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                  Foto (.jpg, .jpeg, .png, .pdf, maksimal 2 MB)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#B8CCFF] bg-[#F8FAFD] px-3 py-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded border border-[#B8CCFF] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#3569F6] hover:bg-[#EEF4FF]"
                    >
                      <Upload size={12} />
                      Pilih File
                    </button>
                    <span className="truncate text-[11px] text-[#71819B]">
                      {formFoto ? formFoto.name : 'Tidak ada file yang dipilih'}
                    </span>
                  </div>
                  {formFoto && (
                    <button
                      type="button"
                      onClick={() => setFormFoto(null)}
                      className="text-[11px] font-medium text-rose-600 hover:underline"
                    >
                      Hapus File
                    </button>
                  )}
                </div>
              </div>

              {formError && (
                <p className="text-[11px] font-medium text-rose-600">
                  {formError}
                </p>
              )}

              <footer className="flex justify-end gap-2 border-t border-[#E8EEF7] pt-3">
                <button
                  type="button"
                  onClick={() => setFormModalOpen(false)}
                  className="h-9 rounded-md border border-[#DCE5F1] bg-white px-4 text-[11px] font-semibold text-[#52627A] hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white hover:bg-[#2857E4]"
                >
                  Simpan
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Modal Detail */}
      {detailItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDetailItem(null);
          }}
        >
          <div className="w-full max-w-140 overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div>
                <h2 className="text-[15px] font-bold text-[#172943]">
                  Detail Link Vicon
                </h2>
                <p className="mt-0.5 text-[11px] text-[#71819B]">
                  {detailItem.namaKegiatan}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setDetailItem(null)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </header>

            <div className="max-h-[75vh] space-y-3 overflow-y-auto p-5 text-[12px] text-[#34445E]">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                    Tanggal Pelaksanaan
                  </p>
                  <p className="mt-0.5 font-semibold text-[#172943]">
                    {formatTanggal(detailItem.tanggal)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                    Status
                  </p>
                  <p className="mt-1">
                    {detailItem.status === 'Aktif' ? (
                      <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Aktif
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-semibold text-rose-600">
                        Tidak Aktif
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                  Link Vicon
                </p>
                <a
                  href={detailItem.linkVicon}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex items-center gap-1 break-all font-medium text-[#3569F6] hover:underline"
                >
                  {detailItem.linkVicon}
                  <ExternalLink size={12} className="shrink-0" />
                </a>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                  Link Rekaman Vicon
                </p>
                {detailItem.linkRekaman ? (
                  <a
                    href={detailItem.linkRekaman}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1 break-all font-medium text-[#3569F6] hover:underline"
                  >
                    {detailItem.linkRekaman}
                    <ExternalLink size={12} className="shrink-0" />
                  </a>
                ) : (
                  <p className="mt-0.5 text-[#91A4BF]">-</p>
                )}
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                  Deskripsi
                </p>
                <p className="mt-1 whitespace-pre-wrap rounded-md border border-[#E8EEF7] bg-[#F8FAFD] p-3 text-[11px] leading-5 text-[#40536F]">
                  {detailItem.deskripsi || '-'}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                  Lampiran Foto / Dokumen
                </p>
                {detailItem.foto ? (
                  detailItem.foto.type.startsWith('image/') ? (
                    <div className="mt-1.5 overflow-hidden rounded-lg border border-[#DCE5F1] bg-[#F8FAFD] p-2">
                      <img
                        src={detailItem.foto.dataUrl}
                        alt={detailItem.foto.name}
                        className="max-h-56 w-full rounded object-contain"
                      />
                      <p className="mt-1.5 text-center text-[10px] text-[#71819B]">
                        {detailItem.foto.name}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-[#DCE5F1] bg-[#F8FAFD] px-3 py-2.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <FileText
                          size={16}
                          className="shrink-0 text-[#3569F6]"
                        />
                        <span className="truncate text-[11px] font-medium text-[#273750]">
                          {detailItem.foto.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadFile(detailItem.foto!)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#3569F6] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#2857E4]"
                      >
                        <Download size={12} />
                        Unduh
                      </button>
                    </div>
                  )
                ) : (
                  <p className="mt-0.5 text-[#91A4BF]">Tidak ada lampiran.</p>
                )}
              </div>
            </div>

            <footer className="flex justify-end border-t border-[#E8EEF7] bg-[#F8FAFD] px-5 py-3">
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="rounded-md border border-[#DCE5F1] bg-white px-4 py-1.5 text-[11px] font-semibold text-[#52627A] hover:bg-slate-50"
              >
                Tutup
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Konfirmasi Hapus */}
      <DeleteConfirmModal
        isOpen={deleteTarget !== null}
        title="Konfirmasi Hapus Link Vicon"
        description={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus "${deleteTarget.namaKegiatan}"?`
            : undefined
        }
        confirmLabel="Hapus"
        cancelLabel="Batal"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 top-5 z-100 rounded-lg border border-emerald-200 bg-white px-4 py-3 text-xs font-medium text-[#273750] shadow-lg"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
