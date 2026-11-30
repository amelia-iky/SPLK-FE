import { useMemo, useState, type FormEvent } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  ClipboardList,
} from 'lucide-react';

export type PembimbingJenis =
  | 'AM: Guru'
  | 'KKN: Kepala Desa'
  | 'Magang: Mentor';

export type MasterPembimbingItem = {
  id: number;
  nama: string;
  email: string;
  noHp: string;
  jenis: PembimbingJenis;
  instansi: string;
};

const initialPembimbingData: MasterPembimbingItem[] = [
  {
    id: 1,
    nama: 'Made Arta, S.T.',
    email: 'made.arta@telkom.co.id',
    noHp: '081234567812',
    jenis: 'Magang: Mentor',
    instansi: 'PT Telkom Indonesia',
  },
  {
    id: 2,
    nama: 'Ni Made Rai Sukmadewi, S.T., M.T.',
    email: 'rai.sukma@bpdbali.id',
    noHp: '081987654321',
    jenis: 'Magang: Mentor',
    instansi: 'Bank BPD Bali',
  },
  {
    id: 3,
    nama: 'I Ketut Suartana, S.Pd.',
    email: 'suartana@sman1singaraja.sch.id',
    noHp: '081339876543',
    jenis: 'AM: Guru',
    instansi: 'SMA Negeri 1 Singaraja',
  },
  {
    id: 4,
    nama: 'Ni Putu Desy Arianti, M.Pd.',
    email: 'desy.arianti@smpn1sukasada.sch.id',
    noHp: '085239123456',
    jenis: 'AM: Guru',
    instansi: 'SMP Negeri 1 Sukasada',
  },
  {
    id: 5,
    nama: 'I Wayan Sugiarta, S.Sos.',
    email: 'perbekel@sangsit.desa.id',
    noHp: '087861234567',
    jenis: 'KKN: Kepala Desa',
    instansi: 'Desa Sangsit, Sawan, Buleleng',
  },
  {
    id: 6,
    nama: 'Gede Agus Darmayasa, S.E.',
    email: 'kades@kubutambahan.desa.id',
    noHp: '082145678901',
    jenis: 'KKN: Kepala Desa',
    instansi: 'Desa Kubutambahan, Buleleng',
  },
  {
    id: 7,
    nama: 'Gede Bayu Permana, S.Kom.',
    email: 'bayu.permana@baliprov.go.id',
    noHp: '081747820194',
    jenis: 'Magang: Mentor',
    instansi: 'Dinas Kominfo Provinsi Bali',
  },
];

const emptyPembimbingForm = {
  nama: '',
  email: '',
  noHp: '',
  jenis: 'AM: Guru' as PembimbingJenis,
  instansi: '',
};

export default function MasterPembimbing() {
  const [data, setData] = useState<MasterPembimbingItem[]>(initialPembimbingData);
  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState<'Semua' | PembimbingJenis>('Semua');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // Modal Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ ...emptyPembimbingForm });

  // Delete Confirmation
  const [deletingItem, setDeletingItem] = useState<MasterPembimbingItem | null>(null);

  // Notification
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return data.filter((item) => {
      const matchSearch =
        !keyword ||
        item.nama.toLowerCase().includes(keyword) ||
        item.email.toLowerCase().includes(keyword) ||
        item.noHp.includes(keyword) ||
        item.jenis.toLowerCase().includes(keyword) ||
        item.instansi.toLowerCase().includes(keyword);

      const matchJenis = filterJenis === 'Semua' || item.jenis === filterJenis;

      return matchSearch && matchJenis;
    });
  }, [data, search, filterJenis]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, page, pageSize]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ ...emptyPembimbingForm });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: MasterPembimbingItem) => {
    setEditingId(item.id);
    setFormData({
      nama: item.nama,
      email: item.email,
      noHp: item.noHp,
      jenis: item.jenis,
      instansi: item.instansi,
    });
    setIsModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();

    if (editingId) {
      setData((prev) =>
        prev.map((item) =>
          item.id === editingId ? { ...item, ...formData } : item
        )
      );
      showNotification(`Data pembimbing ${formData.nama} berhasil diperbarui.`);
    } else {
      const newItem: MasterPembimbingItem = {
        id: Date.now(),
        ...formData,
      };
      setData((prev) => [newItem, ...prev]);
      showNotification(`Pembimbing lapangan baru ${formData.nama} berhasil ditambahkan.`);
    }

    setIsModalOpen(false);
  };

  const handleDelete = () => {
    if (!deletingItem) return;
    setData((prev) => prev.filter((item) => item.id !== deletingItem.id));
    showNotification(`Data pembimbing ${deletingItem.nama} berhasil dihapus.`);
    setDeletingItem(null);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#093060]">
            Master Data Guru / Pembimbing Lapangan
          </h1>
          <p className="text-sm text-slate-500">
            Kelola master data pembimbing lapangan per program (AM: Guru, KKN: Kepala Desa, Magang: Mentor).
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-lg bg-[#3569F6] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2855D6]"
        >
          <Plus className="h-4 w-4" />
          Tambah Pembimbing
        </button>
      </div>

      {/* NOTIFIKASI */}
      {notification && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <Check className="h-4 w-4 text-emerald-600" />
          <span>{notification}</span>
        </div>
      )}

      {/* BANNER INFORMASI */}
      <div className="flex items-start gap-3 rounded-xl border border-[#B8CCFF] bg-[#EEF4FF] p-4 text-xs text-[#093060]">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#3569F6]" />
        <div>
          <p className="font-semibold text-[#1E40AF]">Keterangan Master Data Pembimbing Lapangan:</p>
          <p className="mt-0.5 text-slate-600 leading-relaxed">
            Data ini menggabungkan seluruh pembimbing mitra dari program MBKM: Guru Pamong untuk Asistensi Mengajar (AM),
            Kepala Desa / Perbekel untuk KKN, dan Mentor Lapangan untuk Magang. Anda dapat menyaring data berdasarkan jenis program.
          </p>
        </div>
      </div>

      {/* SEARCH & FILTER */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari berdasarkan nama, email, no HP, atau instansi..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-4 text-xs placeholder:text-slate-400 focus:border-[#3569F6] focus:outline-none focus:ring-1 focus:ring-[#3569F6]"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="font-medium text-slate-700">Filter Program / Jenis:</span>
          <select
            value={filterJenis}
            onChange={(e) => {
              setFilterJenis(e.target.value as 'Semua' | PembimbingJenis);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#3569F6] focus:outline-none"
          >
            <option value="Semua">Semua Jenis / Program</option>
            <option value="AM: Guru">AM: Guru</option>
            <option value="KKN: Kepala Desa">KKN: Kepala Desa</option>
            <option value="Magang: Mentor">Magang: Mentor</option>
          </select>
        </div>
      </div>

      {/* TABEL DATA */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-700">
              <tr>
                <th className="w-12 px-4 py-3 text-center">No</th>
                <th className="px-5 py-3">Nama</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">No. HP</th>
                <th className="px-5 py-3 text-center">Jenis</th>
                <th className="px-5 py-3">Instansi / Lokasi</th>
                <th className="w-28 px-5 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                    Tidak ada data pembimbing yang cocok dengan pencarian / filter.
                  </td>
                </tr>
              ) : (
                paginatedData.map((item, index) => {
                  const rowNumber = (page - 1) * pageSize + index + 1;

                  return (
                    <tr key={item.id} className="transition hover:bg-slate-50/75">
                      <td className="px-4 py-3.5 text-center font-medium text-slate-500">
                        {rowNumber}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900">
                        {item.nama}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-slate-600">
                        {item.email}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-slate-600">
                        {item.noHp}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span
                          className={`inline-block rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                            item.jenis === 'Magang: Mentor'
                              ? 'bg-blue-100 text-blue-800'
                              : item.jenis === 'KKN: Kepala Desa'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {item.jenis}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">
                        {item.instansi}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(item)}
                            title="Edit Data Pembimbing"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#3569F6] text-white transition hover:bg-[#2855D6]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingItem(item)}
                            title="Hapus Pembimbing"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-rose-600 text-white transition hover:bg-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 sm:flex-row">
          <div>
            Menampilkan <span className="font-semibold text-slate-700">{paginatedData.length}</span> dari{' '}
            <span className="font-semibold text-slate-700">{filteredData.length}</span> pembimbing
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setPage(pageNum)}
                className={`inline-flex h-8 min-w-[32px] items-center justify-center rounded-md px-2 text-xs font-semibold transition ${
                  page === pageNum
                    ? 'bg-[#3569F6] text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#093060] px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-blue-300" />
                <h3 className="font-semibold text-sm">
                  {editingId ? 'Edit Data Pembimbing' : 'Tambah Pembimbing Lapangan'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={formData.nama}
                  onChange={(e) => setFormData((prev) => ({ ...prev, nama: e.target.value }))}
                  placeholder="Contoh: Made Arta, S.T."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-[#3569F6] focus:outline-none focus:ring-1 focus:ring-[#3569F6]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="Contoh: made.arta@telkom.co.id"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-[#3569F6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  No. HP
                </label>
                <input
                  type="text"
                  required
                  value={formData.noHp}
                  onChange={(e) => setFormData((prev) => ({ ...prev, noHp: e.target.value }))}
                  placeholder="Contoh: 081234567812"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-[#3569F6] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Jenis Pembimbing / Program
                </label>
                <select
                  value={formData.jenis}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, jenis: e.target.value as PembimbingJenis }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#3569F6] focus:outline-none"
                >
                  <option value="AM: Guru">AM: Guru</option>
                  <option value="KKN: Kepala Desa">KKN: Kepala Desa</option>
                  <option value="Magang: Mentor">Magang: Mentor</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Instansi / Sekolah / Desa / Tempat
                </label>
                <input
                  type="text"
                  required
                  value={formData.instansi}
                  onChange={(e) => setFormData((prev) => ({ ...prev, instansi: e.target.value }))}
                  placeholder="Contoh: PT Telkom Indonesia"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 focus:border-[#3569F6] focus:outline-none"
                />
              </div>

              <div className="mt-6 flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#3569F6] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#2855D6]"
                >
                  {editingId ? 'Simpan Perubahan' : 'Tambah Pembimbing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 mb-4">
              <Trash2 className="h-6 w-6" />
            </div>

            <h3 className="text-base font-bold text-slate-900 mb-1">
              Hapus Data Pembimbing?
            </h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Apakah Anda yakin ingin menghapus data pembimbing <span className="font-semibold text-slate-800">{deletingItem.nama}</span> ({deletingItem.jenis})? Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="w-1/2 rounded-lg border border-slate-300 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="w-1/2 rounded-lg bg-rose-600 py-2 text-xs font-semibold text-white shadow-sm hover:bg-rose-700"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
