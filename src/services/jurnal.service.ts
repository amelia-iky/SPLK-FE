import type { JurnalItem, StatusJurnal } from '../types/api';
import { apiFetch, apiFetchList } from './api';
import { getDummyDB } from './dummyStore';
import { assertRealId, mergeWithDummy } from './hybrid';

export const jurnalService = {
  list: async (
    pendaftaranId: number,
    params?: {
      tanggal_mulai?: string;
      tanggal_selesai?: string;
      status?: StatusJurnal;
      page?: number;
      limit?: number;
    },
  ) => {
    if (pendaftaranId < 0) {
      return { data: [], meta: { page: 1, limit: 50, total: 0, total_pages: 1 } };
    }
    const res = await apiFetchList<JurnalItem>(`/pendaftaran/${pendaftaranId}/jurnal`, {
      method: 'GET',
      params: {
        tanggal_mulai: params?.tanggal_mulai,
        tanggal_selesai: params?.tanggal_selesai,
        status: params?.status,
        page: params?.page ?? 1,
        limit: params?.limit ?? 100,
      },
    });
    const matchedDummy = getDummyDB().jurnal.filter(
      (j) => j.id_peserta_program === pendaftaranId,
    );
    let dummyList = matchedDummy.length > 0 ? matchedDummy : [...getDummyDB().jurnal];
    if (params?.status) {
      dummyList = dummyList.filter((j) => j.status === params.status);
    }
    const merged = mergeWithDummy(res.data, dummyList);
    return {
      data: merged,
      meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
    };
  },

  getById: async (pendaftaranId: number, jurnalId: number): Promise<JurnalItem> => {
    assertRealId(pendaftaranId);
    assertRealId(jurnalId);
    return apiFetch<JurnalItem>(`/pendaftaran/${pendaftaranId}/jurnal/${jurnalId}`, {
      method: 'GET',
    });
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
    assertRealId(pendaftaranId);
    return apiFetch<JurnalItem>(`/pendaftaran/${pendaftaranId}/jurnal`, {
      method: 'POST',
      body,
    });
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
    assertRealId(pendaftaranId);
    assertRealId(jurnalId);
    return apiFetch<JurnalItem>(`/pendaftaran/${pendaftaranId}/jurnal/${jurnalId}`, {
      method: 'PUT',
      body,
    });
  },
};
