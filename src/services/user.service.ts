import type {
  DosenDetail,
  MahasiswaDetail,
  PegawaiDetail,
  PembimbingLapanganDetail,
  UserListItem,
} from '../types/api';
import { apiFetch, apiFetchList } from './api';
import { getDummyDB } from './dummyStore';
import { assertRealId, mergeWithDummy } from './hybrid';

export type AdminUserQuery = {
  page?: number;
  limit?: number;
  q?: string;
};

export const userService = {
  listPembimbingLapangan: async (params?: AdminUserQuery & { jenis?: string }) => {
    const res = await apiFetchList<PembimbingLapanganDetail>('/pembimbing-lapangan', {
      method: 'GET',
      params: {
        page: params?.page ?? 1,
        limit: params?.limit ?? 100,
        q: params?.q,
        jenis: params?.jenis,
      },
    });
    let dummyList = [...getDummyDB().pembimbingLapanganDetail];
    if (params?.jenis) {
      dummyList = dummyList.filter((p) => p.jenis === params.jenis);
    }
    if (params?.q) {
      const q = params.q.toLowerCase();
      dummyList = dummyList.filter(
        (p) =>
          p.nama.toLowerCase().includes(q) ||
          (p.nama_tempat || '').toLowerCase().includes(q),
      );
    }
    const merged = mergeWithDummy(res.data, dummyList);
    return {
      data: merged,
      meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
    };
  },

  admin: {
    listUsers: async (params?: AdminUserQuery & { role?: string }) => {
      const res = await apiFetchList<UserListItem>('/admin/users', {
        method: 'GET',
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 100,
          q: params?.q,
          role: params?.role,
        },
      });
      let dummyList = [...getDummyDB().users];
      if (params?.role) {
        dummyList = dummyList.filter((u) => u.roles.includes(params.role as never));
      }
      if (params?.q) {
        const q = params.q.toLowerCase();
        dummyList = dummyList.filter(
          (u) => u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
        );
      }
      const merged = mergeWithDummy(res.data, dummyList);
      return {
        data: merged,
        meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
      };
    },

    getUser: async (id: number): Promise<UserListItem> => {
      assertRealId(id);
      return apiFetch<UserListItem>(`/admin/users/${id}`, { method: 'GET' });
    },

    toggleStatus: async (id: number, isActive: boolean): Promise<UserListItem> => {
      assertRealId(id);
      return apiFetch<UserListItem>(`/admin/users/${id}/status`, {
        method: 'PATCH',
        body: { is_active: isActive },
      });
    },

    resetPassword: async (id: number, passwordBaru: string): Promise<{ message: string }> => {
      assertRealId(id);
      return apiFetch<{ message: string }>(`/admin/users/${id}/reset-password`, {
        method: 'POST',
        body: { password_baru: passwordBaru },
      });
    },

    deleteUser: async (id: number): Promise<void> => {
      assertRealId(id);
      await apiFetch<void>(`/admin/users/${id}`, { method: 'DELETE' });
    },

    listMahasiswa: async (params?: AdminUserQuery) => {
      const res = await apiFetchList<MahasiswaDetail>('/admin/mahasiswa', {
        method: 'GET',
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 100,
          q: params?.q,
        },
      });
      let dummyList = [...getDummyDB().mahasiswa];
      if (params?.q) {
        const q = params.q.toLowerCase();
        dummyList = dummyList.filter(
          (m) =>
            m.nama.toLowerCase().includes(q) ||
            m.nim.toLowerCase().includes(q) ||
            m.email.toLowerCase().includes(q),
        );
      }
      const merged = mergeWithDummy(res.data, dummyList);
      return {
        data: merged,
        meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
      };
    },

    getMahasiswa: async (id: number): Promise<MahasiswaDetail> => {
      assertRealId(id);
      return apiFetch<MahasiswaDetail>(`/admin/mahasiswa/${id}`, { method: 'GET' });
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
      assertRealId(body.id_prodi);
      return apiFetch<MahasiswaDetail>('/admin/mahasiswa', {
        method: 'POST',
        body,
      });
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
      assertRealId(id);
      assertRealId(body.id_prodi);
      return apiFetch<MahasiswaDetail>(`/admin/mahasiswa/${id}`, {
        method: 'PUT',
        body,
      });
    },

    listDosen: async (params?: AdminUserQuery) => {
      const res = await apiFetchList<DosenDetail>('/admin/dosen', {
        method: 'GET',
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 100,
          q: params?.q,
        },
      });
      let dummyList = [...getDummyDB().dosen];
      if (params?.q) {
        const q = params.q.toLowerCase();
        dummyList = dummyList.filter(
          (d) =>
            d.nama.toLowerCase().includes(q) ||
            d.nip.toLowerCase().includes(q) ||
            d.email.toLowerCase().includes(q),
        );
      }
      const merged = mergeWithDummy(res.data, dummyList);
      return {
        data: merged,
        meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
      };
    },

    getDosen: async (id: number): Promise<DosenDetail> => {
      assertRealId(id);
      return apiFetch<DosenDetail>(`/admin/dosen/${id}`, { method: 'GET' });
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
      assertRealId(body.id_prodi);
      return apiFetch<DosenDetail>('/admin/dosen', {
        method: 'POST',
        body,
      });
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
      assertRealId(id);
      assertRealId(body.id_prodi);
      return apiFetch<DosenDetail>(`/admin/dosen/${id}`, {
        method: 'PUT',
        body,
      });
    },

    listPegawai: async (params?: AdminUserQuery) => {
      const res = await apiFetchList<PegawaiDetail>('/admin/pegawai', {
        method: 'GET',
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 100,
          q: params?.q,
        },
      });
      let dummyList = [...getDummyDB().pegawai];
      if (params?.q) {
        const q = params.q.toLowerCase();
        dummyList = dummyList.filter(
          (p) =>
            p.nama.toLowerCase().includes(q) ||
            p.nip.toLowerCase().includes(q) ||
            p.jabatan.toLowerCase().includes(q),
        );
      }
      const merged = mergeWithDummy(res.data, dummyList);
      return {
        data: merged,
        meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
      };
    },

    getPegawai: async (id: number): Promise<PegawaiDetail> => {
      assertRealId(id);
      return apiFetch<PegawaiDetail>(`/admin/pegawai/${id}`, { method: 'GET' });
    },

    createPegawai: async (body: {
      username: string;
      email: string;
      password: string;
      nip: string;
      nama: string;
      jabatan: string;
      gelar_depan?: string;
      gelar_belakang?: string;
      account_type?: string;
      assigned_program?: string;
    }): Promise<PegawaiDetail> => {
      return apiFetch<PegawaiDetail>('/admin/pegawai', {
        method: 'POST',
        body,
      });
    },

    updatePegawai: async (
      id: number,
      body: {
        nip: string;
        nama: string;
        jabatan: string;
        gelar_depan?: string;
        gelar_belakang?: string;
      },
    ): Promise<PegawaiDetail> => {
      assertRealId(id);
      return apiFetch<PegawaiDetail>(`/admin/pegawai/${id}`, {
        method: 'PUT',
        body,
      });
    },

    listPembimbingLapangan: async (params?: AdminUserQuery & { jenis?: string }) => {
      const res = await apiFetchList<PembimbingLapanganDetail>('/admin/pembimbing-lapangan', {
        method: 'GET',
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 100,
          q: params?.q,
          jenis: params?.jenis,
        },
      });
      let dummyList = [...getDummyDB().pembimbingLapanganDetail];
      if (params?.jenis) {
        dummyList = dummyList.filter((p) => p.jenis === params.jenis);
      }
      if (params?.q) {
        const q = params.q.toLowerCase();
        dummyList = dummyList.filter(
          (p) =>
            p.nama.toLowerCase().includes(q) ||
            (p.nama_tempat || '').toLowerCase().includes(q),
        );
      }
      const merged = mergeWithDummy(res.data, dummyList);
      return {
        data: merged,
        meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
      };
    },

    getPembimbingLapangan: async (id: number): Promise<PembimbingLapanganDetail> => {
      assertRealId(id);
      return apiFetch<PembimbingLapanganDetail>(`/admin/pembimbing-lapangan/${id}`, {
        method: 'GET',
      });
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
      assertRealId(body.id_tempat_program);
      return apiFetch<PembimbingLapanganDetail>('/admin/pembimbing-lapangan', {
        method: 'POST',
        body,
      });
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
      assertRealId(id);
      assertRealId(body.id_tempat_program);
      return apiFetch<PembimbingLapanganDetail>(`/admin/pembimbing-lapangan/${id}`, {
        method: 'PUT',
        body,
      });
    },
  },
};
