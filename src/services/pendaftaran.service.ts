import type {
  JenisProgram,
  PendaftaranDetail,
  PendaftaranListItem,
  StatusPeserta,
} from '../types/api';
import { apiFetch, apiFetchList } from './api';
import { getDummyDB } from './dummyStore';
import { assertRealId, mergeWithDummy } from './hybrid';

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
    let dummyList = [...getDummyDB().pendaftaran] as unknown as PendaftaranListItem[];
    if (params?.id_periode) {
      dummyList = dummyList.filter((p) => p.periode?.id === params.id_periode);
    }
    if (params?.jenis_program) {
      dummyList = dummyList.filter((p) => p.jenis_program === params.jenis_program);
    }
    if (params?.status) {
      dummyList = dummyList.filter((p) => p.status === params.status);
    }
    if (params?.q) {
      const q = params.q.toLowerCase();
      dummyList = dummyList.filter(
        (p) =>
          p.mahasiswa.nama.toLowerCase().includes(q) ||
          p.mahasiswa.nim.toLowerCase().includes(q),
      );
    }
    const merged = mergeWithDummy(res.data, dummyList);
    return {
      data: merged,
      meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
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
