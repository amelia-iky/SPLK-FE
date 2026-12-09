import type {
  FormPenilaianResponse,
  InstrumenPenilaian,
  JenisProgram,
  RincianNilaiResponse,
  RolePenilai,
  VerifikasiPengujiResponse,
} from '../types/api';
import { apiFetch, apiFetchList } from './api';
import { getDummyDB } from './dummyStore';
import { assertRealId, mergeWithDummy } from './hybrid';

export const penilaianService = {
  getFormPenilaian: async (pendaftaranId: number): Promise<FormPenilaianResponse> => {
    assertRealId(pendaftaranId);
    return apiFetch<FormPenilaianResponse>(`/pendaftaran/${pendaftaranId}/form-penilaian`, {
      method: 'GET',
    });
  },

  submitPenilaian: async (
    pendaftaranId: number,
    items: Array<{ id_instrumen: number; nilai: number; catatan?: string }>,
  ) => {
    assertRealId(pendaftaranId);
    return apiFetch<{
      pendaftaran_id: number;
      semua_instrumen_terisi: boolean;
      nilai_akhir?: number | null;
      grade_huruf?: string | null;
      pesan: string;
    }>(`/pendaftaran/${pendaftaranId}/penilaian`, {
      method: 'POST',
      body: { items },
    });
  },

  getNilai: async (pendaftaranId: number): Promise<RincianNilaiResponse> => {
    assertRealId(pendaftaranId);
    return apiFetch<RincianNilaiResponse>(`/pendaftaran/${pendaftaranId}/nilai`, {
      method: 'GET',
    });
  },

  getVerifikasiPenguji: async (pendaftaranId: number): Promise<VerifikasiPengujiResponse | null> => {
    assertRealId(pendaftaranId);
    try {
      return await apiFetch<VerifikasiPengujiResponse>(
        `/pendaftaran/${pendaftaranId}/verifikasi-penguji`,
        { method: 'GET' },
      );
    } catch {
      return null;
    }
  },

  submitVerifikasiPenguji: async (
    pendaftaranId: number,
    body: { status_kelulusan: 'Lulus' | 'Tidak Lulus'; catatan?: string },
  ): Promise<VerifikasiPengujiResponse> => {
    assertRealId(pendaftaranId);
    return apiFetch<VerifikasiPengujiResponse>(
      `/pendaftaran/${pendaftaranId}/verifikasi-penguji`,
      { method: 'POST', body },
    );
  },

  admin: {
    listInstrumen: async (jenisProgram?: JenisProgram) => {
      const res = await apiFetchList<InstrumenPenilaian>('/admin/instrumen-penilaian', {
        method: 'GET',
        params: { jenis_program: jenisProgram },
      });
      const dummyList = jenisProgram
        ? getDummyDB().instrumen.filter((i) => i.jenis_program === jenisProgram)
        : getDummyDB().instrumen;
      const merged = mergeWithDummy(res.data, dummyList);
      return {
        data: merged,
        meta: res.meta ?? { page: 1, limit: merged.length, total: merged.length, total_pages: 1 },
      };
    },

    getRingkasanBobot: async (jenisProgram?: JenisProgram) => {
      return apiFetch<unknown>('/admin/instrumen-penilaian/ringkasan', {
        method: 'GET',
        params: { jenis_program: jenisProgram },
      });
    },

    createInstrumen: async (body: {
      jenis_program: JenisProgram;
      nama_aspek: string;
      bobot: number;
      role_penilai: RolePenilai;
    }): Promise<InstrumenPenilaian> => {
      return apiFetch<InstrumenPenilaian>('/admin/instrumen-penilaian', {
        method: 'POST',
        body,
      });
    },

    updateInstrumen: async (
      id: number,
      body: Partial<{
        jenis_program: JenisProgram;
        nama_aspek: string;
        bobot: number;
        role_penilai: RolePenilai;
      }>,
    ): Promise<InstrumenPenilaian> => {
      assertRealId(id);
      return apiFetch<InstrumenPenilaian>(`/admin/instrumen-penilaian/${id}`, {
        method: 'PUT',
        body,
      });
    },

    deleteInstrumen: async (id: number): Promise<void> => {
      assertRealId(id);
      await apiFetch<void>(`/admin/instrumen-penilaian/${id}`, { method: 'DELETE' });
    },

    hitungNilai: async (pendaftaranId: number) => {
      assertRealId(pendaftaranId);
      return apiFetch<{
        pendaftaran_id: number;
        nilai_akhir: number;
        grade_huruf: string;
        pesan: string;
      }>(`/admin/pendaftaran/${pendaftaranId}/hitung-nilai`, { method: 'POST' });
    },
  },
};
