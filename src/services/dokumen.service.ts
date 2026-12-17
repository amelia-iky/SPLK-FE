import type { DokumenItem } from '../types/api';
import { apiDownload, apiFetch, apiFetchList } from './api';
import { getDummyDB } from './dummyStore';
import { assertRealId, mergeWithDummy } from './hybrid';

export const dokumenService = {
  uploadForPendaftaran: async (
    pendaftaranId: number,
    jenisDokumen: string,
    file: File,
  ): Promise<DokumenItem> => {
    assertRealId(pendaftaranId);
    const formData = new FormData();
    formData.append('jenis_dokumen', jenisDokumen);
    formData.append('file', file);
    return apiFetch<DokumenItem>(`/pendaftaran/${pendaftaranId}/dokumen`, {
      method: 'POST',
      body: formData,
    });
  },

  listForPendaftaran: async (pendaftaranId: number) => {
    if (pendaftaranId < 0) {
      return {
        data: [],
        meta: { page: 1, limit: 50, total: 0, total_pages: 1 },
      };
    }
    const res = await apiFetchList<DokumenItem>(
      `/pendaftaran/${pendaftaranId}/dokumen`,
      {
        method: 'GET',
      },
    );
    const matchedDummy = getDummyDB().dokumen.filter(
      (d) => d.id_peserta_program === pendaftaranId,
    );
    const dummyList =
      matchedDummy.length > 0 ? matchedDummy : [...getDummyDB().dokumen];
    const merged = mergeWithDummy(res.data, dummyList);
    return {
      data: merged,
      meta: res.meta ?? {
        page: 1,
        limit: merged.length,
        total: merged.length,
        total_pages: 1,
      },
    };
  },

  uploadForKKNKelompok: async (
    kelompokId: number,
    jenisDokumen: string,
    file: File,
  ): Promise<DokumenItem> => {
    assertRealId(kelompokId);
    const formData = new FormData();
    formData.append('jenis_dokumen', jenisDokumen);
    formData.append('file', file);
    return apiFetch<DokumenItem>(`/kkn/kelompok/${kelompokId}/dokumen`, {
      method: 'POST',
      body: formData,
    });
  },

  listForKKNKelompok: async (kelompokId: number) => {
    if (kelompokId < 0) {
      return {
        data: [],
        meta: { page: 1, limit: 50, total: 0, total_pages: 1 },
      };
    }
    const res = await apiFetchList<DokumenItem>(
      `/kkn/kelompok/${kelompokId}/dokumen`,
      {
        method: 'GET',
      },
    );
    const dummyList = getDummyDB().dokumen.filter(
      (d) => d.id_kelompok_kkn === kelompokId,
    );
    const merged = mergeWithDummy(res.data, dummyList);
    return {
      data: merged,
      meta: res.meta ?? {
        page: 1,
        limit: merged.length,
        total: merged.length,
        total_pages: 1,
      },
    };
  },

  download: async (
    dokumenId: number,
    fallbackFilename = 'dokumen.pdf',
  ): Promise<void> => {
    assertRealId(dokumenId);
    await apiDownload(`/dokumen/${dokumenId}/download`, fallbackFilename);
  },

  updateKomentar: async (
    dokumenId: number,
    komentar: string,
  ): Promise<DokumenItem> => {
    void dokumenId;
    void komentar;
    throw new Error('Endpoint komentar dokumen belum tersedia di Backend.');
  },

  delete: async (dokumenId: number): Promise<void> => {
    assertRealId(dokumenId);
    await apiFetch<void>(`/dokumen/${dokumenId}`, { method: 'DELETE' });
  },
};
