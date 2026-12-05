import {
  FileText,
  Upload,
  Eye,
  Download,
  Pencil,
  Trash2,
  AlertCircle,
  X,
  Check,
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
  fileUrl?: string;
}

const DEFAULT_DOCS: DocumentData[] = [
  {
    id: 1,
    jenis: 'proker_am',
    title: 'Unggah Proker',
    description:
      'Unggah dokumen Program Kerja (Proker) yang akan dilaksanakan selama program Asistensi Mengajar di sekolah mitra.',
    status: 'Belum diunggah',
  },
  {
    id: 2,
    jenis: 'tagihan_am',
    title: 'Unggah Tagihan',
    description:
      'Unggah dokumen tagihan yang diperlukan untuk keperluan administrasi program Asistensi Mengajar.',
    status: 'Belum diunggah',
  },
  {
    id: 3,
    jenis: 'laporan_orientasi_am',
    title: 'Laporan Aktivitas Orientasi dan Observasi',
    description:
      'Laporan pelaksanaan orientasi dan observasi awal di sekolah mitra, meliputi lingkungan sekolah, proses pembelajaran, dan kegiatan pendidikan.',
    status: 'Belum diunggah',
  },
];

export default function DokumenAM() {
  const [documents, setDocuments] = useState<DocumentData[]>(DEFAULT_DOCS);
  const [pendaftaranId, setPendaftaranId] = useState<number | null>(null);

  const [selectedDocument, setSelectedDocument] = useState<number | null>(null);
  const [previewDocument, setPreviewDocument] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadDocuments = useCallback(async () => {
    try {
      const daftarRes = await pendaftaranService.list({
        jenis_program: 'asistensi_mengajar',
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
      // tetap tampilkan slot kosong
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const uploadedCount = documents.filter(
    (document) => document.status === 'Sudah diunggah',
  ).length;

  const handleUpload = async (file?: File) => {
    if (!file || selectedDocument === null) return;

    const sizeInMB = file.size / (1024 * 1024);

    if (sizeInMB > 10) {
      setNotice('Ukuran file maksimal 10 MB.');
      setSelectedDocument(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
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
      setSelectedDocument(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (!pendaftaranId) {
      setNotice('Anda belum memiliki pendaftaran Asistensi Mengajar aktif.');
      return;
    }

    const slot = documents.find((d) => d.id === selectedDocument);
    if (!slot) return;

    try {
      await dokumenService.uploadForPendaftaran(pendaftaranId, slot.jenis, file);
      await loadDocuments();
      setNotice('Dokumen berhasil diunggah ke server.');
      setSelectedDocument(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setNotice(
        err instanceof ApiError ? err.message : 'Gagal mengunggah dokumen.',
      );
    }
  };

  const handleDelete = async (id: number) => {
    const document = documents.find((item) => item.id === id);
    if (!document?.remoteId) return;

    try {
      await dokumenService.delete(document.remoteId);
      await loadDocuments();
      setPreviewDocument(null);
      setNotice('Dokumen berhasil dihapus.');
    } catch (err) {
      setNotice(
        err instanceof ApiError ? err.message : 'Gagal menghapus dokumen.',
      );
    }
  };

  const handleDownload = async (document: DocumentData) => {
    if (!document.remoteId || !document.fileName) {
      setNotice('File tidak tersedia. Silakan unggah ulang dokumen.');
      return;
    }

    try {
      await dokumenService.download(document.remoteId, document.fileName);
    } catch (err) {
      setNotice(
        err instanceof ApiError ? err.message : 'Gagal mengunduh dokumen.',
      );
    }
  };

  const handlePreview = (document: DocumentData) => {
    if (!document.fileUrl) {
      setNotice('File tidak tersedia. Silakan unggah ulang dokumen.');
      return;
    }

    if (document.fileName && /\.(pdf)$/i.test(document.fileName)) {
      window.open(document.fileUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setPreviewDocument(document.id);
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Dokumen Asistensi Mengajar
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola dokumen yang diperlukan selama program Asistensi Mengajar.
          </p>
        </div>

        {/* CARD DOKUMEN */}
        <div className="rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          {/* HEADER CARD */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EEF7] px-4 py-4 sm:px-5">
            <div>
              <h2 className="text-[13px] font-bold text-[#172943]">
                Dokumen Saya
              </h2>
              <p className="mt-1 text-[11px] text-[#71819B]">
                Unggah dan kelola dokumen Asistensi Mengajar Anda secara mandiri.
              </p>
            </div>

            <span className="inline-flex rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[9px] font-semibold text-[#3569F6]">
              {uploadedCount} dari {documents.length} dokumen diunggah
            </span>
          </div>

          <div className="p-4 sm:p-5">
            <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
              {documents.map((document) => {
                const uploaded = document.status === 'Sudah diunggah';

                return (
                  <article
                    key={document.id}
                    className="flex h-full min-w-0 flex-col rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.06)] transition-shadow hover:shadow-[0_4px_10px_rgba(31,52,80,0.10)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[12px] font-bold text-[#172943]">
                        {document.title}
                      </h3>

                      <span
                        className={`shrink-0 inline-flex rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                          uploaded
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-[#F4F7FC] text-[#71819B]'
                        }`}
                      >
                        {document.status}
                      </span>
                    </div>

                    <p className="mt-2 min-h-[65px] text-[10px] leading-5 text-[#71819B]">
                      {document.description}
                    </p>

                    {uploaded ? (
                      <div className="mt-3 flex min-w-0 items-center gap-2 rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-500">
                          <FileText size={16} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[10px] font-semibold text-[#273750]">
                            {document.fileName}
                          </p>
                          <p className="mt-1 text-[9px] text-[#8291A8]">
                            {document.fileSize} • {document.uploadedAt}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 flex min-h-[100px] flex-col items-center justify-center rounded-lg border border-dashed border-[#B8CCFF] bg-[#F8FAFF] px-3 py-4 text-center">
                        <Upload size={19} className="text-[#8EA3C0]" />
                        <p className="mt-2 text-[10px] text-[#71819B]">
                          Berkas belum tersedia
                        </p>
                        <p className="mt-1 text-[9px] text-[#91A4BF]">
                          Format PDF, DOC, DOCX • Maks. 10 MB
                        </p>
                      </div>
                    )}

                    {document.id === 3 && !uploaded && (
                      <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5">
                        <AlertCircle
                          size={13}
                          className="mt-0.5 shrink-0 text-amber-600"
                        />
                        <p className="text-[9px] leading-relaxed text-amber-700">
                          Laporan ini berisi dokumentasi kegiatan orientasi dan
                          observasi awal di sekolah mitra.
                        </p>
                      </div>
                    )}

                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                      {uploaded ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handlePreview(document)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-2.5 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Eye size={12} />
                            Lihat
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDownload(document)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-2.5 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Download size={12} />
                            Unduh
                          </button>

                          <div className="flex-1" />

                          <button
                            type="button"
                            aria-label="Ubah dokumen"
                            onClick={() => {
                              setSelectedDocument(document.id);
                              fileInputRef.current?.click();
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Pencil size={12} />
                          </button>

                          <button
                            type="button"
                            aria-label="Hapus dokumen"
                            onClick={() => handleDelete(document.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-red-200 bg-white text-red-500 transition hover:bg-red-50"
                          >
                            <Trash2 size={12} />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDocument(document.id);
                            fileInputRef.current?.click();
                          }}
                          className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-[#B8CCFF] bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2a57d6]"
                        >
                          <Upload size={12} />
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
        </div>
      </div>

      {/* NOTIFIKASI */}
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
              Berhasil
            </p>
            <p className="mt-1 text-[11px] text-[#71819B]">{notice}</p>
          </div>

          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Tutup notifikasi"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* MODAL DETAIL DOKUMEN */}
      {previewDocument !== null && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setPreviewDocument(null);
            }
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            {/* HEADER MODAL */}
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
                    Informasi lengkap dokumen yang diunggah.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPreviewDocument(null)}
                aria-label="Tutup modal"
                className="rounded-md p-1.5 text-[#8291A8] hover:bg-slate-100 hover:text-[#172943]"
              >
                <X size={18} />
              </button>
            </div>

            {/* ISI MODAL */}
            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
              {documents
                .filter((document) => document.id === previewDocument)
                .map((document) => (
                  <div key={document.id} className="space-y-3">
                    <div>
                      <p className="mb-1 text-[10px] font-semibold text-[#8291A8]">
                        Nama Dokumen
                      </p>
                      <p className="text-[11px] font-medium text-[#273750]">
                        {document.title}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-[10px] font-semibold text-[#8291A8]">
                        Nama File
                      </p>
                      <p className="break-all text-[11px] font-semibold text-[#273750]">
                        {document.fileName}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-[10px] font-semibold text-[#8291A8]">
                        Ukuran File
                      </p>
                      <p className="text-[11px] font-medium text-[#273750]">
                        {document.fileSize}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-[10px] font-semibold text-[#8291A8]">
                        Diunggah
                      </p>
                      <p className="text-[11px] font-medium text-[#273750]">
                        {document.uploadedAt}
                      </p>
                    </div>
                  </div>
                ))}
            </div>

            {/* FOOTER MODAL */}
            <div className="flex shrink-0 justify-end border-t border-[#E8EEF7] bg-white px-5 py-4">
              <button
                type="button"
                onClick={() => setPreviewDocument(null)}
                className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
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
