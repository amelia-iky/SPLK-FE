import { ApiError } from './api';
import { getDummyDB, nextId, paginate, saveDummyDB } from './dummyStore';
import type {
  CreatePeriodeRequest,
  JenisProgram,
  Periode,
  StatusPeriode,
  UpdatePeriodeRequest,
} from '../types/api';

export interface PeriodeFilterParams {
  jenis_program?: JenisProgram;
  status?: StatusPeriode;
  page?: number;
  limit?: number;
}

function filterPeriode(params?: PeriodeFilterParams): Periode[] {
  const db = getDummyDB();
  let list = [...db.periode];
  if (params?.jenis_program) {
    list = list.filter((p) => p.jenis_program === params.jenis_program);
  }
  if (params?.status) {
    list = list.filter((p) => p.status === params.status);
  }
  return list;
}

export const periodeService = {
  list: async (params?: PeriodeFilterParams) =>
    paginate(filterPeriode(params), params?.page, params?.limit),

  getById: async (id: number): Promise<Periode> => {
    const item = getDummyDB().periode.find((p) => p.id === id);
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'Periode tidak ditemukan.');
    return item;
  },

  admin: {
    list: async (params?: PeriodeFilterParams) =>
      paginate(filterPeriode(params), params?.page, params?.limit),

    getById: async (id: number): Promise<Periode> => {
      const item = getDummyDB().periode.find((p) => p.id === id);
      if (!item) throw new ApiError(404, 'NOT_FOUND', 'Periode tidak ditemukan.');
      return item;
    },

    create: async (body: CreatePeriodeRequest): Promise<Periode> => {
      const db = getDummyDB();
      const created: Periode = {
        id: nextId(db.periode),
        ...body,
        status: 'draft',
        dibuat_oleh: 1,
        created_at: new Date().toISOString(),
      };
      db.periode.unshift(created);
      saveDummyDB(db);
      return created;
    },

    update: async (id: number, body: UpdatePeriodeRequest): Promise<Periode> => {
      const db = getDummyDB();
      const idx = db.periode.findIndex((p) => p.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Periode tidak ditemukan.');
      db.periode[idx] = { ...db.periode[idx], ...body };
      saveDummyDB(db);
      return db.periode[idx];
    },

    aktifkan: async (id: number): Promise<Periode> => {
      const db = getDummyDB();
      const idx = db.periode.findIndex((p) => p.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Periode tidak ditemukan.');
      db.periode[idx] = { ...db.periode[idx], status: 'aktif' };
      saveDummyDB(db);
      return db.periode[idx];
    },

    selesaikan: async (id: number): Promise<Periode> => {
      const db = getDummyDB();
      const idx = db.periode.findIndex((p) => p.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Periode tidak ditemukan.');
      db.periode[idx] = { ...db.periode[idx], status: 'selesai' };
      saveDummyDB(db);
      return db.periode[idx];
    },
  },
};
