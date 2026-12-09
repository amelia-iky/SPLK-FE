import type { SPDItem } from '../types/api';
import { apiDownload, apiFetch, apiFetchList } from './api';
import { getDummyDB } from './dummyStore';
import { assertRealId, mergeWithDummy } from './hybrid';

export const spdService = {
  list: async (params?: {
    id_dosen?: number;
    jenis_program?: string;
    jenis_surat?: string;
    page?: number;
    limit?: number;
  }) => {
    const res = await apiFetchList<SPDItem>('/spd', {
      method: 'GET',
      params: {
        id_dosen: params?.id_dosen,
        jenis_program: params?.jenis_program,
        jenis_surat: params?.jenis_surat,
        page: params?.page ?? 1,
        limit: params?.limit ?? 100,
      },
    });
    let dummyList = [...getDummyDB().spd];
    if (params?.id_dosen) {
      dummyList = dummyList.filter((s) => s.id_dosen === params.id_dosen);
    }
    if (params?.jenis_program) {
      dummyList = dummyList.filter((s) => s.jenis_program === params.jenis_program);
    }
    const merged = mergeWithDummy(res.data, dummyList);
    return {
      data: merged,
      meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
    };
  },

  getById: async (id: number): Promise<SPDItem> => {
    assertRealId(id);
    return apiFetch<SPDItem>(`/spd/${id}`, { method: 'GET' });
  },

  create: async (body: {
    id_dosen: number;
    id_peserta_program: number;
    tujuan: string;
    tanggal_berangkat: string;
    tanggal_kembali: string;
    jenis_surat?: string;
    nomor_surat?: string;
    tahun_semester?: string;
    uraian?: string;
    tanggal_surat?: string;
  }): Promise<SPDItem> => {
    assertRealId(body.id_dosen);
    assertRealId(body.id_peserta_program);
    return apiFetch<SPDItem>('/spd', { method: 'POST', body });
  },

  update: async (
    id: number,
    body: {
      id_dosen: number;
      id_peserta_program: number;
      tujuan: string;
      tanggal_berangkat: string;
      tanggal_kembali: string;
      jenis_surat?: string;
      nomor_surat?: string;
      tahun_semester?: string;
      uraian?: string;
      tanggal_surat?: string;
    },
  ): Promise<SPDItem> => {
    assertRealId(id);
    assertRealId(body.id_dosen);
    assertRealId(body.id_peserta_program);
    return apiFetch<SPDItem>(`/spd/${id}`, { method: 'PUT', body });
  },

  delete: async (id: number): Promise<void> => {
    assertRealId(id);
    await apiFetch<void>(`/spd/${id}`, { method: 'DELETE' });
  },

  uploadFile: async (id: number, file: File): Promise<SPDItem> => {
    assertRealId(id);
    const formData = new FormData();
    formData.append('file', file);
    return apiFetch<SPDItem>(`/spd/${id}/file`, {
      method: 'POST',
      body: formData,
    });
  },

  downloadFile: async (id: number, fallbackFilename = 'spd.pdf'): Promise<void> => {
    assertRealId(id);
    await apiDownload(`/spd/${id}/download`, fallbackFilename);
  },
};
