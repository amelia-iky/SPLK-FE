import type {
  CreatePeriodeRequest,
  JenisProgram,
  Periode,
  StatusPeriode,
  UpdatePeriodeRequest,
} from '../types/api';
import { apiFetch, apiFetchList } from './api';
import { getDummyDB } from './dummyStore';
import { assertRealId, mergeWithDummy } from './hybrid';

export interface PeriodeFilterParams {
  jenis_program?: JenisProgram;
  status?: StatusPeriode;
  page?: number;
  limit?: number;
}

export const periodeService = {
  list: async (params?: PeriodeFilterParams) => {
    const res = await apiFetchList<Periode>('/periode', {
      method: 'GET',
      params: {
        jenis_program: params?.jenis_program,
        status: params?.status,
        page: params?.page ?? 1,
        limit: params?.limit ?? 100,
      },
    });
    let dummyList = [...getDummyDB().periode];
    if (params?.jenis_program) {
      dummyList = dummyList.filter((p) => p.jenis_program === params.jenis_program);
    }
    if (params?.status) {
      dummyList = dummyList.filter((p) => p.status === params.status);
    }
    const merged = mergeWithDummy(res.data, dummyList);
    return {
      data: merged,
      meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
    };
  },

  getById: async (id: number): Promise<Periode> => {
    assertRealId(id);
    return apiFetch<Periode>(`/periode/${id}`, { method: 'GET' });
  },

  admin: {
    list: async (params?: PeriodeFilterParams) => periodeService.list(params),
    getById: async (id: number): Promise<Periode> => periodeService.getById(id),
    create: async (body: CreatePeriodeRequest): Promise<Periode> => {
      return apiFetch<Periode>('/admin/periode', {
        method: 'POST',
        body,
      });
    },
    update: async (id: number, body: UpdatePeriodeRequest): Promise<Periode> => {
      assertRealId(id);
      return apiFetch<Periode>(`/admin/periode/${id}`, {
        method: 'PUT',
        body,
      });
    },
    aktifkan: async (id: number): Promise<Periode> => {
      assertRealId(id);
      return apiFetch<Periode>(`/admin/periode/${id}/aktifkan`, { method: 'POST' });
    },
    selesaikan: async (id: number): Promise<Periode> => {
      assertRealId(id);
      return apiFetch<Periode>(`/admin/periode/${id}/selesaikan`, { method: 'POST' });
    },
  },
};
