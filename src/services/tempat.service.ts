import type {
  CreateTempatRequest,
  JenisProgram,
  PembimbingLapangan,
  TempatProgram,
} from '../types/api';
import { apiFetch, apiFetchList } from './api';
import { getDummyDB } from './dummyStore';
import { assertRealId, mergeWithDummy } from './hybrid';

export const tempatService = {
  list: async (params?: {
    jenis_program?: JenisProgram;
    is_aktif?: boolean;
    page?: number;
    limit?: number;
  }) => {
    const res = await apiFetchList<TempatProgram>('/tempat-program', {
      method: 'GET',
      params: {
        jenis_program: params?.jenis_program,
        is_aktif: params?.is_aktif,
        page: params?.page ?? 1,
        limit: params?.limit ?? 100,
      },
    });
    let dummyList = [...getDummyDB().tempatProgram];
    if (params?.jenis_program) {
      dummyList = dummyList.filter((t) => t.jenis_program === params.jenis_program);
    }
    if (params?.is_aktif !== undefined) {
      dummyList = dummyList.filter((t) => t.is_aktif === params.is_aktif);
    }
    const merged = mergeWithDummy(res.data, dummyList);
    return {
      data: merged,
      meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
    };
  },

  getById: async (id: number): Promise<TempatProgram> => {
    assertRealId(id);
    return apiFetch<TempatProgram>(`/tempat-program/${id}`, { method: 'GET' });
  },

  create: async (body: CreateTempatRequest): Promise<TempatProgram> => {
    return apiFetch<TempatProgram>('/tempat-program', {
      method: 'POST',
      body,
    });
  },

  listPembimbingLapangan: async (tempatId: number) => {
    assertRealId(tempatId);
    const res = await apiFetchList<PembimbingLapangan>(
      `/tempat-program/${tempatId}/pembimbing-lapangan`,
      { method: 'GET' },
    );
    return res;
  },

  listAllMentorsMagang: async () => {
    const res = await apiFetchList<TempatProgram>('/tempat-program', {
      method: 'GET',
      params: { jenis_program: 'magang', limit: 100 },
    });
    const allMentors: (PembimbingLapangan & { nama_tempat?: string })[] = [];
    await Promise.all(
      res.data.map(async (tempat) => {
        try {
          const mentors = await apiFetchList<PembimbingLapangan>(
            `/tempat-program/${tempat.id}/pembimbing-lapangan`,
            { method: 'GET' },
          );
          mentors.data.forEach((m) => {
            allMentors.push({ ...m, nama_tempat: tempat.nama });
          });
        } catch {
          // Abaikan jika tempat tidak memiliki mentor
        }
      }),
    );
    return {
      data: allMentors,
      meta: { page: 1, limit: allMentors.length, total: allMentors.length, total_pages: 1 },
    };
  },

  createPembimbingLapangan: async (
    tempatId: number,
    body: { nama: string; jabatan?: string; kontak?: string },
  ): Promise<PembimbingLapangan> => {
    assertRealId(tempatId);
    return apiFetch<PembimbingLapangan>(`/tempat-program/${tempatId}/pembimbing-lapangan`, {
      method: 'POST',
      body,
    });
  },

  admin: {
    list: async (params?: {
      jenis_program?: JenisProgram;
      is_aktif?: boolean;
      page?: number;
      limit?: number;
    }) => tempatService.list(params),

    getById: async (id: number): Promise<TempatProgram> => tempatService.getById(id),

    create: async (body: CreateTempatRequest): Promise<TempatProgram> =>
      apiFetch<TempatProgram>('/admin/tempat-program', {
        method: 'POST',
        body,
      }),

    update: async (
      id: number,
      body: Partial<CreateTempatRequest> & { is_aktif?: boolean },
    ): Promise<TempatProgram> => {
      assertRealId(id);
      return apiFetch<TempatProgram>(`/admin/tempat-program/${id}`, {
        method: 'PUT',
        body,
      });
    },

    delete: async (id: number): Promise<void> => {
      assertRealId(id);
      await apiFetch<void>(`/admin/tempat-program/${id}`, { method: 'DELETE' });
    },
  },
};
