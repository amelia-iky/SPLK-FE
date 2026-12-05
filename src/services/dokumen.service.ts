import { ApiError, tokenStorage } from './api';
import { getDummyDB, nextId, paginate, saveDummyDB, triggerDummyFileDownload } from './dummyStore';
import type { DokumenItem } from '../types/api';

export const dokumenService = {
  uploadForPendaftaran: async (pendaftaranId: number, jenisDokumen: string, file: File): Promise<DokumenItem> => {
    const db = getDummyDB();
    const user = tokenStorage.getUser();
    const created: DokumenItem = {
      id: nextId(db.dokumen),
      id_peserta_program: pendaftaranId,
      id_kelompok_kkn: null,
      jenis_dokumen: jenisDokumen,
      nama_file: file.name,
      ukuran_file: file.size || 102400,
      mime_type: file.type || 'application/pdf',
      diunggah_oleh: user?.id ?? 5,
      uploaded_at: new Date().toISOString(),
      is_verified: false,
      verified_by: null,
      verified_at: null,
    };
    db.dokumen.unshift(created);
    saveDummyDB(db);
    return created;
  },

  listForPendaftaran: async (pendaftaranId: number) => {
    const db = getDummyDB();
    return paginate(db.dokumen.filter((d) => d.id_peserta_program === pendaftaranId));
  },

  uploadForKKNKelompok: async (kelompokId: number, jenisDokumen: string, file: File): Promise<DokumenItem> => {
    const db = getDummyDB();
    const user = tokenStorage.getUser();
    const created: DokumenItem = {
      id: nextId(db.dokumen),
      id_peserta_program: null,
      id_kelompok_kkn: kelompokId,
      jenis_dokumen: jenisDokumen,
      nama_file: file.name,
      ukuran_file: file.size || 102400,
      mime_type: file.type || 'application/pdf',
      diunggah_oleh: user?.id ?? 5,
      uploaded_at: new Date().toISOString(),
      is_verified: false,
      verified_by: null,
      verified_at: null,
    };
    db.dokumen.unshift(created);
    saveDummyDB(db);
    return created;
  },

  listForKKNKelompok: async (kelompokId: number) => {
    const db = getDummyDB();
    return paginate(db.dokumen.filter((d) => d.id_kelompok_kkn === kelompokId));
  },

  download: async (dokumenId: number, fallbackFilename = 'dokumen.pdf'): Promise<void> => {
    const doc = getDummyDB().dokumen.find((d) => d.id === dokumenId);
    const filename = doc?.nama_file || fallbackFilename;
    triggerDummyFileDownload(filename, `Simulasi file dokumen SPLK: ${filename}`);
  },

  updateKomentar: async (dokumenId: number, komentar: string): Promise<DokumenItem> => {
    const db = getDummyDB();
    const doc = db.dokumen.find((d) => d.id === dokumenId);
    if (!doc) {
      throw new ApiError(404, 'NOT_FOUND', 'Dokumen tidak ditemukan.');
    }
    doc.komentar = komentar.trim();
    saveDummyDB(db);
    return { ...doc };
  },

  delete: async (dokumenId: number): Promise<void> => {
    const db = getDummyDB();
    db.dokumen = db.dokumen.filter((d) => d.id !== dokumenId);
    saveDummyDB(db);
  },
};
