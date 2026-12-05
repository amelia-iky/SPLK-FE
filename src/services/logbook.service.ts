import { ApiError } from './api';
import { getDummyDB, nextId, paginate, saveDummyDB } from './dummyStore';
import type { LogbookItem } from '../types/api';

export const logbookService = {
  list: async (pendaftaranId: number, params?: { page?: number; limit?: number }) => {
    const list = getDummyDB().logbook.filter((l) => l.id_peserta_program === pendaftaranId);
    return paginate(list, params?.page, params?.limit);
  },

  getById: async (pendaftaranId: number, logbookId: number): Promise<LogbookItem> => {
    const item = getDummyDB().logbook.find(
      (l) => l.id_peserta_program === pendaftaranId && l.id === logbookId,
    );
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'Logbook tidak ditemukan.');
    return item;
  },

  create: async (
    pendaftaranId: number,
    body: {
      tanggal: string;
      topik_bimbingan: string;
      catatan?: string;
      pertemuan_berikutnya?: string;
    },
  ): Promise<LogbookItem> => {
    const db = getDummyDB();
    const reg = db.pendaftaran.find((p) => p.id === pendaftaranId);
    const now = new Date().toISOString();
    const created: LogbookItem = {
      id: nextId(db.logbook),
      id_peserta_program: pendaftaranId,
      id_dosen: reg?.dosen_pembimbing?.id ?? 1,
      nama_dosen: reg?.dosen_pembimbing?.nama ?? 'Dr. I Gede Wirawan, S.Kom., M.T.',
      tanggal: body.tanggal,
      topik_bimbingan: body.topik_bimbingan,
      catatan: body.catatan ?? null,
      pertemuan_berikutnya: body.pertemuan_berikutnya ?? null,
      created_at: now,
      updated_at: now,
    };
    db.logbook.unshift(created);
    saveDummyDB(db);
    return created;
  },

  update: async (
    pendaftaranId: number,
    logbookId: number,
    body: {
      tanggal?: string;
      topik_bimbingan: string;
      catatan?: string;
      pertemuan_berikutnya?: string;
    },
  ): Promise<LogbookItem> => {
    const db = getDummyDB();
    const idx = db.logbook.findIndex(
      (l) => l.id_peserta_program === pendaftaranId && l.id === logbookId,
    );
    if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Logbook tidak ditemukan.');
    db.logbook[idx] = {
      ...db.logbook[idx],
      tanggal: body.tanggal ?? db.logbook[idx].tanggal,
      topik_bimbingan: body.topik_bimbingan,
      catatan: body.catatan ?? null,
      pertemuan_berikutnya: body.pertemuan_berikutnya ?? null,
      updated_at: new Date().toISOString(),
    };
    saveDummyDB(db);
    return db.logbook[idx];
  },
};
