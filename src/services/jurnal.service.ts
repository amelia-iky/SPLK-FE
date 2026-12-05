import { ApiError } from './api';
import { getDummyDB, nextId, paginate, saveDummyDB } from './dummyStore';
import type { JurnalItem } from '../types/api';

export const jurnalService = {
  list: async (
    pendaftaranId: number,
    params?: { tanggal_mulai?: string; tanggal_selesai?: string; status?: string; page?: number; limit?: number },
  ) => {
    let list = getDummyDB().jurnal.filter((j) => j.id_peserta_program === pendaftaranId);
    if (params?.status) {
      list = list.filter((j) => j.status === params.status);
    }
    if (params?.tanggal_mulai) {
      list = list.filter((j) => j.tanggal >= params.tanggal_mulai!);
    }
    if (params?.tanggal_selesai) {
      list = list.filter((j) => j.tanggal <= params.tanggal_selesai!);
    }
    return paginate(list, params?.page, params?.limit);
  },

  getById: async (pendaftaranId: number, jurnalId: number): Promise<JurnalItem> => {
    const item = getDummyDB().jurnal.find(
      (j) => j.id_peserta_program === pendaftaranId && j.id === jurnalId,
    );
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'Jurnal tidak ditemukan.');
    return item;
  },

  create: async (
    pendaftaranId: number,
    body: {
      tanggal: string;
      judul: string;
      isi: string;
      kendala?: string;
      solusi?: string;
      status: 'draft' | 'disubmit';
    },
  ): Promise<JurnalItem> => {
    const db = getDummyDB();
    const now = new Date().toISOString();
    const created: JurnalItem = {
      id: nextId(db.jurnal),
      id_peserta_program: pendaftaranId,
      tanggal: body.tanggal,
      judul: body.judul,
      isi: body.isi,
      kendala: body.kendala ?? null,
      solusi: body.solusi ?? null,
      status: body.status,
      catatan_reviewer: null,
      created_at: now,
      updated_at: now,
    };
    db.jurnal.unshift(created);
    saveDummyDB(db);
    return created;
  },

  update: async (
    pendaftaranId: number,
    jurnalId: number,
    body: {
      tanggal?: string;
      judul: string;
      isi: string;
      kendala?: string;
      solusi?: string;
      status: 'draft' | 'disubmit';
    },
  ): Promise<JurnalItem> => {
    const db = getDummyDB();
    const idx = db.jurnal.findIndex(
      (j) => j.id_peserta_program === pendaftaranId && j.id === jurnalId,
    );
    if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Jurnal tidak ditemukan.');
    db.jurnal[idx] = {
      ...db.jurnal[idx],
      tanggal: body.tanggal ?? db.jurnal[idx].tanggal,
      judul: body.judul,
      isi: body.isi,
      kendala: body.kendala ?? null,
      solusi: body.solusi ?? null,
      status: body.status,
      updated_at: new Date().toISOString(),
    };
    saveDummyDB(db);
    return db.jurnal[idx];
  },
};
