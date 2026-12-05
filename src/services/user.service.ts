import { ApiError } from './api';
import { getDummyDB, nextId, paginate, saveDummyDB } from './dummyStore';
import type {
  DosenDetail,
  MahasiswaDetail,
  PegawaiDetail,
  PembimbingLapanganDetail,
} from '../types/api';

export type AdminUserQuery = {
  page?: number;
  limit?: number;
  q?: string;
};

export const userService = {
  admin: {
    listUsers: async (params?: AdminUserQuery & { role?: string }) => {
      let list = [...getDummyDB().users];
      if (params?.role) {
        list = list.filter((u) => u.roles.includes(params.role as never));
      }
      if (params?.q) {
        const q = params.q.toLowerCase();
        list = list.filter(
          (u) => u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
        );
      }
      return paginate(list, params?.page, params?.limit);
    },

    getUser: async (id: number) => {
      const item = getDummyDB().users.find((u) => u.id === id);
      if (!item) throw new ApiError(404, 'NOT_FOUND', 'User tidak ditemukan.');
      return item;
    },

    toggleStatus: async (id: number, isActive: boolean) => {
      const db = getDummyDB();
      const idx = db.users.findIndex((u) => u.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'User tidak ditemukan.');
      db.users[idx] = { ...db.users[idx], is_active: isActive };
      saveDummyDB(db);
      return db.users[idx];
    },

    resetPassword: async (id: number, _passwordBaru: string) => {
      const item = getDummyDB().users.find((u) => u.id === id);
      if (!item) throw new ApiError(404, 'NOT_FOUND', 'User tidak ditemukan.');
      return { message: 'Password berhasil direset (simulasi lokal).' };
    },

    listMahasiswa: async (params?: AdminUserQuery) => {
      let list = [...getDummyDB().mahasiswa];
      if (params?.q) {
        const q = params.q.toLowerCase();
        list = list.filter(
          (m) =>
            m.nama.toLowerCase().includes(q) ||
            m.nim.toLowerCase().includes(q) ||
            m.email.toLowerCase().includes(q),
        );
      }
      return paginate(list, params?.page, params?.limit);
    },

    getMahasiswa: async (id: number): Promise<MahasiswaDetail> => {
      const item = getDummyDB().mahasiswa.find((m) => m.id === id);
      if (!item) throw new ApiError(404, 'NOT_FOUND', 'Mahasiswa tidak ditemukan.');
      return item;
    },

    createMahasiswa: async (body: {
      username: string;
      email: string;
      password: string;
      nim: string;
      nama: string;
      id_prodi: number;
      angkatan: number;
      semester_sekarang?: number;
      no_hp?: string;
    }): Promise<MahasiswaDetail> => {
      const db = getDummyDB();
      const userId = nextId(db.users);
      db.users.push({
        id: userId,
        username: body.username,
        email: body.email,
        is_active: true,
        roles: ['mahasiswa'],
        created_at: new Date().toISOString(),
      });
      const prodi = db.programStudi.find((p) => p.id === body.id_prodi);
      const created: MahasiswaDetail = {
        id: nextId(db.mahasiswa),
        id_user: userId,
        username: body.username,
        email: body.email,
        is_active: true,
        nim: body.nim,
        nama: body.nama,
        id_prodi: body.id_prodi,
        nama_prodi: prodi?.nama,
        angkatan: body.angkatan,
        semester_sekarang: body.semester_sekarang ?? 6,
        no_hp: body.no_hp ?? null,
      };
      db.mahasiswa.unshift(created);
      saveDummyDB(db);
      return created;
    },

    updateMahasiswa: async (
      id: number,
      body: {
        nim: string;
        nama: string;
        id_prodi: number;
        angkatan: number;
        semester_sekarang?: number;
        no_hp?: string;
      },
    ): Promise<MahasiswaDetail> => {
      const db = getDummyDB();
      const idx = db.mahasiswa.findIndex((m) => m.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Mahasiswa tidak ditemukan.');
      const prodi = db.programStudi.find((p) => p.id === body.id_prodi);
      db.mahasiswa[idx] = {
        ...db.mahasiswa[idx],
        ...body,
        nama_prodi: prodi?.nama ?? db.mahasiswa[idx].nama_prodi,
      };
      saveDummyDB(db);
      return db.mahasiswa[idx];
    },

    listDosen: async (params?: AdminUserQuery) => {
      let list = [...getDummyDB().dosen];
      if (params?.q) {
        const q = params.q.toLowerCase();
        list = list.filter(
          (d) =>
            d.nama.toLowerCase().includes(q) ||
            d.nip.toLowerCase().includes(q) ||
            d.email.toLowerCase().includes(q),
        );
      }
      return paginate(list, params?.page, params?.limit);
    },

    getDosen: async (id: number): Promise<DosenDetail> => {
      const item = getDummyDB().dosen.find((d) => d.id === id);
      if (!item) throw new ApiError(404, 'NOT_FOUND', 'Dosen tidak ditemukan.');
      return item;
    },

    createDosen: async (body: {
      username: string;
      email: string;
      password: string;
      nip: string;
      nama: string;
      id_prodi: number;
      gelar_depan?: string;
      gelar_belakang?: string;
    }): Promise<DosenDetail> => {
      const db = getDummyDB();
      const userId = nextId(db.users);
      db.users.push({
        id: userId,
        username: body.username,
        email: body.email,
        is_active: true,
        roles: ['dosen'],
        created_at: new Date().toISOString(),
      });
      const prodi = db.programStudi.find((p) => p.id === body.id_prodi);
      const created: DosenDetail = {
        id: nextId(db.dosen),
        id_user: userId,
        username: body.username,
        email: body.email,
        is_active: true,
        nip: body.nip,
        nama: body.nama,
        id_prodi: body.id_prodi,
        nama_prodi: prodi?.nama,
        gelar_depan: body.gelar_depan ?? null,
        gelar_belakang: body.gelar_belakang ?? null,
      };
      db.dosen.unshift(created);
      saveDummyDB(db);
      return created;
    },

    updateDosen: async (
      id: number,
      body: {
        nip: string;
        nama: string;
        id_prodi: number;
        gelar_depan?: string;
        gelar_belakang?: string;
      },
    ): Promise<DosenDetail> => {
      const db = getDummyDB();
      const idx = db.dosen.findIndex((d) => d.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Dosen tidak ditemukan.');
      const prodi = db.programStudi.find((p) => p.id === body.id_prodi);
      db.dosen[idx] = {
        ...db.dosen[idx],
        ...body,
        nama_prodi: prodi?.nama ?? db.dosen[idx].nama_prodi,
      };
      saveDummyDB(db);
      return db.dosen[idx];
    },

    listPegawai: async (params?: AdminUserQuery) => {
      let list = [...getDummyDB().pegawai];
      if (params?.q) {
        const q = params.q.toLowerCase();
        list = list.filter(
          (p) =>
            p.nama.toLowerCase().includes(q) ||
            p.nip.toLowerCase().includes(q) ||
            p.jabatan.toLowerCase().includes(q),
        );
      }
      return paginate(list, params?.page, params?.limit);
    },

    getPegawai: async (id: number): Promise<PegawaiDetail> => {
      const item = getDummyDB().pegawai.find((p) => p.id === id);
      if (!item) throw new ApiError(404, 'NOT_FOUND', 'Pegawai tidak ditemukan.');
      return item;
    },

    createPegawai: async (body: {
      username: string;
      email: string;
      password: string;
      nip: string;
      nama: string;
      gelar_depan?: string;
      gelar_belakang?: string;
      jabatan: string;
    }): Promise<PegawaiDetail> => {
      const db = getDummyDB();
      const userId = nextId(db.users);
      db.users.push({
        id: userId,
        username: body.username,
        email: body.email,
        is_active: true,
        roles: ['pegawai'],
        created_at: new Date().toISOString(),
      });
      const created: PegawaiDetail = {
        id: nextId(db.pegawai),
        id_user: userId,
        username: body.username,
        email: body.email,
        is_active: true,
        nip: body.nip,
        nama: body.nama,
        gelar_depan: body.gelar_depan ?? null,
        gelar_belakang: body.gelar_belakang ?? null,
        jabatan: body.jabatan,
      };
      db.pegawai.unshift(created);
      saveDummyDB(db);
      return created;
    },

    updatePegawai: async (
      id: number,
      body: {
        nip: string;
        nama: string;
        gelar_depan?: string;
        gelar_belakang?: string;
        jabatan: string;
      },
    ): Promise<PegawaiDetail> => {
      const db = getDummyDB();
      const idx = db.pegawai.findIndex((p) => p.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Pegawai tidak ditemukan.');
      db.pegawai[idx] = { ...db.pegawai[idx], ...body };
      saveDummyDB(db);
      return db.pegawai[idx];
    },

    listPembimbingLapangan: async (params?: AdminUserQuery) => {
      let list = [...getDummyDB().pembimbingLapanganDetail];
      if (params?.q) {
        const q = params.q.toLowerCase();
        list = list.filter(
          (p) =>
            p.nama.toLowerCase().includes(q) ||
            (p.nama_tempat || '').toLowerCase().includes(q),
        );
      }
      return paginate(list, params?.page, params?.limit);
    },

    getPembimbingLapangan: async (id: number): Promise<PembimbingLapanganDetail> => {
      const item = getDummyDB().pembimbingLapanganDetail.find((p) => p.id === id);
      if (!item) throw new ApiError(404, 'NOT_FOUND', 'Pembimbing lapangan tidak ditemukan.');
      return item;
    },

    createPembimbingLapangan: async (body: {
      username: string;
      email: string;
      password: string;
      jenis: 'mentor' | 'guru_pamong' | 'kepala_desa';
      id_tempat_program: number;
      nama: string;
      jabatan?: string;
      kontak?: string;
    }): Promise<PembimbingLapanganDetail> => {
      const db = getDummyDB();
      const userId = nextId(db.users);
      db.users.push({
        id: userId,
        username: body.username,
        email: body.email,
        is_active: true,
        roles: ['pembimbing_lapangan'],
        created_at: new Date().toISOString(),
      });
      const tempat = db.tempatProgram.find((t) => t.id === body.id_tempat_program);
      const created: PembimbingLapanganDetail = {
        id: nextId(db.pembimbingLapanganDetail),
        id_user: userId,
        username: body.username,
        email: body.email,
        is_active: true,
        jenis: body.jenis,
        id_tempat_program: body.id_tempat_program,
        nama_tempat: tempat?.nama,
        nama: body.nama,
        jabatan: body.jabatan ?? null,
        kontak: body.kontak ?? null,
      };
      db.pembimbingLapanganDetail.unshift(created);
      db.pembimbingLapangan.push({
        id: created.id,
        id_tempat_program: body.id_tempat_program,
        nama: body.nama,
        jabatan: body.jabatan ?? null,
        kontak: body.kontak ?? null,
        jenis: body.jenis,
      });
      saveDummyDB(db);
      return created;
    },

    updatePembimbingLapangan: async (
      id: number,
      body: {
        jenis: 'mentor' | 'guru_pamong' | 'kepala_desa';
        id_tempat_program: number;
        nama: string;
        jabatan?: string;
        kontak?: string;
      },
    ): Promise<PembimbingLapanganDetail> => {
      const db = getDummyDB();
      const idx = db.pembimbingLapanganDetail.findIndex((p) => p.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Pembimbing lapangan tidak ditemukan.');
      const tempat = db.tempatProgram.find((t) => t.id === body.id_tempat_program);
      db.pembimbingLapanganDetail[idx] = {
        ...db.pembimbingLapanganDetail[idx],
        ...body,
        nama_tempat: tempat?.nama ?? db.pembimbingLapanganDetail[idx].nama_tempat,
      };
      saveDummyDB(db);
      return db.pembimbingLapanganDetail[idx];
    },
  },
};
