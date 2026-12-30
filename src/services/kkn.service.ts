import { apiDownload, apiFetch, apiFetchList, tokenStorage } from './api';
import type { DummyKelompokKKN } from './dummyStore';
import { getDummyDB } from './dummyStore';
import { assertRealId, mergeWithDummy, sortNewestFirst } from './hybrid';

export interface BlogKKNItem {
  id: number;
  id_kelompok_kkn?: number | null;
  nama_kelompok?: string | null;
  id_tempat_program?: number | null;
  nama_desa?: string | null;
  id_user: number;
  penulis: string;
  judul: string;
  isi: string;
  lokasi?: string | null;
  foto_url?: string | null;
  foto_nama?: string | null;
  created_at: string;
  updated_at: string;
}

export interface RunningTextKKNItem {
  id: number;
  teks: string;
  is_aktif: boolean;
  urutan: number;
  created_at: string;
  updated_at: string;
}

export interface KabupatenItem {
  id: number;
  nama: string;
  kode?: string | null;
}

export interface KecamatanItem {
  id: number;
  id_kabupaten: number;
  nama_kabupaten?: string;
  nama: string;
  kode?: string | null;
}

export interface DesaItem {
  id: number;
  id_kecamatan: number;
  nama_kecamatan?: string;
  id_kabupaten?: number;
  nama_kabupaten?: string;
  nama: string;
  kode?: string | null;
}

export interface PemonevKKNItem {
  id: number;
  id_periode: number;
  id_kelompok_kkn: number;
  nama_kelompok?: string;
  nama_desa?: string;
  id_dosen: number;
  nama_dosen?: string;
  nip_dosen?: string;
  catatan?: string | null;
  created_at: string;
}

export interface KuotaProdiKKNItem {
  id: number;
  id_periode: number;
  id_tempat_program: number;
  nama_desa?: string;
  id_prodi: number;
  nama_prodi?: string;
  kuota: number;
  terisi: number;
  sisa_kuota: number;
  updated_at: string;
}

export const kknService = {
  listKuotaProdi: async (params?: {
    id_periode?: number;
    id_tempat_program?: number;
    id_prodi?: number;
  }): Promise<KuotaProdiKKNItem[]> => {
    const res = await apiFetch<
      KuotaProdiKKNItem[] | { data?: KuotaProdiKKNItem[] }
    >('/kkn/kuota-prodi', {
      method: 'GET',
      params,
    });
    if (Array.isArray(res)) return res;
    if (res && typeof res === 'object' && Array.isArray(res.data)) {
      return res.data;
    }
    return [];
  },

  getKelompok: async (id: number): Promise<DummyKelompokKKN> => {
    assertRealId(id);
    return apiFetch<DummyKelompokKKN>(`/kkn/kelompok/${id}`, { method: 'GET' });
  },

  listBlog: async (params?: {
    id_kelompok_kkn?: number;
    page?: number;
    limit?: number;
  }) => {
    const res = await apiFetchList<BlogKKNItem>('/kkn/blog', {
      method: 'GET',
      params: {
        id_kelompok_kkn: params?.id_kelompok_kkn,
        page: params?.page ?? 1,
        limit: params?.limit ?? 100,
      },
    });
    return { ...res, data: sortNewestFirst(res.data) };
  },

  createBlog: async (
    payload: {
      judul: string;
      isi: string;
      lokasi?: string;
      id_kelompok_kkn?: number;
      id_tempat_program?: number;
    },
    foto?: File,
  ): Promise<BlogKKNItem> => {
    if (foto) {
      const formData = new FormData();
      formData.append('judul', payload.judul);
      formData.append('isi', payload.isi);
      if (payload.lokasi) formData.append('lokasi', payload.lokasi);
      if (payload.id_kelompok_kkn)
        formData.append('id_kelompok_kkn', String(payload.id_kelompok_kkn));
      if (payload.id_tempat_program)
        formData.append('id_tempat_program', String(payload.id_tempat_program));
      formData.append('foto', foto);
      return apiFetch<BlogKKNItem>('/kkn/blog', {
        method: 'POST',
        body: formData,
      });
    }
    return apiFetch<BlogKKNItem>('/kkn/blog', {
      method: 'POST',
      body: payload,
    });
  },

  updateBlog: async (
    id: number,
    payload: { judul: string; isi: string; lokasi?: string },
  ): Promise<BlogKKNItem> => {
    assertRealId(id);
    return apiFetch<BlogKKNItem>(`/kkn/blog/${id}`, {
      method: 'PUT',
      body: payload,
    });
  },

  deleteBlog: async (id: number): Promise<void> => {
    assertRealId(id);
    await apiFetch<void>(`/kkn/blog/${id}`, { method: 'DELETE' });
  },

  downloadBlogFoto: async (
    id: number,
    fallbackFilename = 'foto-blog.jpg',
  ): Promise<void> => {
    assertRealId(id);
    await apiDownload(`/kkn/blog/${id}/foto`, fallbackFilename);
  },

  listRunningText: async () => {
    const res = await apiFetchList<RunningTextKKNItem>('/kkn/running-text', {
      method: 'GET',
    });
    return { ...res, data: sortNewestFirst(res.data) };
  },

  listKabupaten: async () =>
    apiFetchList<KabupatenItem>('/kkn/wilayah/kabupaten', { method: 'GET' }),
  listKecamatan: async (idKabupaten?: number) =>
    apiFetchList<KecamatanItem>('/kkn/wilayah/kecamatan', {
      method: 'GET',
      params: { id_kabupaten: idKabupaten },
    }),
  listDesa: async (idKecamatan?: number) =>
    apiFetchList<DesaItem>('/kkn/wilayah/desa', {
      method: 'GET',
      params: { id_kecamatan: idKecamatan },
    }),

  listPemonev: async (params?: { id_periode?: number }) =>
    apiFetchList<PemonevKKNItem>('/kkn/pemonev', { method: 'GET', params }),

  listKuotaProdi: async (params?: {
    id_periode?: number;
    id_tempat_program?: number;
  }) =>
    apiFetchList<KuotaProdiKKNItem>('/kkn/kuota-prodi', {
      method: 'GET',
      params,
    }),

  admin: {
    listKelompok: async (params?: {
      id_periode?: number;
      page?: number;
      limit?: number;
    }) => {
      const allDummyKelompok =
        (getDummyDB() as unknown as { kelompokKKN?: DummyKelompokKKN[] })
          .kelompokKKN ?? [];
      const dummyList = params?.id_periode
        ? allDummyKelompok.filter(
            (k: DummyKelompokKKN) => k.id_periode === params.id_periode,
          )
        : allDummyKelompok;
      if (!tokenStorage.getUser()?.roles?.includes('admin')) {
        const fallback = mergeWithDummy([], dummyList);
        return {
          data: fallback,
          meta: {
            page: 1,
            limit: fallback.length,
            total: fallback.length,
            total_pages: 1,
          },
        };
      }
      const res = await apiFetchList<DummyKelompokKKN>('/admin/kkn/kelompok', {
        method: 'GET',
        params: {
          id_periode: params?.id_periode,
          page: params?.page ?? 1,
          limit: params?.limit ?? 100,
        },
      });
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

    getKelompok: async (id: number): Promise<DummyKelompokKKN> =>
      kknService.getKelompok(id),

    createKelompok: async (body: {
      id_periode: number;
      id_tempat_program: number;
      nama_kelompok: string;
    }): Promise<DummyKelompokKKN> => {
      assertRealId(body.id_periode);
      assertRealId(body.id_tempat_program);
      return apiFetch<DummyKelompokKKN>('/admin/kkn/kelompok', {
        method: 'POST',
        body,
      });
    },

    addAnggota: async (
      kelompokId: number,
      body: { id_peserta_program: number[]; id_ketua?: number },
    ): Promise<DummyKelompokKKN> => {
      assertRealId(kelompokId);
      return apiFetch<DummyKelompokKKN>(
        `/admin/kkn/kelompok/${kelompokId}/anggota`,
        {
          method: 'POST',
          body,
        },
      );
    },

    removeAnggota: async (
      kelompokId: number,
      pesertaId: number,
    ): Promise<void> => {
      assertRealId(kelompokId);
      assertRealId(pesertaId);
      await apiFetch<void>(
        `/admin/kkn/kelompok/${kelompokId}/anggota/${pesertaId}`,
        {
          method: 'DELETE',
        },
      );
    },

    setDosenPembimbing: async (
      kelompokId: number,
      idDosen: number,
    ): Promise<DummyKelompokKKN> => {
      assertRealId(kelompokId);
      assertRealId(idDosen);
      return apiFetch<DummyKelompokKKN>(
        `/admin/kkn/kelompok/${kelompokId}/dosen-pembimbing`,
        { method: 'PUT', body: { id_dosen: idDosen } },
      );
    },

    setPembimbingLapangan: async (
      kelompokId: number,
      idPembimbingLapangan: number,
    ): Promise<DummyKelompokKKN> => {
      assertRealId(kelompokId);
      assertRealId(idPembimbingLapangan);
      return apiFetch<DummyKelompokKKN>(
        `/admin/kkn/kelompok/${kelompokId}/pembimbing-lapangan`,
        {
          method: 'PUT',
          body: { id_pembimbing_lapangan: idPembimbingLapangan },
        },
      );
    },

    upsertKuotaProdi: async (body: {
      id_periode: number;
      id_tempat_program: number;
      id_prodi: number;
      kuota: number;
    }): Promise<KuotaProdiKKNItem> => {
      return apiFetch<KuotaProdiKKNItem>('/admin/kkn/kuota-prodi', {
        method: 'POST',
        body,
      });
    },

    deleteKuotaProdi: async (id: number): Promise<void> => {
      assertRealId(id);
      await apiFetch<void>(`/admin/kkn/kuota-prodi/${id}`, {
        method: 'DELETE',
      });
    },

    createKecamatan: async (body: {
      id_kabupaten: number;
      nama: string;
      kode?: string;
    }): Promise<KecamatanItem> => {
      return apiFetch<KecamatanItem>('/admin/kkn/wilayah/kecamatan', {
        method: 'POST',
        body,
      });
    },

    updateKecamatan: async (
      id: number,
      body: { id_kabupaten: number; nama: string; kode?: string },
    ): Promise<KecamatanItem> => {
      assertRealId(id);
      return apiFetch<KecamatanItem>(`/admin/kkn/wilayah/kecamatan/${id}`, {
        method: 'PUT',
        body,
      });
    },

    deleteKecamatan: async (id: number): Promise<void> => {
      assertRealId(id);
      await apiFetch<void>(`/admin/kkn/wilayah/kecamatan/${id}`, {
        method: 'DELETE',
      });
    },

    createPemonev: async (body: {
      id_periode: number;
      id_kelompok_kkn: number;
      id_dosen: number;
      catatan?: string;
    }): Promise<PemonevKKNItem> => {
      return apiFetch<PemonevKKNItem>('/admin/kkn/pemonev', {
        method: 'POST',
        body,
      });
    },

    deletePemonev: async (id: number): Promise<void> => {
      assertRealId(id);
      await apiFetch<void>(`/admin/kkn/pemonev/${id}`, {
        method: 'DELETE',
      });
    },
  },
};
