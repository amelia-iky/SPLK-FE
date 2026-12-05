import { ApiError } from './api';
import { getDummyDB, nextId, paginate, saveDummyDB, type DummyKelompokKKN } from './dummyStore';

export const kknService = {
  getKelompok: async (id: number): Promise<DummyKelompokKKN> => {
    const item = getDummyDB().kknKelompok.find((k) => k.id === id);
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'Kelompok KKN tidak ditemukan.');
    return item;
  },

  admin: {
    listKelompok: async (params?: { id_periode?: number; page?: number; limit?: number }) => {
      let list = [...getDummyDB().kknKelompok];
      if (params?.id_periode) {
        list = list.filter((k) => k.id_periode === params.id_periode);
      }
      return paginate(list, params?.page, params?.limit);
    },

    getKelompok: async (id: number): Promise<DummyKelompokKKN> => {
      const item = getDummyDB().kknKelompok.find((k) => k.id === id);
      if (!item) throw new ApiError(404, 'NOT_FOUND', 'Kelompok KKN tidak ditemukan.');
      return item;
    },

    createKelompok: async (body: Record<string, unknown>): Promise<DummyKelompokKKN> => {
      const db = getDummyDB();
      const created: DummyKelompokKKN = {
        id: nextId(db.kknKelompok),
        id_periode: Number(body.id_periode || 2),
        nama_kelompok: String(body.nama_kelompok || 'Kelompok KKN Baru'),
        desa: String(body.desa || 'Desa Baru'),
        kecamatan: String(body.kecamatan || '-'),
        kabupaten: String(body.kabupaten || '-'),
        id_dosen: null,
        nama_dosen: null,
        id_pembimbing_lapangan: null,
        nama_pembimbing_lapangan: null,
        anggota: [],
      };
      db.kknKelompok.push(created);
      saveDummyDB(db);
      return created;
    },

    addAnggota: async (
      kelompokId: number,
      body: { id_peserta_program: number; is_ketua?: boolean },
    ): Promise<DummyKelompokKKN> => {
      const db = getDummyDB();
      const idx = db.kknKelompok.findIndex((k) => k.id === kelompokId);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Kelompok KKN tidak ditemukan.');
      const reg = db.pendaftaran.find((p) => p.id === body.id_peserta_program);
      if (reg && !db.kknKelompok[idx].anggota.some((a) => a.id_peserta_program === reg.id)) {
        db.kknKelompok[idx].anggota.push({
          id_peserta_program: reg.id,
          nim: reg.mahasiswa.nim,
          nama: reg.mahasiswa.nama,
          prodi: reg.mahasiswa.prodi,
          is_ketua: Boolean(body.is_ketua),
        });
      }
      saveDummyDB(db);
      return db.kknKelompok[idx];
    },

    removeAnggota: async (kelompokId: number, pesertaId: number): Promise<void> => {
      const db = getDummyDB();
      const idx = db.kknKelompok.findIndex((k) => k.id === kelompokId);
      if (idx === -1) return;
      db.kknKelompok[idx].anggota = db.kknKelompok[idx].anggota.filter(
        (a) => a.id_peserta_program !== pesertaId,
      );
      saveDummyDB(db);
    },

    setDosenPembimbing: async (kelompokId: number, idDosen: number): Promise<DummyKelompokKKN> => {
      const db = getDummyDB();
      const idx = db.kknKelompok.findIndex((k) => k.id === kelompokId);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Kelompok KKN tidak ditemukan.');
      const dosen = db.dosen.find((d) => d.id === idDosen);
      db.kknKelompok[idx].id_dosen = idDosen;
      db.kknKelompok[idx].nama_dosen = dosen?.nama ?? null;
      saveDummyDB(db);
      return db.kknKelompok[idx];
    },

    setPembimbingLapangan: async (
      kelompokId: number,
      idPembimbing: number,
    ): Promise<DummyKelompokKKN> => {
      const db = getDummyDB();
      const idx = db.kknKelompok.findIndex((k) => k.id === kelompokId);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Kelompok KKN tidak ditemukan.');
      const pl = db.pembimbingLapangan.find((p) => p.id === idPembimbing);
      db.kknKelompok[idx].id_pembimbing_lapangan = idPembimbing;
      db.kknKelompok[idx].nama_pembimbing_lapangan = pl?.nama ?? null;
      saveDummyDB(db);
      return db.kknKelompok[idx];
    },
  },
};
