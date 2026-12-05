import { ApiError } from './api';
import { getDummyDB, nextId, paginate, saveDummyDB } from './dummyStore';
import type { Fakultas, Jurusan, ProgramStudi } from '../types/api';

export const akademikService = {
  listFakultas: async () => {
    const db = getDummyDB();
    return paginate([...db.fakultas]);
  },
  getFakultas: async (id: number): Promise<Fakultas> => {
    const db = getDummyDB();
    const item = db.fakultas.find((f) => f.id === id);
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'Fakultas tidak ditemukan.');
    return item;
  },

  listJurusan: async (idFakultas?: number) => {
    const db = getDummyDB();
    const filtered = idFakultas ? db.jurusan.filter((j) => j.id_fakultas === idFakultas) : db.jurusan;
    return paginate([...filtered]);
  },
  getJurusan: async (id: number): Promise<Jurusan> => {
    const db = getDummyDB();
    const item = db.jurusan.find((j) => j.id === id);
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'Jurusan tidak ditemukan.');
    return item;
  },

  listProgramStudi: async (idJurusan?: number) => {
    const db = getDummyDB();
    const filtered = idJurusan ? db.programStudi.filter((p) => p.id_jurusan === idJurusan) : db.programStudi;
    return paginate([...filtered]);
  },
  getProgramStudi: async (id: number): Promise<ProgramStudi> => {
    const db = getDummyDB();
    const item = db.programStudi.find((p) => p.id === id);
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'Program studi tidak ditemukan.');
    return item;
  },

  admin: {
    listFakultas: async () => paginate([...getDummyDB().fakultas]),
    createFakultas: async (body: { nama: string; kode?: string | null }): Promise<Fakultas> => {
      const db = getDummyDB();
      const created: Fakultas = { id: nextId(db.fakultas), nama: body.nama, kode: body.kode ?? null };
      db.fakultas.push(created);
      saveDummyDB(db);
      return created;
    },
    updateFakultas: async (id: number, body: { nama: string; kode?: string | null }): Promise<Fakultas> => {
      const db = getDummyDB();
      const idx = db.fakultas.findIndex((f) => f.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Fakultas tidak ditemukan.');
      db.fakultas[idx] = { ...db.fakultas[idx], nama: body.nama, kode: body.kode ?? null };
      saveDummyDB(db);
      return db.fakultas[idx];
    },
    deleteFakultas: async (id: number): Promise<void> => {
      const db = getDummyDB();
      db.fakultas = db.fakultas.filter((f) => f.id !== id);
      saveDummyDB(db);
    },

    listJurusan: async (idFakultas?: number) => {
      const db = getDummyDB();
      const filtered = idFakultas ? db.jurusan.filter((j) => j.id_fakultas === idFakultas) : db.jurusan;
      return paginate([...filtered]);
    },
    createJurusan: async (body: { id_fakultas: number; nama: string; kode_jurusan?: string | null }): Promise<Jurusan> => {
      const db = getDummyDB();
      const fak = db.fakultas.find((f) => f.id === body.id_fakultas);
      const created: Jurusan = {
        id: nextId(db.jurusan),
        id_fakultas: body.id_fakultas,
        nama: body.nama,
        kode_jurusan: body.kode_jurusan ?? null,
        nama_fakultas: fak?.nama,
      };
      db.jurusan.push(created);
      saveDummyDB(db);
      return created;
    },
    updateJurusan: async (id: number, body: { id_fakultas: number; nama: string; kode_jurusan?: string | null }): Promise<Jurusan> => {
      const db = getDummyDB();
      const idx = db.jurusan.findIndex((j) => j.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Jurusan tidak ditemukan.');
      const fak = db.fakultas.find((f) => f.id === body.id_fakultas);
      db.jurusan[idx] = {
        ...db.jurusan[idx],
        id_fakultas: body.id_fakultas,
        nama: body.nama,
        kode_jurusan: body.kode_jurusan ?? null,
        nama_fakultas: fak?.nama,
      };
      saveDummyDB(db);
      return db.jurusan[idx];
    },
    deleteJurusan: async (id: number): Promise<void> => {
      const db = getDummyDB();
      db.jurusan = db.jurusan.filter((j) => j.id !== id);
      saveDummyDB(db);
    },

    listProgramStudi: async (idJurusan?: number) => {
      const db = getDummyDB();
      const filtered = idJurusan ? db.programStudi.filter((p) => p.id_jurusan === idJurusan) : db.programStudi;
      return paginate([...filtered]);
    },
    createProgramStudi: async (body: { id_jurusan: number; nama: string; kode?: string | null }): Promise<ProgramStudi> => {
      const db = getDummyDB();
      const jur = db.jurusan.find((j) => j.id === body.id_jurusan);
      const created: ProgramStudi = {
        id: nextId(db.programStudi),
        id_jurusan: body.id_jurusan,
        nama: body.nama,
        kode: body.kode ?? null,
        nama_jurusan: jur?.nama,
      };
      db.programStudi.push(created);
      saveDummyDB(db);
      return created;
    },
    updateProgramStudi: async (id: number, body: { id_jurusan: number; nama: string; kode?: string | null }): Promise<ProgramStudi> => {
      const db = getDummyDB();
      const idx = db.programStudi.findIndex((p) => p.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Program studi tidak ditemukan.');
      const jur = db.jurusan.find((j) => j.id === body.id_jurusan);
      db.programStudi[idx] = {
        ...db.programStudi[idx],
        id_jurusan: body.id_jurusan,
        nama: body.nama,
        kode: body.kode ?? null,
        nama_jurusan: jur?.nama,
      };
      saveDummyDB(db);
      return db.programStudi[idx];
    },
    deleteProgramStudi: async (id: number): Promise<void> => {
      const db = getDummyDB();
      db.programStudi = db.programStudi.filter((p) => p.id !== id);
      saveDummyDB(db);
    },
  },
};
