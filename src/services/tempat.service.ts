import type {
  CreateTempatRequest,
  JenisProgram,
  PembimbingLapangan,
  TempatProgram,
} from '../types/api';
import { ApiError } from './api';
import { getDummyDB, nextId, paginate, saveDummyDB } from './dummyStore';

function filterTempat(params?: {
  jenis_program?: JenisProgram;
  is_aktif?: boolean;
}): TempatProgram[] {
  let list = [...getDummyDB().tempatProgram];
  if (params?.jenis_program) {
    list = list.filter((t) => t.jenis_program === params.jenis_program);
  }
  if (params?.is_aktif !== undefined) {
    list = list.filter((t) => t.is_aktif === params.is_aktif);
  }
  return list;
}

export const tempatService = {
  list: async (params?: {
    jenis_program?: JenisProgram;
    is_aktif?: boolean;
    page?: number;
    limit?: number;
  }) => paginate(filterTempat(params), params?.page, params?.limit),

  getById: async (id: number): Promise<TempatProgram> => {
    const item = getDummyDB().tempatProgram.find((t) => t.id === id);
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'Tempat program tidak ditemukan.');
    return item;
  },

  create: async (body: CreateTempatRequest): Promise<TempatProgram> => {
    const db = getDummyDB();
    const created: TempatProgram = {
      id: nextId(db.tempatProgram),
      jenis_program: body.jenis_program,
      nama: body.nama,
      alamat: body.alamat,
      kota: body.kota ?? null,
      kontak: body.kontak ?? null,
      bidang: body.bidang ?? null,
      kuota: body.kuota,
      is_aktif: true,
    };
    db.tempatProgram.push(created);

    if (body.nama_mentor) {
      db.pembimbingLapangan.push({
        id: nextId(db.pembimbingLapangan),
        id_tempat_program: created.id,
        nama: body.nama_mentor,
        jabatan: body.jabatan_mentor ?? null,
        kontak: body.kontak_mentor ?? null,
        jenis:
          body.jenis_program === 'kkn'
            ? 'kepala_desa'
            : body.jenis_program === 'asistensi_mengajar'
              ? 'guru_pamong'
              : 'mentor',
      });
    }

    saveDummyDB(db);
    return created;
  },

  listPembimbingLapangan: async (tempatId: number) => {
    const db = getDummyDB();
    return paginate(db.pembimbingLapangan.filter((p) => p.id_tempat_program === tempatId));
  },

  listAllMentorsMagang: async () => {
    const db = getDummyDB();
    const magangTempatIds = new Set(
      db.tempatProgram.filter((t) => t.jenis_program === 'magang').map((t) => t.id)
    );
    const list = db.pembimbingLapangan
      .filter(
        (p) =>
          p.jenis === 'mentor' ||
          magangTempatIds.has(p.id_tempat_program) ||
          p.id_tempat_program === 0
      )
      .map((p) => {
        const tempat = db.tempatProgram.find((t) => t.id === p.id_tempat_program);
        return {
          ...p,
          nama_tempat: tempat?.nama || 'Instansi Mitra Magang',
        };
      });
    return paginate(list, 1, 200);
  },

  createPembimbingLapangan: async (
    tempatId: number,
    body: {
      nama: string;
      email?: string;
      jabatan?: string;
      kontak?: string;
      jenis?: PembimbingLapangan['jenis'];
    }
  ): Promise<PembimbingLapangan> => {
    const db = getDummyDB();
    const normName = body.nama.trim().toLowerCase();
    const normEmail = body.email?.trim().toLowerCase() || '';
    const isDuplicate = db.pembimbingLapangan.some((p) => {
      if (p.jenis && p.jenis !== (body.jenis ?? 'mentor')) return false;
      const sameName = p.nama.trim().toLowerCase() === normName;
      const sameEmail = normEmail !== '' && (p.email?.trim().toLowerCase() || '') === normEmail;
      return sameName || sameEmail;
    });
    if (isDuplicate) {
      throw new ApiError(
        409,
        'DUPLICATE',
        'Data mentor dengan nama atau email tersebut sudah tersedia.'
      );
    }
    const created: PembimbingLapangan = {
      id: nextId(db.pembimbingLapangan),
      id_tempat_program: tempatId,
      nama: body.nama.trim(),
      email: body.email?.trim() || undefined,
      jabatan: body.jabatan?.trim() || null,
      kontak: body.kontak?.trim() || null,
      jenis: body.jenis ?? 'mentor',
    };
    db.pembimbingLapangan.push(created);
    saveDummyDB(db);
    return created;
  },

  admin: {
    list: async (params?: {
      jenis_program?: JenisProgram;
      is_aktif?: boolean;
      page?: number;
      limit?: number;
    }) => paginate(filterTempat(params), params?.page, params?.limit),

    getById: async (id: number): Promise<TempatProgram> => {
      const item = getDummyDB().tempatProgram.find((t) => t.id === id);
      if (!item) throw new ApiError(404, 'NOT_FOUND', 'Tempat program tidak ditemukan.');
      return item;
    },

    create: async (body: CreateTempatRequest): Promise<TempatProgram> => tempatService.create(body),

    update: async (
      id: number,
      body: CreateTempatRequest & { is_aktif?: boolean }
    ): Promise<TempatProgram> => {
      const db = getDummyDB();
      const idx = db.tempatProgram.findIndex((t) => t.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Tempat program tidak ditemukan.');
      db.tempatProgram[idx] = {
        ...db.tempatProgram[idx],
        jenis_program: body.jenis_program,
        nama: body.nama,
        alamat: body.alamat,
        kota: body.kota ?? null,
        kontak: body.kontak ?? null,
        is_aktif: body.is_aktif ?? db.tempatProgram[idx].is_aktif,
      };
      saveDummyDB(db);
      return db.tempatProgram[idx];
    },

    delete: async (id: number): Promise<void> => {
      const db = getDummyDB();
      db.tempatProgram = db.tempatProgram.filter((t) => t.id !== id);
      saveDummyDB(db);
    },
  },
};
