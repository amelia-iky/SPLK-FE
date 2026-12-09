import type { LogbookItem } from '../types/api';
import { apiFetch, apiFetchList } from './api';
import { getDummyDB } from './dummyStore';
import { assertRealId, mergeWithDummy } from './hybrid';

export const logbookService = {
  list: async (pendaftaranId: number, params?: { page?: number; limit?: number }) => {
    if (pendaftaranId < 0) {
      return { data: [], meta: { page: 1, limit: 50, total: 0, total_pages: 1 } };
    }
    let beData: LogbookItem[] = [];
    let meta: { page: number; limit: number; total: number; total_pages: number } | undefined;
    try {
      const res = await apiFetchList<LogbookItem>(`/pendaftaran/${pendaftaranId}/logbook`, {
        method: 'GET',
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 100,
        },
      });
      beData = res.data;
      meta = res.meta;
    } catch {
      beData = [];
    }
    const matchedDummy = getDummyDB().logbook.filter(
      (l) => l.id_peserta_program === pendaftaranId,
    );
    const dummyList = matchedDummy.length > 0 ? matchedDummy : [...getDummyDB().logbook];
    const merged = mergeWithDummy(beData, dummyList);
    return {
      data: merged,
      meta: meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
    };
  },

  getById: async (pendaftaranId: number, logbookId: number): Promise<LogbookItem> => {
    assertRealId(pendaftaranId);
    assertRealId(logbookId);
    return apiFetch<LogbookItem>(`/pendaftaran/${pendaftaranId}/logbook/${logbookId}`, {
      method: 'GET',
    });
  },

  create: async (
    pendaftaranId: number,
    body: {
      tanggal: string;
      topik_bimbingan: string;
      catatan?: string;
      pertemuan_berikutnya?: string;
    },
  ): Promise<LogbookItem> => {
    assertRealId(pendaftaranId);
    return apiFetch<LogbookItem>(`/pendaftaran/${pendaftaranId}/logbook`, {
      method: 'POST',
      body,
    });
  },

  update: async (
    pendaftaranId: number,
    logbookId: number,
    body: {
      tanggal?: string;
      topik_bimbingan: string;
      catatan?: string;
      pertemuan_berikutnya?: string;
    },
  ): Promise<LogbookItem> => {
    assertRealId(pendaftaranId);
    assertRealId(logbookId);
    return apiFetch<LogbookItem>(`/pendaftaran/${pendaftaranId}/logbook/${logbookId}`, {
      method: 'PUT',
      body,
    });
  },
};
