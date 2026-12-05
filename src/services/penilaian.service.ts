import { ApiError } from './api';
import { getDummyDB, nextId, paginate, saveDummyDB } from './dummyStore';
import type {
  FormPenilaianResponse,
  InstrumenPenilaian,
  JenisProgram,
  RincianNilaiResponse,
  VerifikasiPengujiResponse,
} from '../types/api';

function computeGrade(nilai: number | null): string | null {
  if (nilai === null) return null;
  if (nilai >= 85) return 'A';
  if (nilai >= 80) return 'A-';
  if (nilai >= 75) return 'B+';
  if (nilai >= 70) return 'B';
  if (nilai >= 65) return 'B-';
  if (nilai >= 60) return 'C+';
  if (nilai >= 55) return 'C';
  return 'D';
}

export const penilaianService = {
  getFormPenilaian: async (pendaftaranId: number): Promise<FormPenilaianResponse> => {
    const db = getDummyDB();
    const reg = db.pendaftaran.find((p) => p.id === pendaftaranId);
    if (!reg) throw new ApiError(404, 'NOT_FOUND', 'Data pendaftaran tidak ditemukan.');

    const instrumen = db.instrumen.filter((i) => i.jenis_program === reg.jenis_program);
    const items = instrumen.map((inst) => {
      const entry = db.nilai.find(
        (n) => n.pendaftaran_id === pendaftaranId && n.id_instrumen === inst.id,
      );
      return {
        id_instrumen: inst.id,
        nama_aspek: inst.nama_aspek,
        bobot: inst.bobot,
        role_penilai: inst.role_penilai,
        nilai: entry?.nilai ?? null,
        catatan: entry?.catatan ?? null,
        sudah_dinilai: Boolean(entry),
      };
    });

    return {
      pendaftaran_id: pendaftaranId,
      jenis_program: reg.jenis_program,
      role_penilai: 'dosen_pembimbing',
      terkunci: false,
      nilai_akhir: reg.nilai_akhir ?? null,
      grade_huruf: reg.grade_huruf ?? null,
      items,
    };
  },

  submitPenilaian: async (
    pendaftaranId: number,
    body: { items: Array<{ id_instrumen: number; nilai: number; catatan?: string }> },
  ): Promise<unknown> => {
    const db = getDummyDB();
    const now = new Date().toISOString();
    body.items.forEach((item) => {
      const idx = db.nilai.findIndex(
        (n) => n.pendaftaran_id === pendaftaranId && n.id_instrumen === item.id_instrumen,
      );
      const entry = {
        pendaftaran_id: pendaftaranId,
        id_instrumen: item.id_instrumen,
        nilai: item.nilai,
        catatan: item.catatan ?? null,
        nama_penilai: 'Penilai SPLK',
        tanggal_nilai: now,
      };
      if (idx >= 0) db.nilai[idx] = entry;
      else db.nilai.push(entry);
    });
    saveDummyDB(db);
    return penilaianService.admin.hitungNilai(pendaftaranId);
  },

  getNilai: async (pendaftaranId: number): Promise<RincianNilaiResponse> => {
    const db = getDummyDB();
    const reg = db.pendaftaran.find((p) => p.id === pendaftaranId);
    if (!reg) throw new ApiError(404, 'NOT_FOUND', 'Data pendaftaran tidak ditemukan.');

    const instrumen = db.instrumen.filter((i) => i.jenis_program === reg.jenis_program);
    const items = db.nilai
      .filter((n) => n.pendaftaran_id === pendaftaranId)
      .map((n) => {
        const inst = instrumen.find((i) => i.id === n.id_instrumen);
        return {
          id_instrumen: n.id_instrumen,
          nama_aspek: inst?.nama_aspek || `Aspek #${n.id_instrumen}`,
          bobot: inst?.bobot || 0,
          role_penilai: inst?.role_penilai || 'dosen_pembimbing',
          nilai: n.nilai,
          catatan: n.catatan,
          nama_penilai: n.nama_penilai,
          tanggal_nilai: n.tanggal_nilai,
        };
      });

    return {
      pendaftaran_id: pendaftaranId,
      jenis_program: reg.jenis_program,
      status_peserta: reg.status,
      nilai_akhir: reg.nilai_akhir ?? null,
      grade_huruf: reg.grade_huruf ?? null,
      items,
    };
  },

  getVerifikasiPenguji: async (pendaftaranId: number): Promise<VerifikasiPengujiResponse> => {
    const db = getDummyDB();
    const existing = db.verifikasiPenguji.find((v) => v.pendaftaran_id === pendaftaranId);
    if (existing) return existing;

    const reg = db.pendaftaran.find((p) => p.id === pendaftaranId);
    if (!reg) throw new ApiError(404, 'NOT_FOUND', 'Data pendaftaran tidak ditemukan.');

    return {
      pendaftaran_id: pendaftaranId,
      nim: reg.mahasiswa.nim,
      nama_mahasiswa: reg.mahasiswa.nama,
      jenis_program: reg.jenis_program,
      id_dosen_penguji: reg.dosen_penguji?.id ?? null,
      nama_dosen_penguji: reg.dosen_penguji?.nama ?? null,
      status_kelulusan: '',
      catatan: '',
      tanggal_verifikasi: null,
      nilai_akhir: reg.nilai_akhir ?? null,
      grade_huruf: reg.grade_huruf ?? null,
      can_verify: true,
    };
  },

  submitVerifikasiPenguji: async (
    pendaftaranId: number,
    body: { status_kelulusan: 'Lulus' | 'Tidak Lulus'; catatan?: string },
  ): Promise<VerifikasiPengujiResponse> => {
    const db = getDummyDB();
    const reg = db.pendaftaran.find((p) => p.id === pendaftaranId);
    if (!reg) throw new ApiError(404, 'NOT_FOUND', 'Data pendaftaran tidak ditemukan.');

    const next: VerifikasiPengujiResponse = {
      pendaftaran_id: pendaftaranId,
      nim: reg.mahasiswa.nim,
      nama_mahasiswa: reg.mahasiswa.nama,
      jenis_program: reg.jenis_program,
      id_dosen_penguji: reg.dosen_penguji?.id ?? null,
      nama_dosen_penguji: reg.dosen_penguji?.nama ?? null,
      status_kelulusan: body.status_kelulusan,
      catatan: body.catatan || '',
      tanggal_verifikasi: new Date().toISOString(),
      nilai_akhir: reg.nilai_akhir ?? null,
      grade_huruf: reg.grade_huruf ?? null,
      can_verify: true,
    };

    const idx = db.verifikasiPenguji.findIndex((v) => v.pendaftaran_id === pendaftaranId);
    if (idx >= 0) db.verifikasiPenguji[idx] = next;
    else db.verifikasiPenguji.push(next);
    saveDummyDB(db);
    return next;
  },

  admin: {
    listInstrumen: async (jenisProgram?: JenisProgram) => {
      const db = getDummyDB();
      const filtered = jenisProgram
        ? db.instrumen.filter((i) => i.jenis_program === jenisProgram)
        : db.instrumen;
      return paginate([...filtered]);
    },

    getRingkasanBobot: async (jenisProgram?: JenisProgram) => {
      const db = getDummyDB();
      const filtered = jenisProgram
        ? db.instrumen.filter((i) => i.jenis_program === jenisProgram)
        : db.instrumen;
      const totalBobot = filtered.reduce((acc, i) => acc + i.bobot, 0);
      return { total_bobot: totalBobot, jumlah_aspek: filtered.length };
    },

    createInstrumen: async (body: Omit<InstrumenPenilaian, 'id'>): Promise<InstrumenPenilaian> => {
      const db = getDummyDB();
      const created: InstrumenPenilaian = { id: nextId(db.instrumen), ...body };
      db.instrumen.push(created);
      saveDummyDB(db);
      return created;
    },

    updateInstrumen: async (
      id: number,
      body: Partial<Omit<InstrumenPenilaian, 'id'>>,
    ): Promise<InstrumenPenilaian> => {
      const db = getDummyDB();
      const idx = db.instrumen.findIndex((i) => i.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Instrumen tidak ditemukan.');
      db.instrumen[idx] = { ...db.instrumen[idx], ...body };
      saveDummyDB(db);
      return db.instrumen[idx];
    },

    deleteInstrumen: async (id: number): Promise<void> => {
      const db = getDummyDB();
      db.instrumen = db.instrumen.filter((i) => i.id !== id);
      saveDummyDB(db);
    },

    hitungNilai: async (pendaftaranId: number) => {
      const db = getDummyDB();
      const idx = db.pendaftaran.findIndex((p) => p.id === pendaftaranId);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Data pendaftaran tidak ditemukan.');

      const reg = db.pendaftaran[idx];
      const instrumen = db.instrumen.filter((i) => i.jenis_program === reg.jenis_program);
      const entries = db.nilai.filter((n) => n.pendaftaran_id === pendaftaranId);

      let totalBobot = 0;
      let totalSkor = 0;
      entries.forEach((e) => {
        const inst = instrumen.find((i) => i.id === e.id_instrumen);
        const bobot = inst?.bobot ?? 0;
        totalBobot += bobot;
        totalSkor += e.nilai * bobot;
      });

      const nilaiAkhir = totalBobot > 0 ? Math.round((totalSkor / totalBobot) * 100) / 100 : null;
      const gradeHuruf = computeGrade(nilaiAkhir);
      db.pendaftaran[idx] = {
        ...reg,
        nilai_akhir: nilaiAkhir,
        grade_huruf: gradeHuruf,
        updated_at: new Date().toISOString(),
      };
      saveDummyDB(db);
      return { pendaftaran_id: pendaftaranId, nilai_akhir: nilaiAkhir, grade_huruf: gradeHuruf };
    },
  },
};
