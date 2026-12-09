import type {
  JenisProgram,
  PendaftaranDetail,
  PendaftaranListItem,
  StatusPeserta,
} from '../types/api';
import { apiFetch, apiFetchList } from './api';
import { assertRealId, sortNewestFirst } from './hybrid';

export interface PendaftaranFilterParams {
  id_periode?: number;
  jenis_program?: JenisProgram;
  status?: StatusPeserta;
  q?: string;
  page?: number;
  limit?: number;
}

export const pendaftaranService = {
  create: async (idPeriode: number): Promise<PendaftaranDetail> => {
    assertRealId(idPeriode);
    return apiFetch<PendaftaranDetail>('/pendaftaran', {
      method: 'POST',
      body: { id_periode: idPeriode },
    });
  },

  list: async (params?: PendaftaranFilterParams) => {
    const res = await apiFetchList<PendaftaranListItem>('/pendaftaran', {
      method: 'GET',
      params: {
        id_periode: params?.id_periode,
        jenis_program: params?.jenis_program,
        status: params?.status,
        q: params?.q,
        page: params?.page ?? 1,
        limit: params?.limit ?? 100,
      },
    });
    const sorted = sortNewestFirst(res.data);
    return {
      data: sorted,
      meta: res.meta ?? { page: 1, limit: sorted.length, total: sorted.length, total_pages: 1 },
    };
  },

  getById: async (id: number): Promise<PendaftaranDetail> => {
    assertRealId(id);
    return apiFetch<PendaftaranDetail>(`/pendaftaran/${id}`, { method: 'GET' });
  },

  ajukanUlang: async (id: number): Promise<PendaftaranDetail> => {
    assertRealId(id);
    return apiFetch<PendaftaranDetail>(`/pendaftaran/${id}/ajukan-ulang`, {
      method: 'POST',
    });
  },

  setPenempatanMagang: async (
    id: number,
    payload: { id_tempat_program: number; id_pembimbing_lapangan: number },
  ): Promise<PendaftaranDetail> => {
    assertRealId(id);
    assertRealId(payload.id_tempat_program);
    assertRealId(payload.id_pembimbing_lapangan);
    return apiFetch<PendaftaranDetail>(`/pendaftaran/${id}/penempatan-magang`, {
      method: 'PUT',
      body: payload,
    });
  },

  setDosenPembimbing: async (id: number, idDosen: number): Promise<PendaftaranDetail> => {
    assertRealId(id);
    assertRealId(idDosen);
    return apiFetch<PendaftaranDetail>(`/pendaftaran/${id}/dosen-pembimbing`, {
      method: 'PUT',
      body: { id_dosen: idDosen },
    });
  },

  admin: {
    setPenempatan: async (
      id: number,
      payload: { id_tempat_program: number; id_pembimbing_lapangan: number },
    ): Promise<PendaftaranDetail> => {
      assertRealId(id);
      assertRealId(payload.id_tempat_program);
      assertRealId(payload.id_pembimbing_lapangan);
      return apiFetch<PendaftaranDetail>(`/admin/pendaftaran/${id}/penempatan`, {
        method: 'PUT',
        body: payload,
      });
    },

    setDosenPenguji: async (id: number, idDosen: number): Promise<PendaftaranDetail> => {
      assertRealId(id);
      assertRealId(idDosen);
      return apiFetch<PendaftaranDetail>(`/admin/pendaftaran/${id}/dosen-penguji`, {
        method: 'PUT',
        body: { id_dosen: idDosen },
      });
    },
  },
};
