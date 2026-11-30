import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Search,
  CheckCircle2,
  Clock3,
  Printer,
  Eye,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Filter,
  Check,
} from 'lucide-react';

import { INITIAL_SPD_KKN, type SPDKKNItem } from '../components/dosenKKNData';

type SPDRecord = SPDKKNItem & {
  uraian?: string;
};

type Notice = {
  title: string;
  message: string;
};

export default function SPDKKN() {
  const [spdList, setSpdList] = useState<SPDRecord[]>(INITIAL_SPD_KKN);

  // PENCARIAN DAN FILTER
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 5;

  // MODAL DETAIL
  const [selectedSPD, setSelectedSPD] = useState<SPDRecord | null>(null);

  // NOTIFIKASI
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => {
      setNotice(null);
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [notice]);

  // FILTER DATA SPD
  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return spdList.filter((item) => {
      const matchSearch =
        !keyword ||
        `${item.nomorSPD} ${item.kegiatan} ${item.tujuan} ${item.transportasi} ${item.status} ${item.uraian ?? ''}`
          .toLowerCase()
          .includes(keyword);

      const matchStatus =
        statusFilter === 'all' || item.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [spdList, search, statusFilter]);

  // PAGINATION
  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));

  const safePage = Math.min(currentPage, totalPages);

  const visibleData = filteredData.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  // HAPUS SPD
  function handleHapusSPD(id: number) {
    const confirmed = window.confirm(
      'Batalkan dan hapus pengajuan Surat Perjalanan Dinas ini?',
    );

    if (!confirmed) return;

    setSpdList((current) => current.filter((item) => item.id !== id));

    if (selectedSPD?.id === id) {
      setSelectedSPD(null);
    }

    setCurrentPage(1);

    setNotice({
      title: 'Pengajuan dihapus',
      message: 'Data Surat Perjalanan Dinas berhasil dihapus.',
    });
  }

  // RESET PENCARIAN
  function resetSearch() {
    setSearch('');
    setStatusFilter('all');
    setCurrentPage(1);

    setNotice({
      title: 'Data diperbarui',
      message: 'Pencarian dan filter berhasil direset.',
    });
  }

  // FORMAT TANGGAL
  function formatTanggal(tanggal: string) {
    if (!tanggal) return '-';

    const date = new Date(`${tanggal}T00:00:00`);

    if (Number.isNaN(date.getTime())) return tanggal;

    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1200px]">
        {/* NOTIFIKASI */}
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
              className="shrink-0 rounded p-0.5 text-slate-400 transition hover:bg-slate-100"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Surat Perjalanan Dinas (SPD)
          </h1>

          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Pengajuan permohonan dan riwayat dokumen Surat Perjalanan Dinas
            (SPD) untuk supervisi lapangan dan evaluasi bimbingan KKN.
          </p>
        </div>

        {/* CARD PENCARIAN DAN FILTER SPD */}
        <section className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_3px_7px_rgba(31,52,80,0.08)]">
          {/* HEADER CARD */}
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Surat Perjalanan Dinas
            </h2>

            <p className="mt-1 text-[10px] text-[#8291A8]">
              Riwayat dan status verifikasi permohonan SPD dosen pembimbing KKN.
            </p>
          </div>

          {/* SEARCH DAN FILTER */}
          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            {/* SEARCH */}
            <div className="flex h-9 min-w-0 max-w-[520px] flex-1 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari nomor SPD, kegiatan, atau tujuan..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            {/* FILTER STATUS */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <Filter size={14} className="text-[#8295B0]" />

                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Filter status SPD"
                  className="h-9 min-w-[155px] rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] text-[#52627A] outline-none transition focus:border-[#3569F6]"
                >
                  <option value="all">Semua Status</option>
                  <option value="Disetujui">Disetujui</option>
                  <option value="Menunggu Persetujuan">
                    Menunggu Persetujuan
                  </option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>

              <button
                type="button"
                onClick={resetSearch}
                title="Reset pencarian dan filter"
                aria-label="Reset pencarian dan filter"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#8295B0] transition hover:bg-[#EEF4FF] hover:text-[#3569F6]"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        </section>

        {/* CARD TABEL DATA SPD */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          {/* TABEL */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E8EEF7] bg-[#EEF4FF]">
                  <th className="w-12 px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    NO
                  </th>

                  <th className="w-48 px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    NOMOR SPD
                  </th>

                  <th className="px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    KEGIATAN KKN
                  </th>

                  <th className="w-36 px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    TANGGAL
                  </th>

                  <th className="w-48 px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A]">
                    TUJUAN
                  </th>

                  <th className="w-36 px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    TRANSPORTASI
                  </th>

                  <th className="w-36 px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    STATUS
                  </th>

                  <th className="w-28 px-3 py-3 text-center text-[9px] font-bold tracking-wide text-[#52627A]">
                    AKSI
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleData.length > 0 ? (
                  visibleData.map((item, index) => {
                    const rowNumber = (safePage - 1) * pageSize + index + 1;

                    const isApproved =
                      item.status === 'Disetujui' || item.status === 'Selesai';

                    return (
                      <tr
                        key={item.id}
                        className="border-b border-[#EDF1F7] transition last:border-b-0 hover:bg-[#FCFDFF]"
                      >
                        <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                          {rowNumber}
                        </td>

                        <td className="px-3 py-4 text-[10px] font-semibold text-[#3569F6]">
                          {item.nomorSPD}
                        </td>

                        <td className="px-3 py-4 text-[10px] font-semibold leading-4 text-[#273750]">
                          {item.kegiatan}
                        </td>

                        <td className="px-3 py-4 text-[10px] text-[#465670]">
                          <div className="flex items-center gap-1.5">
                            <Calendar
                              size={12}
                              className="shrink-0 text-[#3569F6]"
                            />

                            <span>{formatTanggal(item.tanggalKunjungan)}</span>
                          </div>
                        </td>

                        <td className="px-3 py-4 text-[10px] text-[#465670]">
                          {item.tujuan}
                        </td>

                        <td className="px-3 py-4 text-center text-[10px] text-[#71819B]">
                          {item.transportasi}
                        </td>

                        <td className="px-3 py-4 text-center">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                              isApproved
                                ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border border-amber-200 bg-amber-50 text-amber-700'
                            }`}
                          >
                            {isApproved ? (
                              <CheckCircle2 size={11} />
                            ) : (
                              <Clock3 size={11} />
                            )}

                            {item.status}
                          </span>
                        </td>

                        <td className="px-3 py-3.5">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedSPD(item)}
                              title="Lihat rincian SPD"
                              aria-label="Lihat rincian SPD"
                              className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleHapusSPD(item.id)}
                              title="Hapus permohonan"
                              aria-label="Hapus permohonan"
                              className="flex h-9 w-9 items-center justify-center rounded-md border border-[#FFB8B8] bg-white text-[#FF3333] transition hover:bg-red-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-12 text-center text-[11px] text-[#8A99B0]"
                    >
                      Tidak ada data SPD yang sesuai dengan pencarian.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* FOOTER DAN PAGINATION */}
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
              dokumen
            </p>

            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((current) => Math.max(1, current - 1))
                }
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
                    onClick={() => setCurrentPage(number)}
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
                  setCurrentPage((current) => Math.min(totalPages, current + 1))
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

      {/* MODAL DETAIL SPD */}
      {selectedSPD && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedSPD(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-spd-title"
            className="max-h-[94vh] w-full max-w-[560px] overflow-y-auto rounded-lg border border-[#DCE5F1] bg-white shadow-2xl"
          >
            {/* HEADER MODAL */}
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#E8EEF7] bg-white px-4 py-3.5 sm:px-5">
              <div>
                <h2
                  id="detail-spd-title"
                  className="text-[13px] font-bold text-[#172943]"
                >
                  Rincian Surat Perjalanan Dinas
                </h2>

                <p className="mt-1 text-[10px] text-[#8291A8]">
                  {selectedSPD.nomorSPD}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSPD(null)}
                className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100"
                aria-label="Tutup modal"
              >
                <X size={17} />
              </button>
            </div>

            {/* ISI MODAL */}
            <div className="space-y-4 px-4 py-4 sm:px-5">
              {/* STATUS */}
              <div className="flex flex-col gap-2 rounded-lg border border-[#B8CCFF] bg-[#EEF4FF] p-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[10px] font-bold text-[#52627A]">
                  STATUS VERIFIKASI
                </span>

                <span
                  className={`inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                    selectedSPD.status === 'Disetujui' ||
                    selectedSPD.status === 'Selesai'
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border border-amber-200 bg-amber-50 text-amber-700'
                  }`}
                >
                  {selectedSPD.status === 'Disetujui' ||
                  selectedSPD.status === 'Selesai' ? (
                    <CheckCircle2 size={11} />
                  ) : (
                    <Clock3 size={11} />
                  )}

                  {selectedSPD.status}
                </span>
              </div>

              {/* DETAIL INFORMASI */}
              <div className="space-y-3 rounded-lg border border-[#E8EEF7] bg-[#F8FAFD] p-3.5">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-[#8291A8]">
                    Nomor SPD
                  </p>

                  <p className="mt-1 text-[11px] font-semibold text-[#3569F6]">
                    {selectedSPD.nomorSPD}
                  </p>
                </div>

                <div className="border-t border-[#E5ECF5]" />

                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-[#8291A8]">
                    Agenda Kegiatan
                  </p>

                  <p className="mt-1 text-[11px] font-semibold leading-5 text-[#172943]">
                    {selectedSPD.kegiatan}
                  </p>
                </div>

                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-[#8291A8]">
                    Tanggal Pelaksanaan
                  </p>

                  <p className="mt-1 text-[11px] font-medium text-[#354760]">
                    {formatTanggal(selectedSPD.tanggalKunjungan)}
                  </p>
                </div>

                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-[#8291A8]">
                    Lokasi / Tujuan
                  </p>

                  <p className="mt-1 text-[11px] font-medium text-[#354760]">
                    {selectedSPD.tujuan}
                  </p>
                </div>

                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-[#8291A8]">
                    Moda Transportasi
                  </p>

                  <p className="mt-1 text-[11px] font-medium text-[#354760]">
                    {selectedSPD.transportasi}
                  </p>
                </div>

                {selectedSPD.uraian && (
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-wide text-[#8291A8]">
                      Keterangan / Uraian
                    </p>

                    <p className="mt-1 whitespace-pre-line text-[11px] leading-5 text-[#354760]">
                      {selectedSPD.uraian}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-[#8291A8]">
                    Pejabat Pemberi Tugas
                  </p>

                  <p className="mt-1 text-[11px] font-medium text-[#354760]">
                    Ketua LPPM Undiksha
                  </p>
                </div>
              </div>
            </div>

            {/* FOOTER MODAL */}
            <div className="flex flex-col gap-2 border-t border-[#E8EEF7] bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-3.5 text-[10px] font-semibold text-[#3569F6] shadow-sm transition hover:bg-[#EEF4FF]"
              >
                <Printer size={13} />
                Cetak Dokumen SPD
              </button>

              <button
                type="button"
                onClick={() => setSelectedSPD(null)}
                className="h-8 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-slate-50"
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
