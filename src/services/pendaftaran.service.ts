import type { JenisProgram, PendaftaranDetail, PendaftaranListItem } from '../types/api';
import { ApiError, tokenStorage } from './api';
import {
  getDummyDB,
  nextId,
  paginate,
  saveDummyDB,
  seedDemoAMJurnalsForPendaftaran,
  seedDemoKKNJurnalsForPendaftaran,
  seedDemoMagangJurnalsForPendaftaran,
} from './dummyStore';

export interface PendaftaranFilterParams {
  id_periode?: number;
  jenis_program?: JenisProgram;
  status?: string;
  q?: string;
  page?: number;
  limit?: number;
}

function toListItem(d: PendaftaranDetail): PendaftaranListItem {
  return {
    id: d.id,
    id_mahasiswa: d.mahasiswa.id,
    nim_mahasiswa: d.mahasiswa.nim,
    nama_mahasiswa: d.mahasiswa.nama,
    id_periode: d.periode.id,
    nama_periode: d.periode.nama,
    jenis_program: d.jenis_program,
    status: d.status,
    tanggal_daftar: d.tanggal_daftar,
    nilai_akhir: d.nilai_akhir,
    grade_huruf: d.grade_huruf,
  };
}

export const pendaftaranService = {
  create: async (idPeriode: number): Promise<PendaftaranDetail> => {
    const db = getDummyDB();
    const periode = db.periode.find((p) => p.id === idPeriode);
    if (!periode) throw new ApiError(404, 'NOT_FOUND', 'Periode tidak ditemukan.');

    const user = tokenStorage.getUser();
    const profiles = tokenStorage.getProfiles();
    const matchedMhs = user
      ? db.mahasiswa.find(
          (m) =>
            m.id_user === user.id ||
            m.username.toLowerCase() === user.username.toLowerCase() ||
            m.email.toLowerCase() === user.email.toLowerCase()
        )
      : undefined;
    const mhsId = profiles?.id_mahasiswa ?? matchedMhs?.id;
    const mhs = mhsId ? db.mahasiswa.find((m) => m.id === mhsId) : undefined;
    if (!mhs) {
      throw new ApiError(403, 'PROFILE_NOT_FOUND', 'Profil mahasiswa tidak ditemukan.');
    }

    // Untuk akun demonstrasi Amelia (id_mahasiswa === 1), hubungkan data penempatan
    // dan seed jurnal harian sesuai program yang didaftarkan.
    const isDemoAmelia = mhs.id === 1;
    const isDemoAmeliaKKN = isDemoAmelia && periode.jenis_program === 'kkn';
    const isDemoAmeliaMagang = isDemoAmelia && periode.jenis_program === 'magang';
    const isDemoAmeliaAM = isDemoAmelia && periode.jenis_program === 'asistensi_mengajar';

    const demoKelompok = isDemoAmeliaKKN ? db.kknKelompok.find((k) => k.id === 1) : undefined;
    const demoTempatId = isDemoAmeliaKKN ? 4 : isDemoAmeliaAM ? 6 : null;
    const demoTempat = demoTempatId
      ? db.tempatProgram.find((t) => t.id === demoTempatId)
      : undefined;
    const demoDosenId = isDemoAmeliaKKN ? 1 : isDemoAmeliaAM ? 2 : null;
    const demoDosen = demoDosenId ? db.dosen.find((d) => d.id === demoDosenId) : undefined;
    const demoPenguji = undefined;
    const demoPlId = isDemoAmeliaKKN ? 4 : isDemoAmeliaAM ? 6 : null;
    const demoPl = demoPlId ? db.pembimbingLapangan.find((p) => p.id === demoPlId) : undefined;

    const existingSameProgramIdx = db.pendaftaran.findIndex(
      (p) =>
        p.mahasiswa.id === mhs.id &&
        p.jenis_program === periode.jenis_program &&
        p.status !== 'ditolak'
    );

    if (existingSameProgramIdx >= 0) {
      const existing = db.pendaftaran[existingSameProgramIdx];
      if (existing.status !== 'selesai') {
        throw new ApiError(
          400,
          'ALREADY_REGISTERED',
          'Kamu sudah terdaftar pada program yang sedang berlangsung.'
        );
      }

      const now = new Date().toISOString();
      const updated: PendaftaranDetail = {
        ...existing,
        periode: {
          id: periode.id,
          nama: periode.nama,
          jenis_program: periode.jenis_program,
          tahun_semester: periode.tahun_semester,
          status: periode.status,
        },
        status: 'berjalan',
        tanggal_daftar: now,
        tanggal_mulai_aktif: periode.tanggal_mulai,
        tanggal_selesai_aktif: periode.tanggal_selesai,
        nilai_akhir: null,
        grade_huruf: null,
        ...(periode.jenis_program === 'magang'
          ? {
              tempat_program: null,
              dosen_pembimbing: null,
              dosen_penguji: null,
              pembimbing_lapangan: null,
              kelompok_kkn: null,
              kesiapan: {
                siap: false,
                catatan: ['Menunggu penempatan tempat magang dan mentor lapangan'],
              },
            }
          : {}),
        updated_at: now,
      };
      db.pendaftaran[existingSameProgramIdx] = updated;
      if (isDemoAmeliaKKN) {
        seedDemoKKNJurnalsForPendaftaran(db, updated.id);
      } else if (isDemoAmeliaMagang) {
        seedDemoMagangJurnalsForPendaftaran(db, updated.id);
      } else if (isDemoAmeliaAM) {
        seedDemoAMJurnalsForPendaftaran(db, updated.id);
      }
      saveDummyDB(db);
      return updated;
    }

    const created: PendaftaranDetail = {
      id: nextId(db.pendaftaran),
      mahasiswa: {
        id: mhs.id,
        nim: mhs.nim,
        nama: mhs.nama,
        angkatan: mhs.angkatan,
        prodi: mhs.nama_prodi || 'S1 Sistem Informasi',
      },
      periode: {
        id: periode.id,
        nama: periode.nama,
        jenis_program: periode.jenis_program,
        tahun_semester: periode.tahun_semester,
        status: periode.status,
      },
      jenis_program: periode.jenis_program,
      status: 'berjalan',
      tanggal_daftar: new Date().toISOString(),
      tanggal_mulai_aktif: periode.tanggal_mulai,
      tanggal_selesai_aktif: periode.tanggal_selesai,
      nilai_akhir: null,
      grade_huruf: null,
      sks_diakui: periode.jenis_program === 'kkn' ? 4 : 20,
      tempat_program: demoTempat
        ? {
            id: demoTempat.id,
            nama: demoTempat.nama,
            jenis_program: demoTempat.jenis_program,
            alamat: demoTempat.alamat,
          }
        : null,
      dosen_pembimbing: demoDosen
        ? { id: demoDosen.id, nip: demoDosen.nip, nama: demoDosen.nama }
        : null,
      dosen_penguji: demoPenguji
        ? { id: demoPenguji.id, nip: demoPenguji.nip, nama: demoPenguji.nama }
        : null,
      pembimbing_lapangan: demoPl
        ? { id: demoPl.id, nama: demoPl.nama, jenis: demoPl.jenis || 'mentor' }
        : null,
      kelompok_kkn: demoKelompok
        ? { id: demoKelompok.id, nama_kelompok: demoKelompok.nama_kelompok }
        : null,
      kesiapan:
        isDemoAmeliaKKN || isDemoAmeliaAM
          ? { siap: true, catatan: [] }
          : { siap: false, catatan: ['Menunggu penempatan tempat program'] },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.pendaftaran.unshift(created);
    if (isDemoAmeliaKKN) {
      seedDemoKKNJurnalsForPendaftaran(db, created.id);
    } else if (isDemoAmeliaMagang) {
      seedDemoMagangJurnalsForPendaftaran(db, created.id);
    } else if (isDemoAmeliaAM) {
      seedDemoAMJurnalsForPendaftaran(db, created.id);
    }
    saveDummyDB(db);
    return created;
  },

  list: async (params?: PendaftaranFilterParams) => {
    const db = getDummyDB();
    let list = [...db.pendaftaran];
    const user = tokenStorage.getUser();
    const profiles = tokenStorage.getProfiles();
    const storedRole =
      typeof window !== 'undefined'
        ? localStorage.getItem('user-role') || sessionStorage.getItem('user-role')
        : null;
    const isMahasiswa = Boolean(user?.roles.includes('mahasiswa') || storedRole === 'mahasiswa');

    // Jika mahasiswa login, hanya tampilkan pendaftaran miliknya; jangan pernah tampilkan data mahasiswa lain
    if (isMahasiswa) {
      const matchedMhs = user
        ? db.mahasiswa.find(
            (m) =>
              m.id_user === user.id ||
              m.username.toLowerCase() === user.username.toLowerCase() ||
              m.email.toLowerCase() === user.email.toLowerCase()
          )
        : undefined;
      const targetMhsId = profiles?.id_mahasiswa ?? matchedMhs?.id;

      if (!targetMhsId) {
        return paginate([], params?.page, params?.limit);
      }
      list = list.filter((item) => item.mahasiswa.id === targetMhsId);
    }

    if (params?.id_periode) {
      list = list.filter((item) => item.periode.id === params.id_periode);
    }
    if (params?.jenis_program) {
      list = list.filter((item) => item.jenis_program === params.jenis_program);
    }
    if (params?.status) {
      list = list.filter((item) => item.status === params.status);
    }
    if (params?.q) {
      const q = params.q.toLowerCase();
      list = list.filter(
        (item) =>
          item.mahasiswa.nama.toLowerCase().includes(q) ||
          item.mahasiswa.nim.toLowerCase().includes(q) ||
          item.periode.nama.toLowerCase().includes(q)
      );
    }

    return paginate(list.map(toListItem), params?.page, params?.limit);
  },

  getById: async (id: number): Promise<PendaftaranDetail> => {
    const item = getDummyDB().pendaftaran.find((p) => p.id === id);
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'Data pendaftaran tidak ditemukan.');
    return item;
  },

  ajukanUlang: async (id: number): Promise<PendaftaranDetail> => {
    const db = getDummyDB();
    const idx = db.pendaftaran.findIndex((p) => p.id === id);
    if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Data pendaftaran tidak ditemukan.');
    db.pendaftaran[idx] = {
      ...db.pendaftaran[idx],
      status: 'diajukan',
      alasan_tolak: null,
      updated_at: new Date().toISOString(),
    };
    saveDummyDB(db);
    return db.pendaftaran[idx];
  },

  setPenempatanMagang: async (
    id: number,
    body: { id_tempat_program: number; id_pembimbing_lapangan: number }
  ): Promise<PendaftaranDetail> => {
    return pendaftaranService.admin.setPenempatan(id, body);
  },

  setDosenPembimbing: async (id: number, idDosen: number): Promise<PendaftaranDetail> => {
    const db = getDummyDB();
    const idx = db.pendaftaran.findIndex((p) => p.id === id);
    if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Data pendaftaran tidak ditemukan.');
    const dos = db.dosen.find((d) => d.id === idDosen);
    db.pendaftaran[idx] = {
      ...db.pendaftaran[idx],
      dosen_pembimbing: dos ? { id: dos.id, nip: dos.nip, nama: dos.nama } : null,
      updated_at: new Date().toISOString(),
    };
    saveDummyDB(db);
    return db.pendaftaran[idx];
  },

  admin: {
    setPenempatan: async (
      id: number,
      body: { id_tempat_program: number; id_pembimbing_lapangan: number }
    ): Promise<PendaftaranDetail> => {
      const db = getDummyDB();
      const idx = db.pendaftaran.findIndex((p) => p.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Data pendaftaran tidak ditemukan.');
      const tempat =
        body.id_tempat_program > 0
          ? db.tempatProgram.find((t) => t.id === body.id_tempat_program)
          : undefined;
      const pl = db.pembimbingLapangan.find((p) => p.id === body.id_pembimbing_lapangan);
      db.pendaftaran[idx] = {
        ...db.pendaftaran[idx],
        status: 'berjalan',
        tempat_program: tempat
          ? {
              id: tempat.id,
              nama: tempat.nama,
              jenis_program: tempat.jenis_program,
              alamat: tempat.alamat,
            }
          : db.pendaftaran[idx].tempat_program,
        pembimbing_lapangan: pl ? { id: pl.id, nama: pl.nama, jenis: pl.jenis || 'mentor' } : null,
        kesiapan: { siap: true, catatan: [] },
        updated_at: new Date().toISOString(),
      };
      saveDummyDB(db);
      return db.pendaftaran[idx];
    },

    setDosenPenguji: async (id: number, idDosen: number): Promise<PendaftaranDetail> => {
      const db = getDummyDB();
      const idx = db.pendaftaran.findIndex((p) => p.id === id);
      if (idx === -1) throw new ApiError(404, 'NOT_FOUND', 'Data pendaftaran tidak ditemukan.');
      const dos = db.dosen.find((d) => d.id === idDosen);
      db.pendaftaran[idx] = {
        ...db.pendaftaran[idx],
        dosen_penguji: dos ? { id: dos.id, nip: dos.nip, nama: dos.nama } : null,
        updated_at: new Date().toISOString(),
      };
      saveDummyDB(db);
      return db.pendaftaran[idx];
    },
  },
};
