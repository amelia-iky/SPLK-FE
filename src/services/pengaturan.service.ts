import { apiFetch } from './api';

export interface PengaturanSistemItem {
  id: number;
  jenis_program: string;
  username_email: string;
  has_password_email: boolean;
  isi_pesan_email: string;
  batas_input_jurnal: string;
  updated_by?: number | null;
  updated_at: string;
}

export interface UpdatePengaturanRequest {
  jenis_program?: string;
  username_email: string;
  password_email?: string;
  isi_pesan_email: string;
  batas_input_jurnal: string;
}

export const pengaturanService = {
  getMagang: async (): Promise<PengaturanSistemItem> => {
    return apiFetch<PengaturanSistemItem>('/pengaturan/magang', { method: 'GET' });
  },

  updateMagang: async (body: UpdatePengaturanRequest): Promise<PengaturanSistemItem> => {
    return apiFetch<PengaturanSistemItem>('/pengaturan/magang', {
      method: 'PUT',
      body,
    });
  },
};
