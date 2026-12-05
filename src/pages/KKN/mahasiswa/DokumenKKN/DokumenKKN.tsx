import {
  FileText,
  Upload,
  Eye,
  Download,
  Pencil,
  Trash2,
  AlertCircle,
  Check,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, dokumenService, pendaftaranService } from '../../../../services';

interface DocumentData {
  id: number;
  remoteId?: number;
  jenis: string;
  title: string;
  description: string;
  status: 'Belum diunggah' | 'Sudah diunggah';
  fileName?: string;
  fileSize?: string;
  uploadedAt?: string;
}

const DEFAULT_DOCS: DocumentData[] = [
  {
    id: 1,
    jenis: 'proposal_KKN',
    title: 'Unggah Proposal',
    description:
      'Dokumen proposal mahasiswa untuk pelaksanaan KKN di lokasi tujuan.',
    status: 'Belum diunggah',
  },
  {
    id: 2,
    jenis: 'laporan_individu_kkn',
    title: 'Laporan Individu',
    description: 'Proposal atau laporan kegiatan individu selama pelaksanaan KKN.',
    status: 'Belum diunggah',
  },
  {
    id: 3,
    jenis: 'laporan_kelompok_kkn',
    title: 'Laporan Kelompok',
    description:
      'Dokumen laporan akhir pelaksanaan KKN yang telah disetujui pembimbing lapangan dan dosen pembimbing.',
    status: 'Belum diunggah',
  },
];

export default function DokumenKKN() {
  const [documents, setDocuments] = useState<DocumentData[]>(DEFAULT_DOCS);
  const [pendaftaranId, setPendaftaranId] = useState<number | null>(null);

  const [selectedDocument, setSelectedDocument] = useState<number | null>(null);
  const [previewDocument, setPreviewDocument] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocuments = useCallback(async () => {
    try {
      const daftarRes = await pendaftaranService.list({
        jenis_program: 'kkn',
        limit: 10,
      });
      const first = daftarRes.data[0];
      if (!first) return;
      setPendaftaranId(first.id);
      const docsRes = await dokumenService.listForPendaftaran(first.id);
      setDocuments(
        DEFAULT_DOCS.map((slot) => {
          const matched = docsRes.data.find(
            (d) =>
              d.jenis_dokumen.toLowerCase() === slot.jenis.toLowerCase() ||
              d.jenis_dokumen.toLowerCase() === slot.title.toLowerCase(),
          );
          if (!matched) return slot;
          return {
            ...slot,
            remoteId: matched.id,
            status: 'Sudah diunggah',
            fileName: matched.nama_file,
            fileSize: matched.ukuran_bytes
              ? `${Math.max(1, Math.round(matched.ukuran_bytes / 1024))} KB`
              : '-',
            uploadedAt: new Date(matched.created_at).toLocaleString('id-ID'),
          };
        }),
      );
    } catch {
      // biarkan slot kosong
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const handleUpload = async (file?: File) => {
    if (!file || selectedDocument === null) return;

    const sizeInMB = file.size / (1024 * 1024);

    if (sizeInMB > 10) {
      setNotice('Ukuran file maksimal 10 MB.');
      return;
    }

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (
      !allowedTypes.includes(file.type) &&
      !/\.(pdf|doc|docx)$/i.test(file.name)
    ) {
      setNotice('Format file harus PDF, DOC, atau DOCX.');
      return;
    }

    if (!pendaftaranId) {
      setNotice('Anda belum memiliki pendaftaran KKN aktif.');
      return;
    }

    const slot = documents.find((d) => d.id === selectedDocument);
    if (!slot) return;

    try {
      await dokumenService.uploadForPendaftaran(pendaftaranId, slot.jenis, file);
      await loadDocuments();
      setNotice('Dokumen berhasil diunggah ke server.');
      setSelectedDocument(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setNotice(
        err instanceof ApiError ? err.message : 'Gagal mengunggah dokumen.',
      );
    }
  };

  const handleDelete = async (id: number) => {
    const slot = documents.find((d) => d.id === id);
    if (!slot?.remoteId) return;
    try {
      await dokumenService.delete(slot.remoteId);
      await loadDocuments();
      setNotice('Dokumen berhasil dihapus.');
    } catch (err) {
      setNotice(
        err instanceof ApiError ? err.message : 'Gagal menghapus dokumen.',
      );
    }
  };

  const uploadedCount = documents.filter(
    (document) => document.status === 'Sudah diunggah',
  ).length;

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Dokumen KKN
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola dokumen yang diperlukan selama program KKN.
          </p>
        </div>

        {/* NOTIFIKASI TOAST */}
        {notice && (
          <div
            role="status"
            className="fixed right-5 top-5 z-[80] flex w-[326px] max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-lg"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-[#24334D]">
                Informasi
              </p>
              <p className="mt-1 text-[11px] text-[#71819B]">{notice}</p>
            </div>

            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Tutup notifikasi"
              className="text-[#8291A8] hover:text-[#172943]"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* CARD DOKUMEN SAYA */}
        <section className="rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex flex-col gap-2 border-b border-[#E8EEF7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h2 className="text-[13px] font-bold text-[#172943]">
                Dokumen Saya
              </h2>
              <p className="mt-0.5 text-[11px] text-[#71819B]">
                Unggah dan kelola dokumen KKN Anda secara mandiri.
              </p>
            </div>

            <span className="inline-flex w-fit rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[9px] font-semibold text-[#3569F6]">
              {uploadedCount} dari {documents.length} dokumen diunggah
            </span>
          </div>

          <div className="p-4 sm:p-5">
            <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
              {documents.map((document) => {
                const uploaded = document.status === 'Sudah diunggah';

                return (
                  <article
                    key={document.id}
                    className="flex h-full min-w-0 flex-col rounded-lg border border-[#DCE7F8] bg-white p-4 transition hover:border-[#B8CCFF] hover:bg-[#FCFDFF]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[12px] font-bold text-[#172943]">
                        {document.title}
                      </h3>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-semibold ${uploaded
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-slate-100 text-slate-600'
                          }`}
                      >
                        {uploaded ? 'Sudah diunggah' : 'Belum diunggah'}
                      </span>
                    </div>

                    <p className="mt-2 min-h-[40px] text-[10px] leading-5 text-[#71819B]">
                      {document.description}
                    </p>

                    {uploaded ? (
                      <div className="mt-3 flex min-w-0 items-center gap-2.5 rounded-md border border-[#DCE7F8] bg-[#F8FAFD] p-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-500">
                          <FileText size={16} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[10px] font-semibold text-[#273750]">
                            {document.fileName}
                          </p>
                          <p className="mt-0.5 text-[9px] text-[#8291A8]">
                            {document.fileSize} • {document.uploadedAt}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 flex min-h-[90px] flex-col items-center justify-center rounded-md border border-dashed border-[#B8CCFF] bg-[#F8FAFD] px-3 py-3 text-center">
                        <Upload size={18} className="text-[#8EA3C0]" />
                        <p className="mt-1.5 text-[10px] font-semibold text-[#52627A]">
                          Berkas belum tersedia
                        </p>
                        <p className="mt-0.5 text-[9px] text-[#91A0B5]">
                          Format PDF, DOC, DOCX • Maks. 10 MB
                        </p>
                      </div>
                    )}

                    {document.id === 3 && !uploaded && (
                      <div className="mt-3 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-2.5">
                        <AlertCircle
                          size={13}
                          className="mt-0.5 shrink-0 text-amber-600"
                        />
                        <p className="text-[9px] leading-relaxed text-amber-700">
                          Dapat diunggah menjelang akhir masa KKN setelah seluruh
                          laporan dan evaluasi lapangan diselesaikan.
                        </p>
                      </div>
                    )}

                    <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#EDF1F7] pt-4">
                      {uploaded && (
                        <>
                          <button
                            type="button"
                            onClick={() => setPreviewDocument(document.id)}
                            className="inline-flex h-7 items-center gap-1 rounded-md border border-[#B8CCFF] bg-white px-2.5 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Eye size={12} />
                            Lihat
                          </button>

                          <button
                            type="button"
                            onClick={async () => {
                              if (!document.remoteId || !document.fileName) {
                                setNotice('File tidak tersedia di server.');
                                return;
                              }
                              try {
                                await dokumenService.download(
                                  document.remoteId,
                                  document.fileName,
                                );
                              } catch (err) {
                                setNotice(
                                  err instanceof ApiError
                                    ? err.message
                                    : 'Gagal mengunduh dokumen.',
                                );
                              }
                            }}
                            className="inline-flex h-7 items-center gap-1 rounded-md border border-[#DCE5F1] bg-white px-2.5 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
                          >
                            <Download size={12} />
                            Unduh
                          </button>

                          <div className="flex-1" />

                          <button
                            type="button"
                            aria-label="Ubah dokumen"
                            title="Ubah dokumen"
                            onClick={() => {
                              setSelectedDocument(document.id);
                              fileInputRef.current?.click();
                            }}
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Pencil size={12} />
                          </button>

                          <button
                            type="button"
                            aria-label="Hapus dokumen"
                            title="Hapus dokumen"
                            onClick={() => handleDelete(document.id)}
                            className="flex h-7 w-7 items-center justify-center rounded-md border border-red-200 text-red-500 transition hover:bg-red-50"
                          >
                            <Trash2 size={12} />
                          </button>
                        </>
                      )}

                      {!uploaded && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDocument(document.id);
                            fileInputRef.current?.click();
                          }}
                          className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
                        >
                          <Upload size={13} />
                          Upload Dokumen
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            className="hidden"
            onChange={(event) => handleUpload(event.target.files?.[0])}
          />
        </section>

        {/* MODAL DETAIL DOKUMEN */}
        {previewDocument !== null && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-3 sm:p-5"
            onClick={() => setPreviewDocument(null)}
          >
            <div
              className="w-full max-w-md overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex shrink-0 items-center justify-between border-b border-[#E8EEF7] bg-white px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <FileText size={18} />
                  </div>
                  <div>
                    <h2 className="text-[14px] font-bold text-[#172943]">
                      Detail Dokumen
                    </h2>
                    <p className="mt-0.5 text-[10px] text-[#8291A8]">
                      Informasi file dokumen yang diunggah.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewDocument(null)}
                  className="rounded-md p-1.5 text-[#8291A8] hover:bg-[#F4F7FC] hover:text-[#172943]"
                  aria-label="Tutup modal"
                >
                  <X size={18} />
                </button>
              </div>

              {documents
                .filter((document) => document.id === previewDocument)
                .map((document) => (
                  <div key={document.id} className="p-5">
                    <p className="text-[10px] font-semibold text-[#8291A8]">
                      {document.title}
                    </p>
                    <p className="mt-1.5 break-all text-[12px] font-bold text-[#172943]">
                      {document.fileName}
                    </p>
                    <div className="mt-4 space-y-1.5 rounded-lg border border-[#E8EEF7] bg-[#F8FAFD] p-3 text-[10px] text-[#71819B]">
                      <p>
                        Ukuran File:{' '}
                        <span className="font-semibold text-[#273750]">
                          {document.fileSize}
                        </span>
                      </p>
                      <p>
                        Waktu Diunggah:{' '}
                        <span className="font-semibold text-[#273750]">
                          {document.uploadedAt}
                        </span>
                      </p>
                    </div>
                  </div>
                ))}

              <div className="flex justify-end border-t border-[#E8EEF7] bg-white px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => setPreviewDocument(null)}
                  className="h-9 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
