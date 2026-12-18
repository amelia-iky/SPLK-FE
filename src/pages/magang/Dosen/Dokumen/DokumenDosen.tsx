import {
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Download,
  Eye,
  FolderOpen,
  MessageSquare,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  ApiError,
  dokumenService,
  pendaftaranService,
  periodeService,
} from '../../../../services';
import {
  getDummyBimbinganList,
  getUniversalDummyList,
} from '../../../../services/hybrid';

type DokumenMahasiswa = {
  id: number;
  nama: string;
  nim: string;
  prodi: string;
  tempatMagang: string;
  periode: string;
  jumlahDokumen: number;
  dokumenList: {
    id: number;
    jenis: string;
    nama: string;
    uploaded: boolean;
    komentar: string;
  }[];
};

type DummyDokumenRow = {
  id: number;
  nim?: string;
  jenis_dokumen?: string;
  nama_file?: string;
  status?: string;
};

export default function DokumenDosen() {
  const [data, setData] = useState<DokumenMahasiswa[]>([]);
  const [periods, setPeriods] = useState<string[]>(['Semua Periode']);
  const [search, setSearch] = useState('');
  const [periode, setPeriode] = useState('Semua Periode');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<DokumenMahasiswa | null>(null);
  const [editingComment, setEditingComment] = useState<{
    id: number;
    jenis: string;
    nama: string;
  } | null>(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [savingComment, setSavingComment] = useState(false);
  const [notice, setNotice] = useState('');
  const pageSize = 8;

  const loadData = useCallback(async (notifyOnDone = false) => {
    try {
      const [daftarRes, periodeRes] = await Promise.all([
        pendaftaranService.list({ jenis_program: 'magang', limit: 100 }),
        periodeService.list({ jenis_program: 'magang', limit: 50 }),
      ]);
      setPeriods(['Semua Periode', ...periodeRes.data.map((p) => p.nama)]);
      const sourceList =
        (daftarRes.data ?? []).length > 0
          ? daftarRes.data
          : getDummyBimbinganList('magang');
      const dummyDokumenAll = getUniversalDummyList(
        '/dokumen',
      ) as DummyDokumenRow[];

      const details = await Promise.all(
        sourceList.map((item) =>
          item.id > 0
            ? Promise.all([
                pendaftaranService.getById(item.id).catch(() => null),
                dokumenService.listForPendaftaran(item.id).catch(() => null),
              ])
            : Promise.resolve([null, null] as const),
        ),
      );
      setData(
        sourceList.map((item, idx) => {
          const [d, docs] = details[idx];
          const rawItem = item as typeof item & {
            prodi?: string;
            nama_prodi?: string;
            tempat?: string;
            nama_tempat?: string;
          };
          const nim = d?.mahasiswa.nim || item.nim_mahasiswa;

          let docList =
            docs?.data.map((doc) => ({
              id: doc.id,
              jenis: doc.jenis_dokumen,
              nama: doc.nama_file,
              uploaded: true,
              komentar: doc.komentar?.trim() || '-',
            })) || [];

          if (item.id < 0 && docList.length === 0) {
            const matchedDummyDocs = dummyDokumenAll.filter(
              (doc) => doc.nim === nim,
            );
            const fallbackDocs =
              matchedDummyDocs.length > 0
                ? matchedDummyDocs
                : dummyDokumenAll.slice(0, 1);
            docList = fallbackDocs.map((doc, docIdx) => ({
              id: doc.id ?? -(10000 + idx * 10 + docIdx),
              jenis: doc.jenis_dokumen || 'dokumen',
              nama: doc.nama_file || `Dokumen_${nim}.pdf`,
              uploaded: true,
              komentar: '-',
            }));
          }

          return {
            id: item.id,
            nama: d?.mahasiswa.nama || item.nama_mahasiswa,
            nim,
            prodi:
              d?.mahasiswa.prodi || rawItem.prodi || rawItem.nama_prodi || '-',
            tempatMagang:
              d?.tempat_program?.nama ||
              rawItem.tempat ||
              rawItem.nama_tempat ||
              '-',
            periode: d?.periode.nama || item.nama_periode || '-',
            jumlahDokumen: docList.length,
            dokumenList: docList,
          };
        }),
      );
      if (notifyOnDone) {
        setNotice('Daftar dokumen berhasil disinkronkan dari server.');
      }
    } catch (err) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : 'Gagal memuat data dokumen mahasiswa.',
      );
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData(false);
  }, [loadData]);

  const closeDetailModal = () => {
    setDetail(null);
    setEditingComment(null);
    setCommentDraft('');
  };

  const handleSaveComment = async () => {
    if (!detail || !editingComment || savingComment) return;
    if (editingComment.id < 0) {
      const nextKomentar = commentDraft.trim() || '-';
      setData((prev) =>
        prev.map((mhs) =>
          mhs.id === detail.id
            ? {
                ...mhs,
                dokumenList: mhs.dokumenList.map((doc) =>
                  doc.id === editingComment.id
                    ? { ...doc, komentar: nextKomentar }
                    : doc,
                ),
              }
            : mhs,
        ),
      );
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              dokumenList: prev.dokumenList.map((doc) =>
                doc.id === editingComment.id
                  ? { ...doc, komentar: nextKomentar }
                  : doc,
              ),
            }
          : null,
      );
      setEditingComment(null);
      setCommentDraft('');
      setNotice('Komentar disimpan lokal (data dummy).');
      return;
    }

    setSavingComment(true);
    try {
      const updated = await dokumenService.updateKomentar(
        editingComment.id,
        commentDraft,
      );
      const nextKomentar = updated.komentar?.trim() || '-';
      setData((prev) =>
        prev.map((mhs) =>
          mhs.id === detail.id
            ? {
                ...mhs,
                dokumenList: mhs.dokumenList.map((doc) =>
                  doc.id === editingComment.id
                    ? { ...doc, komentar: nextKomentar }
                    : doc,
                ),
              }
            : mhs,
        ),
      );
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              dokumenList: prev.dokumenList.map((doc) =>
                doc.id === editingComment.id
                  ? { ...doc, komentar: nextKomentar }
                  : doc,
              ),
            }
          : null,
      );
      setEditingComment(null);
      setCommentDraft('');
      setNotice('Komentar dokumen berhasil disimpan.');
    } catch (err) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : 'Gagal menyimpan komentar dokumen.',
      );
    } finally {
      setSavingComment(false);
    }
  };

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return data.filter((item) => {
      const matchesSearch =
        !keyword ||
        [item.nama, item.nim, item.prodi, item.tempatMagang].some((value) =>
          value.toLowerCase().includes(keyword),
        );
      const matchesPeriod =
        periode === 'Semua Periode' || item.periode === periode;
      return matchesSearch && matchesPeriod;
    });
  }, [data, search, periode]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function sync() {
    setSearch('');
    setPeriode('Semua Periode');
    setPage(1);
    void loadData(true);
  }

  function exportCsv() {
    const headers = [
      'Nama Mahasiswa',
      'NIM',
      'Prodi',
      'Tempat Magang',
      'Jumlah Dokumen',
    ];
    const rows = filtered.map((item) => [
      item.nama,
      item.nim,
      item.prodi,
      item.tempatMagang,
      item.jumlahDokumen,
    ]);
    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','),
      )
      .join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'data-dokumen-magang.csv';
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice('Data dokumen berhasil diekspor ke CSV.');
  }

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <div className="w-full">
        <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
          <div className="w-full">
            <header className="mb-5">
              <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
                Surat, Proposal Magang, dan Laporan Akhir
              </h1>
              <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
                Kelola dan periksa kelengkapan dokumen mahasiswa peserta magang.
              </p>
            </header>

            {/* Card 1: title, search, period filter and sync */}
            <section className="mb-4 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.04)]">
              <div className="mb-3">
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Dokumen Mahasiswa
                </h2>
                <p className="mt-1 text-[10px] leading-4 text-[#71819B]">
                  Cari mahasiswa dan lihat kelengkapan surat, proposal, serta
                  laporan akhir.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex h-9 min-w-0 max-w-130 flex-1 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
                  <Search size={15} className="shrink-0 text-[#8EA3C0]" />
                  <input
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPage(1);
                    }}
                    placeholder="Cari nama mahasiswa, NIM, prodi, atau tempat magang..."
                    className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 xl:shrink-0">
                  <button
                    type="button"
                    onClick={exportCsv}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-3 text-[11px] font-medium text-white transition hover:bg-[#2857E4]"
                  >
                    <Download size={14} />
                    Export CSV
                  </button>
                  <select
                    value={periode}
                    onChange={(event) => {
                      setPeriode(event.target.value);
                      setPage(1);
                    }}
                    className="h-9 min-w-37.5 rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] text-[#52627A] outline-none focus:border-[#3569F6]"
                  >
                    {periods.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={sync}
                    title="Sinkronisasi data"
                    aria-label="Sinkronisasi data"
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] text-[#8295B0] transition hover:bg-blue-50 hover:text-[#3569F6]"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              </div>
            </section>

            {/* Card 2: table */}
            <section className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.04)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-225 table-fixed border-collapse text-left">
                  <colgroup>
                    <col className="w-[5%]" />
                    <col className="w-[19%]" />
                    <col className="w-[13%]" />
                    <col className="w-[19%]" />
                    <col className="w-[19%]" />
                    <col className="w-[13%]" />
                    <col className="w-[12%]" />
                  </colgroup>
                  <thead>
                    <tr className="border-b border-[#D9E5F7] bg-[#EEF4FF]">
                      {[
                        'NO.',
                        'NAMA MAHASISWA',
                        'NIM',
                        'PRODI',
                        'TEMPAT MAGANG',
                        'JUMLAH DOKUMEN',
                        'AKSI',
                      ].map((heading) => (
                        <th
                          key={heading}
                          className={`whitespace-nowrap px-3 py-3 text-[9px] font-bold tracking-wide text-[#52627A] ${
                            heading === 'JUMLAH DOKUMEN' ? 'text-center' : ''
                          }`}
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((item, index) => (
                      <tr
                        key={item.id}
                        className="border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#FCFDFF]"
                      >
                        <td className="px-3 py-3 text-[10px] text-[#465670]">
                          {(currentPage - 1) * pageSize + index + 1}
                        </td>
                        <td className="min-w-36.25 px-3 py-3">
                          <p className="text-[10px] font-semibold leading-4 text-[#273750]">
                            {item.nama}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-[9px] text-[#52627A]">
                          {item.nim}
                        </td>
                        <td className="min-w-36.25 px-3 py-3 text-[10px] leading-4 text-[#273750]">
                          {item.prodi}
                        </td>
                        <td className="min-w-37.5 px-3 py-3 text-[10px] leading-4 text-[#273750]">
                          {item.tempatMagang}
                        </td>
                        <td className="px-3 py-3 text-center align-middle">
                          <span className="inline-flex min-w-15 items-center justify-center whitespace-nowrap rounded-full border border-[#C9DCFF] bg-[#F0F6FF] px-2.5 py-1.5 text-[9px] font-medium leading-none text-[#3569F6]">
                            {item.jumlahDokumen} Dokumen
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <button
                            type="button"
                            onClick={() => setDetail(item)}
                            className="inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#3569F6] px-3 text-[10px] font-medium text-white transition hover:bg-[#2857E4]"
                          >
                            <FolderOpen size={12} /> Detail Dokumen
                          </button>
                        </td>
                      </tr>
                    ))}
                    {visible.length === 0 && (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-4 py-12 text-center text-[12px] text-[#8A99B0]"
                        >
                          Tidak ada data mahasiswa yang sesuai dengan pencarian.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[10px] text-[#8291A8]">
                  Menampilkan{' '}
                  <span className="font-semibold text-[#52627A]">
                    {filtered.length === 0
                      ? 0
                      : (currentPage - 1) * pageSize + 1}
                    {'–'}
                    {Math.min(currentPage * pageSize, filtered.length)}
                  </span>{' '}
                  dari{' '}
                  <span className="font-semibold text-[#52627A]">
                    {filtered.length}
                  </span>{' '}
                  entri
                </p>
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                    aria-label="Halaman sebelumnya"
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1,
                  ).map((number) => (
                    <button
                      key={number}
                      type="button"
                      onClick={() => setPage(number)}
                      className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                        currentPage === number
                          ? 'bg-[#3569F6] text-white'
                          : 'border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC]'
                      }`}
                    >
                      {number}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setPage((current) => Math.min(totalPages, current + 1))
                    }
                    aria-label="Halaman berikutnya"
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </section>
          </div>

          {detail && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 sm:p-5"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) closeDetailModal();
              }}
            >
              <div className="w-full max-w-275 overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E8EEF7] px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                      <Eye size={17} />
                    </div>
                    <div>
                      <h2 className="text-[15px] font-bold text-[#172943]">
                        Detail Dokumen Mahasiswa
                      </h2>
                      <p className="mt-1 text-[11px] text-[#71819B]">
                        {detail.nama} · {detail.nim} · {detail.tempatMagang}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3 sm:p-5">
                  <div className="overflow-x-auto rounded-lg border border-[#DCE5F1]">
                    <table className="w-full min-w-225 border-collapse text-left">
                      <thead>
                        <tr className="bg-[#EEF4FF]">
                          {[
                            'NO.',
                            'JENIS DOKUMEN',
                            'NAMA DOKUMEN',
                            'STATUS',
                            'KOMENTAR',
                            'AKSI',
                          ].map((heading) => (
                            <th
                              key={heading}
                              className="whitespace-nowrap px-3 py-4 text-[11px] font-bold tracking-wide text-[#45566F] sm:px-4"
                            >
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {detail.dokumenList.map((document, index) => (
                          <tr
                            key={document.id}
                            className="border-t border-[#E2E8F0] hover:bg-[#FCFDFF]"
                          >
                            <td className="px-3 py-4 text-[12px] text-[#526783] sm:px-4">
                              {index + 1}
                            </td>
                            <td className="max-w-37.5 px-3 py-4 text-[12px] font-medium leading-5 text-[#273750] sm:px-4">
                              {document.jenis}
                            </td>
                            <td className="max-w-62.5 wrap-break-word px-3 py-4 text-[12px] leading-5 text-[#40536F] sm:px-4">
                              {document.uploaded ? (
                                document.nama
                              ) : (
                                <span className="italic text-[#91A4BF]">
                                  — (Belum ada berkas)
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-4 sm:px-4">
                              {document.uploaded ? (
                                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-medium text-emerald-700">
                                  <CircleCheck size={12} /> Sudah Upload
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-medium text-rose-600">
                                  <CircleX size={12} /> Belum Upload
                                </span>
                              )}
                            </td>
                            <td className="max-w-52.5 wrap-break-word whitespace-pre-wrap px-3 py-4 text-[12px] leading-4 text-[#52627A] sm:px-4">
                              {document.komentar?.trim() || '-'}
                            </td>
                            <td className="px-3 py-4 sm:px-4">
                              {document.uploaded ? (
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (document.id < 0) {
                                        setNotice(
                                          `File dummy (${document.nama}) tidak dapat diunduh dari server.`,
                                        );
                                        return;
                                      }
                                      void dokumenService.download(
                                        document.id,
                                        document.nama,
                                      );
                                      setNotice(
                                        `Mengunduh file: ${document.nama}`,
                                      );
                                    }}
                                    className="inline-flex h-8 items-center justify-center gap-1 rounded-md bg-[#3569F6] px-2.5 text-[11px] font-medium text-white hover:bg-[#2857E4]"
                                  >
                                    <Download size={12} /> Download
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingComment({
                                        id: document.id,
                                        jenis: document.jenis,
                                        nama: document.nama,
                                      });
                                      setCommentDraft(
                                        document.komentar &&
                                          document.komentar !== '-'
                                          ? document.komentar
                                          : '',
                                      );
                                    }}
                                    className="inline-flex h-8 items-center justify-center gap-1 rounded-md border border-[#3569F6] px-2.5 text-[11px] font-medium text-[#3569F6] hover:bg-blue-50"
                                  >
                                    <MessageSquare size={12} /> Komentar
                                  </button>
                                </div>
                              ) : (
                                <span className="px-6 text-[13px] text-[#91A4BF]">
                                  —
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                        {detail.dokumenList.length === 0 && (
                          <tr>
                            <td
                              colSpan={6}
                              className="border-t border-[#E2E8F0] px-4 py-8 text-center text-[12px] text-[#8A99B0]"
                            >
                              Belum ada dokumen yang diunggah.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {editingComment && (
                    <div className="mt-4 rounded-lg border border-[#C9DCFF] bg-[#F8FAFD] p-4">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[12px] font-bold text-[#172943]">
                            Komentar Dokumen — {editingComment.jenis}
                          </p>
                          <p className="text-[11px] text-[#71819B]">
                            {editingComment.nama}
                          </p>
                        </div>
                      </div>
                      <textarea
                        rows={3}
                        value={commentDraft}
                        onChange={(e) => setCommentDraft(e.target.value)}
                        placeholder="Ketik komentar untuk dokumen ini..."
                        className="w-full rounded-md border border-[#B8CCFF] bg-white px-3 py-2 text-[12px] text-[#34445E] outline-none placeholder:text-[#91A4BF] focus:border-[#3569F6]"
                      />
                      <div className="mt-3 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingComment(null);
                            setCommentDraft('');
                          }}
                          className="rounded-md border border-[#DCE5F1] bg-white px-3.5 py-1.5 text-[11px] font-medium text-[#52627A] hover:bg-slate-50"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          disabled={savingComment}
                          onClick={() => void handleSaveComment()}
                          className="rounded-md bg-[#3569F6] px-4 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#2857E4] disabled:opacity-60"
                        >
                          {savingComment ? 'Menyimpan...' : 'Simpan Komentar'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex justify-end border-t border-[#E8EEF7] bg-[#F8FAFD] px-5 py-3">
                  <button
                    type="button"
                    onClick={closeDetailModal}
                    className="rounded-md border border-[#DCE5F1] bg-white px-5 py-2 text-[12px] font-medium text-[#354760] transition hover:bg-slate-50"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="fixed right-5 top-5 z-100 flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-[11px] text-[#354760] shadow-lg"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                ✓
              </span>
              <span className="flex-1">{notice}</span>
              <button
                type="button"
                onClick={() => setNotice('')}
                className="text-slate-400"
              >
                ×
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
