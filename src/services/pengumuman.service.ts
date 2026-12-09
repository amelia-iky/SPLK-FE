import type { PengumumanItem } from '../types/api';
import { apiDownload, apiFetch, apiFetchList } from './api';
import { getDummyDB } from './dummyStore';
import { assertRealId, mergeWithDummy } from './hybrid';

export const pengumumanService = {
  list: async (params?: { search?: string; page?: number; limit?: number }) => {
    const res = await apiFetchList<PengumumanItem>('/pengumuman', {
      method: 'GET',
      params: {
        search: params?.search,
        page: params?.page ?? 1,
        limit: params?.limit ?? 100,
      },
    });
    let dummyList = [...getDummyDB().pengumuman];
    if (params?.search) {
      const q = params.search.toLowerCase();
      dummyList = dummyList.filter(
        (p) => p.judul.toLowerCase().includes(q) || p.isi.toLowerCase().includes(q),
      );
    }
    const merged = mergeWithDummy(res.data, dummyList);
    return {
      data: merged,
      meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
    };
  },

  getById: async (id: number): Promise<PengumumanItem> => {
    assertRealId(id);
    return apiFetch<PengumumanItem>(`/pengumuman/${id}`, { method: 'GET' });
  },

  downloadLampiran: async (id: number, fallbackFilename = 'lampiran'): Promise<void> => {
    assertRealId(id);
    await apiDownload(`/pengumuman/${id}/lampiran`, fallbackFilename);
  },

  admin: {
    list: async (params?: { target_role?: string; search?: string; page?: number; limit?: number }) => {
      const res = await apiFetchList<PengumumanItem>('/admin/pengumuman', {
        method: 'GET',
        params: {
          target_role: params?.target_role,
          search: params?.search,
          page: params?.page ?? 1,
          limit: params?.limit ?? 100,
        },
      });
      const merged = mergeWithDummy(res.data, [...getDummyDB().pengumuman]);
      return {
        data: merged,
        meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
      };
    },

    getById: async (id: number): Promise<PengumumanItem> => {
      assertRealId(id);
      return apiFetch<PengumumanItem>(`/admin/pengumuman/${id}`, { method: 'GET' });
    },

    create: async (body: {
      judul: string;
      isi: string;
      status?: string;
      target_role?: string | null;
    }): Promise<PengumumanItem> => {
      return apiFetch<PengumumanItem>('/admin/pengumuman', {
        method: 'POST',
        body,
      });
    },

    update: async (
      id: number,
      body: {
        judul: string;
        isi: string;
        status?: string;
        target_role?: string | null;
      },
    ): Promise<PengumumanItem> => {
      assertRealId(id);
      return apiFetch<PengumumanItem>(`/admin/pengumuman/${id}`, {
        method: 'PUT',
        body,
      });
    },

    delete: async (id: number): Promise<void> => {
      assertRealId(id);
      await apiFetch<void>(`/admin/pengumuman/${id}`, { method: 'DELETE' });
    },
  },
};
