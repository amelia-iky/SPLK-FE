import type { SPDItem } from '../types/api';
import { ApiError } from './api';
import { getDummyDB, nextId, paginate, saveDummyDB, triggerDummyFileDownload } from './dummyStore';

export interface CreateSPDRequest {
  id_dosen: number;
  id_peserta_program: number;
  tujuan: string;
  tanggal_berangkat: string;
  tanggal_kembali: string;
}

export const spdService = {
  list: async (params?: {
    id_dosen?: number;
    id_peserta_program?: number;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    let list = [...getDummyDB().spd];
    if (params?.id_dosen) list = list.filter((s) => s.id_dosen === params.id_dosen);
    if (params?.id_peserta_program) {
      list = list.filter((s) => s.id_peserta_program === params.id_peserta_program);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (s) =>
          s.nama_dosen.toLowerCase().includes(q) ||
          s.nama_mahasiswa.toLowerCase().includes(q) ||
          s.tujuan.toLowerCase().includes(q)
      );
    }
    return paginate(list, params?.page, params?.limit);
  },

  getById: async (id: number): Promise<SPDItem> => {
    const item = getDummyDB().spd.find((s) => s.id === id);
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'Data SPD tidak ditemukan.');
    return item;
  },

  create: async (body: CreateSPDRequest): Promise<SPDItem> => {
    const db = getDummyDB();
    const dosen = db.dosen.find((d) => d.id === body.id_dosen) ?? db.dosen[0];
    const reg = db.pendaftaran.find((p) => p.id === body.id_peserta_program) ?? db.pendaftaran[0];
    const created: SPDItem = {
      id: nextId(db.spd),
      id_dosen: body.id_dosen,
      nama_dosen: dosen?.nama ?? 'Dosen Pembimbing',
      nip_dosen: dosen?.nip ?? '-',
      id_peserta_program: body.id_peserta_program,
      nama_mahasiswa: reg?.mahasiswa.nama ?? 'Mahasiswa',
      nim_mahasiswa: reg?.mahasiswa.nim ?? '-',
      jenis_program: reg?.jenis_program ?? 'magang',
      tujuan: body.tujuan,
      tanggal_berangkat: body.tanggal_berangkat,
      tanggal_kembali: body.tanggal_kembali,
      file_url: null,
      dibuat_oleh: 1,
      nama_pegawai: 'Operator SPLK Undiksha',
      created_at: new Date().toISOString(),
    };
    db.spd.unshift(created);
    saveDummyDB(db);
    return created;
  },

  update: async (id: number, body: Partial<CreateSPDRequest>): Promise<SPDItem> => {
    const db = getDummyDB();
    const idx = db.spd.findIndex((s) => s.id === id);
    if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Data SPD tidak ditemukan.');

    const current = db.spd[idx];
    const nextIdDosen = body.id_dosen ?? current.id_dosen;
    const nextIdPeserta = body.id_peserta_program ?? current.id_peserta_program;

    const dosen = db.dosen.find((d) => d.id === nextIdDosen);
    const reg = db.pendaftaran.find((p) => p.id === nextIdPeserta);

    db.spd[idx] = {
      ...current,
      id_dosen: nextIdDosen,
      nama_dosen: dosen?.nama ?? current.nama_dosen,
      nip_dosen: dosen?.nip ?? current.nip_dosen,
      id_peserta_program: nextIdPeserta,
      nama_mahasiswa: reg?.mahasiswa.nama ?? current.nama_mahasiswa,
      nim_mahasiswa: reg?.mahasiswa.nim ?? current.nim_mahasiswa,
      tujuan: body.tujuan ?? current.tujuan,
      tanggal_berangkat: body.tanggal_berangkat ?? current.tanggal_berangkat,
      tanggal_kembali: body.tanggal_kembali ?? current.tanggal_kembali,
    };
    saveDummyDB(db);
    return db.spd[idx];
  },

  delete: async (id: number): Promise<void> => {
    const db = getDummyDB();
    db.spd = db.spd.filter((s) => s.id !== id);
    saveDummyDB(db);
  },

  uploadFile: async (id: number, file: File): Promise<SPDItem> => {
    const db = getDummyDB();
    const idx = db.spd.findIndex((s) => s.id === id);
    if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Data SPD tidak ditemukan.');
    db.spd[idx] = { ...db.spd[idx], file_url: file.name };
    saveDummyDB(db);
    return db.spd[idx];
  },

  download: async (id: number, fallbackFilename = `spd-${id}.pdf`): Promise<void> => {
    const item = getDummyDB().spd.find((s) => s.id === id);
    const filename = item?.file_url || fallbackFilename;
    triggerDummyFileDownload(
      filename,
      `SURAT PERJALANAN DINAS (SIMULASI)\nDosen: ${item?.nama_dosen || '-'}\nTujuan: ${item?.tujuan || '-'}`
    );
  },
};
