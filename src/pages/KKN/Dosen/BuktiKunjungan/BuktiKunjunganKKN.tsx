import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';
import { dokumenService, kknService } from '../../../../services';
import { setDummyFallbackStatus } from '../../../../services/api';
import {
  INITIAL_BUKTI_KUNJUNGAN,
  type BuktiKunjunganItem,
} from '../components/dosenKKNData';

const ITEMS_PER_PAGE = 5;

export default function BuktiKunjunganKKN() {
  const [kunjunganList, setKunjunganList] = useState<BuktiKunjunganItem[]>(
    INITIAL_BUKTI_KUNJUNGAN,
  );
  const [kelompokId, setKelompokId] = useState<number | null>(null);
  const [pendingDeleteAction, setPendingDeleteAction] = useState<
    (() => void | Promise<void>) | null
  >(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Modal Tambah Kunjungan State
  const [isTambahOpen, setIsTambahOpen] = useState(false);
  const [formTanggal, setFormTanggal] = useState('');
  const [formKeterangan, setFormKeterangan] = useState('');
  const [formLokasi, setFormLokasi] = useState(
    'Desa Bakas, Banjarangkan, Klungkung',
  );
  const [formGambarUrl, setFormGambarUrl] = useState('');
  const [formFile, setFormFile] = useState<File | null>(null);

  // Modal Preview Gambar State
  const [previewItem, setPreviewItem] = useState<BuktiKunjunganItem | null>(
    null,
  );

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const klpRes = await kknService.admin
          .listKelompok({ limit: 50 })
          .catch(() => null);
        const firstKelompok = klpRes?.data?.[0];
        const idKlp =
          firstKelompok?.id && firstKelompok.id > 0 ? firstKelompok.id : 1;
        if (!active) return;
        setKelompokId(idKlp);

        const docRes = await dokumenService.listForKKNKelompok(idKlp);
        if (!active) return;

        const buktiDocs = (docRes.data ?? []).filter(
          (d) => d.jenis_dokumen?.toLowerCase() === 'bukti_kunjungan',
        );

        if (buktiDocs.length > 0) {
          const mapped: BuktiKunjunganItem[] = buktiDocs.map((d) => ({
            id: d.id,
            tanggalKunjungan: (
              (d as unknown as { created_at?: string; uploaded_at?: string })
                .uploaded_at ||
              (d as unknown as { created_at?: string; uploaded_at?: string })
                .created_at ||
              new Date().toISOString()
            ).slice(0, 10),
            lokasi:
              firstKelompok?.nama_kelompok ||
              'Desa Bakas, Banjarangkan, Klungkung',
            keterangan: d.nama_file || 'Bukti Kunjungan Lapangan',
            gambar:
              'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
          }));
          setKunjunganList(mapped);
          setDummyFallbackStatus(false);
        } else {
          setKunjunganList(INITIAL_BUKTI_KUNJUNGAN);
          setDummyFallbackStatus(true);
        }
      } catch (err) {
        if (active) {
          setKunjunganList([]);
          setNotice(
            err instanceof Error && err.message
              ? err.message
              : 'Kelompok KKN tidak ditemukan atau akses tidak diizinkan.',
          );
        }
      }
    })();

    return () => {
      active = false;
      setDummyFallbackStatus(false);
    };
  }, []);

  // Filter Data
  const filteredKunjungan = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return kunjunganList;

    return kunjunganList.filter((item) =>
      [item.tanggalKunjungan, item.lokasi, item.keterangan].some((val) =>
        val.toLowerCase().includes(keyword),
      ),
    );
  }, [kunjunganList, searchTerm]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredKunjungan.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedKunjungan = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredKunjungan.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredKunjungan, safePage]);

  // Handler Tambah Bukti Kunjungan
  const handleSubmitTambah = async (e: React.FormEvent) => {
    e.preventDefault();

    let createdId = Date.now();
    if (kelompokId && kelompokId > 0 && formFile) {
      try {
        const uploaded = await dokumenService.uploadForKKNKelompok(
          kelompokId,
          'bukti_kunjungan',
          formFile,
        );
        createdId = uploaded.id;
      } catch {
        // Fallback ke state lokal jika upload BE gagal
      }
    }

    const newItem: BuktiKunjunganItem = {
      id: createdId,
      tanggalKunjungan: formTanggal || new Date().toISOString().split('T')[0],
      keterangan: formKeterangan,
      lokasi: formLokasi,
      gambar:
        formGambarUrl ||
        'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    };

    setKunjunganList([newItem, ...kunjunganList]);
    setIsTambahOpen(false);
    setFormTanggal('');
    setFormKeterangan('');
    setFormGambarUrl('');
    setFormFile(null);
  };

  // Handler Hapus Bukti Kunjungan
  const handleHapus = (id: number) => {
    setPendingDeleteAction(() => async () => {
      if (id > 0 && id < 1_000_000_000) {
        try {
          await dokumenService.delete(id);
        } catch {
          // Tetap hapus dari state lokal jika data berasal dari dummy
        }
      }
      setKunjunganList((prev) => prev.filter((item) => item.id !== id));
    });
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* 1. HEADER HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Bukti Kunjungan Lapangan
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Dokumentasi riwayat kunjungan supervisi, monitoring, dan evaluasi
            lapangan dosen pembimbing ke desa penempatan KKN.
          </p>
        </div>

        {/* 2. CARD PENCARIAN & AKSI */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Bukti Kunjungan Supervisi
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Kelola foto dan catatan kunjungan bimbingan langsung di lokasi
              desa penempatan KKN.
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
                placeholder="Cari tanggal, lokasi, atau keterangan kunjungan..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsTambahOpen(true)}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#2857E4]"
              >
                <Plus size={15} />
                Tambah Bukti Kunjungan
              </button>
            </div>
          </div>
        </div>

        {/* 3. CARD TABEL DATA */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-12 px-4 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO
                  </th>
                  <th className="w-48 px-4 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    TANGGAL KUNJUNGAN
                  </th>
                  <th className="w-52 px-4 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    LOKASI KUNJUNGAN
                  </th>
                  <th className="px-4 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    KETERANGAN
                  </th>
                  <th className="w-24 px-4 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    GAMBAR
                  </th>
                  <th className="w-28 px-4 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    AKSI
                  </th>
                </tr>
              </thead>

              <tbody>
                {paginatedKunjungan.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-12 text-center text-[11px] text-[#71819B]"
                    >
                      Belum ada data bukti kunjungan yang sesuai dengan
                      pencarian.
                    </td>
                  </tr>
                ) : (
                  paginatedKunjungan.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF1F7] transition hover:bg-[#FCFDFF] last:border-b-0"
                    >
                      <td className="px-4 py-4 text-center text-[10px] text-[#52627A]">
                        {(safePage - 1) * ITEMS_PER_PAGE + index + 1}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#172943]">
                          <Calendar size={13} className="text-[#3569F6]" />
                          <span>{item.tanggalKunjungan}</span>
                        </div>
                      </td>

                      <td className="px-4 py-4 text-[10px] text-[#465670]">
                        <span className="flex items-center gap-1.5 font-medium text-[#273750]">
                          <MapPin
                            size={12}
                            className="shrink-0 text-[#3569F6]"
                          />
                          {item.lokasi}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <p className="line-clamp-2 text-[10px] leading-relaxed text-[#465670]">
                          {item.keterangan}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => setPreviewItem(item)}
                          className="group relative mx-auto flex h-10 w-12 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-[#DCE7F8] bg-slate-100 transition hover:border-[#3569F6]"
                          title="Klik untuk memperbesar gambar"
                        >
                          <img
                            src={item.gambar}
                            alt={item.keterangan}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
                            <Eye size={13} className="text-white" />
                          </div>
                        </button>
                      </td>

                      <td className="px-4 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                            title="Lihat Detail Foto"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleHapus(item.id)}
                            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#FFB8B8] bg-white text-[#FF3333] transition hover:bg-red-50"
                            title="Hapus Bukti Kunjungan"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredKunjungan.length > 0
                  ? (safePage - 1) * ITEMS_PER_PAGE + 1
                  : 0}
                –{Math.min(safePage * ITEMS_PER_PAGE, filteredKunjungan.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredKunjungan.length}
              </span>{' '}
              kunjungan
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

        {/* MODAL TAMBAH BUKTI KUNJUNGAN */}
        {isTambahOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setIsTambahOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="max-h-[94vh] w-full max-w-140 overflow-y-auto rounded-lg border border-[#DCE5F1] bg-white shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#E8EEF7] bg-white px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <Plus size={17} />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold text-[#172943]">
                      Tambah Bukti Kunjungan
                    </h2>
                    <p className="mt-1 text-[10px] text-[#8291A8]">
                      Unggah catatan dan foto dokumentasi kegiatan supervisi
                      KKN.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsTambahOpen(false)}
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
                  aria-label="Tutup modal"
                >
                  <X size={17} />
                </button>
              </div>

              <form onSubmit={(e) => void handleSubmitTambah(e)}>
                <div className="space-y-4 p-4 sm:p-5">
                  <div>
                    <label className="text-[11px] font-bold text-[#172943]">
                      Tanggal Kunjungan
                    </label>
                    <input
                      type="date"
                      value={formTanggal}
                      onChange={(e) => setFormTanggal(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#DCE5F1] bg-white px-3 py-2 text-[11px] text-[#172943] outline-none transition focus:border-[#3569F6]"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#172943]">
                      Lokasi Kunjungan
                    </label>
                    <input
                      type="text"
                      value={formLokasi}
                      onChange={(e) => setFormLokasi(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#DCE5F1] bg-white px-3 py-2 text-[11px] text-[#172943] outline-none transition focus:border-[#3569F6]"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#172943]">
                      Keterangan Kegiatan
                    </label>
                    <textarea
                      rows={3}
                      value={formKeterangan}
                      onChange={(e) => setFormKeterangan(e.target.value)}
                      placeholder="Tuliskan agenda, hasil evaluasi, atau catatan bimbingan kunjungan..."
                      className="mt-1.5 w-full rounded-md border border-[#DCE5F1] bg-white px-3 py-2 text-[11px] text-[#172943] outline-none transition focus:border-[#3569F6]"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[#172943]">
                      Upload Berkas Foto Dokumentasi
                    </label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        setFormFile(file);
                        if (file) setFormGambarUrl(URL.createObjectURL(file));
                      }}
                      className="mt-1.5 w-full rounded-md border border-[#DCE5F1] bg-white px-3 py-2 text-[11px] text-[#172943] outline-none transition focus:border-[#3569F6]"
                    />
                    <p className="mt-1 text-[10px] text-[#71819B]">
                      Format gambar JPG/PNG, pastikan gambar jelas dan relevan.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-[#E8EEF7] bg-white px-4 py-3.5 sm:px-5">
                  <button
                    type="button"
                    onClick={() => setIsTambahOpen(false)}
                    className="h-8 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-8 items-center justify-center rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white shadow-sm transition hover:bg-[#2857E4] gap-1.5"
                  >
                    <Check size={14} />
                    Simpan Bukti Kunjungan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL PREVIEW GAMBAR & DETAIL KUNJUNGAN */}
        {previewItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setPreviewItem(null);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="max-h-[94vh] w-full max-w-160 overflow-y-auto rounded-lg border border-[#DCE5F1] bg-white shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#E8EEF7] bg-white px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <Eye size={17} />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold text-[#172943]">
                      Detail Foto Bukti Kunjungan
                    </h2>
                    <p className="mt-1 text-[10px] text-[#8291A8]">
                      {previewItem.tanggalKunjungan} · {previewItem.lokasi}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
                  aria-label="Tutup modal"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="space-y-4 p-4 sm:p-5">
                <div className="overflow-hidden rounded-lg border border-[#DCE7F8] bg-slate-900">
                  <img
                    src={previewItem.gambar}
                    alt={previewItem.keterangan}
                    className="mx-auto max-h-90 w-full object-contain"
                  />
                </div>

                <div className="rounded-lg border border-[#E8EEF7] bg-[#F8FAFD] p-3.5 text-[10px] text-[#71819B]">
                  <span className="font-bold uppercase tracking-wider text-[#172943]">
                    Catatan Kunjungan:
                  </span>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#273750]">
                    {previewItem.keterangan}
                  </p>
                </div>
              </div>

              <div className="flex justify-end border-t border-[#E8EEF7] bg-white px-4 py-3.5 sm:px-5">
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="h-8 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] hover:bg-slate-50"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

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
