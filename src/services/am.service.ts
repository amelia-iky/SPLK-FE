import { apiDownload, apiFetch, apiFetchList } from './api';
import { assertRealId, sortNewestFirst } from './hybrid';

export interface ViconAMItem {
  id: number;
  id_periode?: number | null;
  nama: string;
  tanggal_jadwal: string;
  link_vicon: string;
  link_recording?: string | null;
  created_by?: number | null;
  created_at: string;
  updated_at: string;
}

export interface RuangKolaboratifAMItem {
  id: number;
  id_peserta_program?: number | null;
  judul: string;
  created_by: number;
  created_at: string;
}

export interface PesanKolaboratifAMItem {
  id: number;
  id_ruang: number;
  id_pengirim: number;
  nama_pengirim?: string;
  isi_pesan: string;
  lampiran_url?: string | null;
  lampiran_nama?: string | null;
  created_at: string;
}

export interface DokumenInstrumenAMItem {
  id: number;
  id_periode?: number | null;
  nama: string;
  deskripsi?: string | null;
  tipe: string;
  status: string;
  file_url?: string | null;
  file_nama?: string | null;
  uploaded_by?: number | null;
  created_at: string;
  updated_at: string;
}

export interface PiagamAMItem {
  id: number;
  id_pembimbing_lapangan?: number | null;
  id_tempat_program?: number | null;
  id_periode?: number | null;
  judul: string;
  nomor_piagam: string;
  sekolah_mitra: string;
  periode: string;
  tanggal_terbit?: string | null;
  status: 'tersedia' | 'menunggu_terbit' | string;
  file_url?: string | null;
  file_nama?: string | null;
  can_download: boolean;
  created_at: string;
  updated_at: string;
}

export interface ListPiagamResponse {
  summary: {
    total_piagam: number;
    siap_diunduh: number;
    menunggu_terbit: number;
  };
  items: PiagamAMItem[];
}

export const amService = {
  listVicon: async (params?: { id_periode?: number }) => {
    const res = await apiFetchList<ViconAMItem>('/am/vicon', { method: 'GET', params });
    return { ...res, data: sortNewestFirst(res.data) };
  },

  listRuangKolaboratif: async (params?: { id_peserta_program?: number }) => {
    const res = await apiFetchList<RuangKolaboratifAMItem>('/am/ruang-kolaboratif', {
      method: 'GET',
      params,
    });
    return { ...res, data: sortNewestFirst(res.data) };
  },

  createRuangKolaboratif: async (body: {
    id_peserta_program?: number;
    judul: string;
  }): Promise<RuangKolaboratifAMItem> => {
    return apiFetch<RuangKolaboratifAMItem>('/am/ruang-kolaboratif', {
      method: 'POST',
      body,
    });
  },

  listPesanKolaboratif: async (ruangId: number) => {
    assertRealId(ruangId);
    return apiFetchList<PesanKolaboratifAMItem>(`/am/ruang-kolaboratif/${ruangId}/pesan`, {
      method: 'GET',
    });
  },

  createPesanKolaboratif: async (
    ruangId: number,
    isiPesan: string,
    lampiran?: File,
  ): Promise<PesanKolaboratifAMItem> => {
    assertRealId(ruangId);
    if (lampiran) {
      const formData = new FormData();
      formData.append('isi_pesan', isiPesan);
      formData.append('lampiran', lampiran);
      return apiFetch<PesanKolaboratifAMItem>(`/am/ruang-kolaboratif/${ruangId}/pesan`, {
        method: 'POST',
        body: formData,
      });
    }
    return apiFetch<PesanKolaboratifAMItem>(`/am/ruang-kolaboratif/${ruangId}/pesan`, {
      method: 'POST',
      body: { isi_pesan: isiPesan },
    });
  },

  downloadLampiranPesan: async (msgId: number, fallbackFilename = 'lampiran'): Promise<void> => {
    assertRealId(msgId);
    await apiDownload(`/am/pesan-kolaboratif/${msgId}/lampiran`, fallbackFilename);
  },

  listDokumenInstrumen: async (params?: { id_periode?: number; status?: string }) => {
    const res = await apiFetchList<DokumenInstrumenAMItem>('/am/dokumen-instrumen', {
      method: 'GET',
      params,
    });
    return { ...res, data: sortNewestFirst(res.data) };
  },

  downloadDokumenInstrumen: async (id: number, fallbackFilename = 'instrumen.pdf'): Promise<void> => {
    assertRealId(id);
    await apiDownload(`/am/dokumen-instrumen/${id}/download`, fallbackFilename);
  },

  listPiagam: async (params?: { status?: string; search?: string }): Promise<ListPiagamResponse> => {
    const res = await apiFetch<ListPiagamResponse>('/am/piagam', {
      method: 'GET',
      params,
    });
    return {
      summary: res.summary ?? { total_piagam: 0, siap_diunduh: 0, menunggu_terbit: 0 },
      items: sortNewestFirst(res.items ?? []),
    };
  },

  downloadPiagam: async (id: number, fallbackFilename = 'piagam.pdf'): Promise<void> => {
    assertRealId(id);
    await apiDownload(`/am/piagam/${id}/download`, fallbackFilename);
  },
};
