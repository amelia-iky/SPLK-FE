import type { Fakultas, Jurusan, ProgramStudi } from '../types/api';
import { apiFetch, apiFetchList } from './api';
import { getDummyDB } from './dummyStore';
import { assertRealId, mergeWithDummy } from './hybrid';

export const akademikService = {
  listFakultas: async () => {
    const res = await apiFetchList<Fakultas>('/fakultas', {
      method: 'GET',
      params: { limit: 100 },
    });
    const merged = mergeWithDummy(res.data, getDummyDB().fakultas);
    return {
      data: merged,
      meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
    };
  },

  getFakultas: async (id: number): Promise<Fakultas> => {
    assertRealId(id);
    return apiFetch<Fakultas>(`/fakultas/${id}`, { method: 'GET' });
  },

  listJurusan: async (idFakultas?: number) => {
    const res = await apiFetchList<Jurusan>('/jurusan', {
      method: 'GET',
      params: { id_fakultas: idFakultas, limit: 100 },
    });
    const dummyFiltered = idFakultas
      ? getDummyDB().jurusan.filter((j) => j.id_fakultas === idFakultas)
      : getDummyDB().jurusan;
    const merged = mergeWithDummy(res.data, dummyFiltered);
    return {
      data: merged,
      meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
    };
  },

  getJurusan: async (id: number): Promise<Jurusan> => {
    assertRealId(id);
    return apiFetch<Jurusan>(`/jurusan/${id}`, { method: 'GET' });
  },

  listProgramStudi: async (idJurusan?: number) => {
    const res = await apiFetchList<ProgramStudi>('/program-studi', {
      method: 'GET',
      params: { id_jurusan: idJurusan, limit: 100 },
    });
    const dummyFiltered = idJurusan
      ? getDummyDB().programStudi.filter((p) => p.id_jurusan === idJurusan)
      : getDummyDB().programStudi;
    const merged = mergeWithDummy(res.data, dummyFiltered);
    return {
      data: merged,
      meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
    };
  },

  getProgramStudi: async (id: number): Promise<ProgramStudi> => {
    assertRealId(id);
    return apiFetch<ProgramStudi>(`/program-studi/${id}`, { method: 'GET' });
  },

  admin: {
    listFakultas: async () => akademikService.listFakultas(),
    createFakultas: async (body: { nama: string; kode?: string | null }): Promise<Fakultas> => {
      return apiFetch<Fakultas>('/admin/fakultas', {
        method: 'POST',
        body: { nama: body.nama, kode: body.kode ?? undefined },
      });
    },
    updateFakultas: async (id: number, body: { nama: string; kode?: string | null }): Promise<Fakultas> => {
      assertRealId(id);
      return apiFetch<Fakultas>(`/admin/fakultas/${id}`, {
        method: 'PUT',
        body: { nama: body.nama, kode: body.kode ?? undefined },
      });
    },
    deleteFakultas: async (id: number): Promise<void> => {
      assertRealId(id);
      await apiFetch<void>(`/admin/fakultas/${id}`, { method: 'DELETE' });
    },

    listJurusan: async (idFakultas?: number) => akademikService.listJurusan(idFakultas),
    createJurusan: async (body: {
      id_fakultas: number;
      nama: string;
      kode_jurusan?: string | null;
    }): Promise<Jurusan> => {
      assertRealId(body.id_fakultas);
      return apiFetch<Jurusan>('/admin/jurusan', {
        method: 'POST',
        body: {
          id_fakultas: body.id_fakultas,
          nama: body.nama,
          kode_jurusan: body.kode_jurusan ?? undefined,
        },
      });
    },
    updateJurusan: async (
      id: number,
      body: { id_fakultas: number; nama: string; kode_jurusan?: string | null },
    ): Promise<Jurusan> => {
      assertRealId(id);
      assertRealId(body.id_fakultas);
      return apiFetch<Jurusan>(`/admin/jurusan/${id}`, {
        method: 'PUT',
        body: {
          id_fakultas: body.id_fakultas,
          nama: body.nama,
          kode_jurusan: body.kode_jurusan ?? undefined,
        },
      });
    },
    deleteJurusan: async (id: number): Promise<void> => {
      assertRealId(id);
      await apiFetch<void>(`/admin/jurusan/${id}`, { method: 'DELETE' });
    },

    listProgramStudi: async (idJurusan?: number) => akademikService.listProgramStudi(idJurusan),
    createProgramStudi: async (body: {
      id_jurusan: number;
      nama: string;
      kode?: string | null;
    }): Promise<ProgramStudi> => {
      assertRealId(body.id_jurusan);
      return apiFetch<ProgramStudi>('/admin/program-studi', {
        method: 'POST',
        body: {
          id_jurusan: body.id_jurusan,
          nama: body.nama,
          kode: body.kode ?? undefined,
        },
      });
    },
    updateProgramStudi: async (
      id: number,
      body: { id_jurusan: number; nama: string; kode?: string | null },
    ): Promise<ProgramStudi> => {
      assertRealId(id);
      assertRealId(body.id_jurusan);
      return apiFetch<ProgramStudi>(`/admin/program-studi/${id}`, {
        method: 'PUT',
        body: {
          id_jurusan: body.id_jurusan,
          nama: body.nama,
          kode: body.kode ?? undefined,
        },
      });
    },
    deleteProgramStudi: async (id: number): Promise<void> => {
      assertRealId(id);
      await apiFetch<void>(`/admin/program-studi/${id}`, { method: 'DELETE' });
    },
  },
};
