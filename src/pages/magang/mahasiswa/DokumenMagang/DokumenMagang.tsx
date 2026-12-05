import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FileText,
  Download,
  Upload,
  FileCheck2,
  Trash2,
  Eye,
  Info,
} from 'lucide-react';
import { ApiError, dokumenService, pendaftaranService } from '../../../../services';

type DocumentItem = {
  id: number;
  jenisDokumen: string;
  title: string;
  description: string;
  status: 'Belum diunggah' | 'Sudah diunggah';
  file: File | null;
  remoteId?: number;
  remoteName?: string;
  remoteSize?: number;
};

const documentSlots: Array<Pick<DocumentItem, 'id' | 'jenisDokumen' | 'title' | 'description'>> = [
  {
    id: 1,
    jenisDokumen: 'surat_izin_ortu',
    title: 'Surat Izin Orang Tua',
    description: 'Dokumen surat izin dari orang tua/wali mahasiswa.',
  },
  {
    id: 2,
    jenisDokumen: 'proposal',
    title: 'Proposal Magang',
    description: 'Proposal rencana kegiatan magang selama semester.',
  },
  {
    id: 3,
    jenisDokumen: 'laporan_akhir',
    title: 'Laporan Akhir Magang',
    description: 'Dokumen laporan akhir pelaksanaan magang.',
  },
];

export default function DokumenMagang() {
  const [pendaftaranId, setPendaftaranId] = useState<number | null>(null);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>(() =>
    documentSlots.map((slot) => ({
      ...slot,
      status: 'Belum diunggah',
      file: null,
    })),
  );

  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const loadDocuments = useCallback(async () => {
    setErrorMsg(null);
    try {
      const daftarRes = await pendaftaranService.list({ jenis_program: 'magang', limit: 10 });
      const isReadOnlyMode =
        localStorage.getItem('program-readonly') === 'true' ||
        sessionStorage.getItem('program-readonly') === 'true';
      const active = isReadOnlyMode
        ? (daftarRes.data.find((d) => d.status === 'selesai') ?? daftarRes.data[0])
        : (daftarRes.data.find((d) => d.status !== 'selesai') ?? null);
      if (!active) {
        setPendaftaranId(null);
        return;
      }
      setPendaftaranId(active.id);
      setIsReadOnly(
        active.status === 'selesai' ||
          localStorage.getItem('program-readonly') === 'true',
      );
      const docRes = await dokumenService.listForPendaftaran(active.id);
      setDocuments(
        documentSlots.map((slot) => {
          const found = docRes.data.find(
            (d) => d.jenis_dokumen.toLowerCase() === slot.jenisDokumen,
          );
          return {
            ...slot,
            status: found ? 'Sudah diunggah' : 'Belum diunggah',
            file: null,
            remoteId: found?.id,
            remoteName: found?.nama_file,
            remoteSize: found?.ukuran_file,
          };
        }),
      );
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : 'Gagal memuat daftar dokumen dari server.',
      );
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const handleUpload = async (id: number, file: File | undefined) => {
    if (!file) return;

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    const allowedExtensions = /\.(pdf|doc|docx)$/i;

    if (
      !allowedTypes.includes(file.type) &&
      !allowedExtensions.test(file.name)
    ) {
      alert('Format file harus PDF, DOC, atau DOCX.');
      return;
    }

    if (!pendaftaranId) {
      alert('Pendaftaran program Magang aktif belum ditemukan.');
      return;
    }

    const slot = documents.find((d) => d.id === id);
    if (!slot) return;

    try {
      await dokumenService.uploadForPendaftaran(pendaftaranId, slot.jenisDokumen, file);
      await loadDocuments();
    } catch (err) {
      alert(
        err instanceof ApiError
          ? err.message
          : 'Gagal mengunggah dokumen ke server.',
      );
    }
  };

  const handleDelete = async (id: number) => {
    const slot = documents.find((d) => d.id === id);
    if (!slot?.remoteId) return;
    try {
      await dokumenService.delete(slot.remoteId);
      await loadDocuments();
    } catch (err) {
      alert(
        err instanceof ApiError
          ? err.message
          : 'Gagal menghapus dokumen dari server.',
      );
    }
  };

  const handleDownload = (title: string) => {
    alert(`Format template ${title} belum tersedia di server.`);
  };

  const handleFileDownload = async (doc: DocumentItem) => {
    if (!doc.remoteId) return;
    try {
      await dokumenService.download(doc.remoteId, doc.remoteName || `${doc.jenisDokumen}.pdf`);
    } catch (err) {
      alert(
        err instanceof ApiError
          ? err.message
          : 'Gagal mengunduh dokumen dari server.',
      );
    }
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* Judul Halaman */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Dokumen Magang
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Unggah dan kelola dokumen magang Anda dengan mudah.
          </p>
        </div>

        {/* Panduan Dokumen */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="border-b border-[#E8EEF7] px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Panduan Dokumen
                </h2>
                <p className="mt-0.5 text-[11px] text-[#71819B]">
                  Download format dokumen yang diperlukan sebelum mengunggah dokumen magang.
                </p>
              </div>

              <span className="inline-flex rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[9px] font-semibold text-[#3569F6]">
                Terpadu Resmi
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 p-4 sm:p-5 md:grid-cols-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-4 transition hover:border-[#B8CCFF] hover:bg-white"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <FileText size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-[12px] font-bold text-[#172943]">
                      {doc.title}
                    </h3>

                    <p className="mt-1 text-[10px] leading-5 text-[#71819B]">
                      Format{' '}
                      {doc.title === 'Surat Izin Orang Tua'
                        ? 'Surat Izin Orang Tua (DOCX)'
                        : doc.title === 'Proposal Magang'
                          ? 'Proposal Magang (DOCX)'
                          : 'Laporan Akhir Magang (DOCX)'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDownload(doc.title)}
                  className="mt-4 inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                >
                  <Download size={13} />
                  Download Format
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Dokumen Saya */}
        <div className="rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="border-b border-[#E8EEF7] px-4 py-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Dokumen Saya
            </h2>
            <p className="mt-0.5 text-[11px] text-[#71819B]">
              Unggah dan kelola dokumen magang secara mandiri.
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-4 p-4 sm:p-5 md:grid-cols-3">
            {documents.map((doc, index) => (
              <div
                key={doc.id}
                className="flex h-full flex-col rounded-lg border border-[#DCE7F8] bg-white p-4 transition hover:border-[#B8CCFF] hover:shadow-sm"
              >
                {/* Judul dan Status */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-[12px] font-bold text-[#172943]">
                      {doc.title}
                    </h3>

                    <p className="mt-1 text-[10px] leading-5 text-[#71819B]">
                      {doc.description}
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                      doc.file
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-[#F4F7FC] text-[#71819B]'
                    }`}
                  >
                    {doc.file ? 'Sudah diunggah' : 'Belum diunggah'}
                  </span>
                </div>

                {/* Input File */}
                <input
                  ref={(el) => {
                    fileInputRefs.current[index] = el;
                  }}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => {
                    handleUpload(doc.id, e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />

                {/* Area Dokumen */}
                {errorMsg && (
                  <p className="mt-2 text-[10px] text-red-600">{errorMsg}</p>
                )}
                {doc.remoteName ? (
                  <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                      <FileCheck2 size={17} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10px] font-semibold text-[#273750]">
                        {doc.remoteName}
                      </p>

                      <p className="mt-0.5 text-[10px] text-[#71819B]">
                        {((doc.remoteSize ?? 0) / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex min-h-28 flex-col items-center justify-center rounded-lg border border-dashed border-[#B8CCFF] bg-[#F8FAFF] p-4 text-center">
                    <Upload size={18} className="text-[#8EA3C0]" />

                    <p className="mt-2 text-[11px] font-semibold text-[#52627A]">
                      Berkas belum tersedia
                    </p>

                    <p className="mt-0.5 text-[10px] text-[#91A0B5]">
                      Format PDF, DOC, atau DOCX
                    </p>
                  </div>
                )}

                {/* Keterangan Laporan Akhir */}
                {doc.id === 3 && (
                  <div className="mt-3 flex gap-2 rounded-lg border border-amber-200 bg-amber-50/60 p-2.5">
                    <Info
                      size={14}
                      className="mt-0.5 shrink-0 text-amber-600"
                    />

                    <p className="text-[10px] leading-5 text-amber-700">
                      Dapat diunggah menjelang akhir masa magang
                      setelah seluruh logbook dan evaluasi lapangan
                      diselesaikan.
                    </p>
                  </div>
                )}

                {/* Tombol Aksi */}
                <div className="mt-auto pt-4">
                  {doc.remoteId ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleFileDownload(doc)}
                        className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                      >
                        <Eye size={13} />
                        Unduh
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(doc.id)}
                        disabled={isReadOnly}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-red-200 bg-white text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Hapus dokumen"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRefs.current[index]?.click()}
                      disabled={isReadOnly}
                      className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2857E4] disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      <Upload size={13} />
                      Upload Dokumen
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
