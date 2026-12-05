import { ApiError } from './api';
import { getDummyDB, nextId, paginate, saveDummyDB } from './dummyStore';
import type { PengumumanItem } from '../types/api';

function filterPengumuman(params?: { target_role?: string; search?: string }): PengumumanItem[] {
  let list = [...getDummyDB().pengumuman];
  if (params?.target_role) {
    list = list.filter((p) => p.target_role === params.target_role);
  }
  if (params?.search) {
    const s = params.search.toLowerCase();
    list = list.filter(
      (p) => p.judul.toLowerCase().includes(s) || p.isi.toLowerCase().includes(s),
    );
  }
  return list;
}

export const pengumumanService = {
  list: async (params?: { search?: string; page?: number; limit?: number }) =>
    paginate(filterPengumuman(params), params?.page, params?.limit),

  getById: async (id: number): Promise<PengumumanItem> => {
    const item = getDummyDB().pengumuman.find((p) => p.id === id);
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'Pengumuman tidak ditemukan.');
    return item;
  },

  admin: {
    list: async (params?: { target_role?: string; search?: string; page?: number; limit?: number }) =>
      paginate(filterPengumuman(params), params?.page, params?.limit),

    getById: async (id: number): Promise<PengumumanItem> => {
      const item = getDummyDB().pengumuman.find((p) => p.id === id);
      if (!item) throw new ApiError(404, 'NOT_FOUND', 'Pengumuman tidak ditemukan.');
      return item;
    },

    create: async (body: { judul: string; isi: string; target_role?: string | null }): Promise<PengumumanItem> => {
      const db = getDummyDB();
      const created: PengumumanItem = {
        id: nextId(db.pengumuman),
        judul: body.judul,
        isi: body.isi,
        dibuat_oleh: 1,
        nama_pembuat: 'Operator SPLK Undiksha',
        tanggal_terbit: new Date().toISOString(),
        target_role: body.target_role ?? null,
      };
      db.pengumuman.unshift(created);
      saveDummyDB(db);
      return created;
    },

    update: async (
      id: number,
      body: { judul: string; isi: string; target_role?: string | null },
    ): Promise<PengumumanItem> => {
      const db = getDummyDB();
      const idx = db.pengumuman.findIndex((p) => p.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Pengumuman tidak ditemukan.');
      db.pengumuman[idx] = {
        ...db.pengumuman[idx],
        judul: body.judul,
        isi: body.isi,
        target_role: body.target_role ?? null,
      };
      saveDummyDB(db);
      return db.pengumuman[idx];
    },

    delete: async (id: number): Promise<void> => {
      const db = getDummyDB();
      db.pengumuman = db.pengumuman.filter((p) => p.id !== id);
      saveDummyDB(db);
    },
  },
};
