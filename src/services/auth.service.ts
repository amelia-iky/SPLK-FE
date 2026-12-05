import { ApiError, tokenStorage } from './api';
import { getDummyDB, resetMahasiswaSimulation } from './dummyStore';
import type {
  BackendRole,
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
  MeResponse,
  UserProfiles,
} from '../types/api';

export interface DummyAccount {
  id: number;
  username: string;
  aliases: string[];
  email: string;
  password: string;
  roles: BackendRole[];
  profiles: UserProfiles;
  jabatan?: string;
  frontendRole:
    | 'admin'
    | 'operator'
    | 'mahasiswa'
    | 'pic_magang'
    | 'dosen'
    | 'dosen_kkn'
    | 'dosen_am'
    | 'guru_am';
  operatorProgram?: 'magang' | 'kkn' | 'am';
}

export const DUMMY_ACCOUNTS: DummyAccount[] = [
  // 1. ADMIN MASTER DATA (Role tersendiri)
  {
    id: 100,
    username: 'admin',
    aliases: ['admin', 'admin.master', 'superadmin'],
    email: 'admin@undiksha.ac.id',
    password: '123456',
    roles: ['admin'],
    profiles: { id_admin: 1 },
    frontendRole: 'admin',
  },
  // 2. OPERATOR MAGANG
  {
    id: 1,
    username: 'operator.magang',
    aliases: ['operator.magang', 'admin.magang'],
    email: 'operator.magang@undiksha.ac.id',
    password: '123456',
    roles: ['pegawai'],
    profiles: { id_pegawai: 1 },
    jabatan: 'Operator Magang',
    frontendRole: 'operator',
    operatorProgram: 'magang',
  },
  // 3. OPERATOR KKN
  {
    id: 2,
    username: 'operator.kkn',
    aliases: ['operator.kkn', 'admin.kkn'],
    email: 'operator.kkn@undiksha.ac.id',
    password: '123456',
    roles: ['pegawai'],
    profiles: { id_pegawai: 2 },
    jabatan: 'Operator KKN',
    frontendRole: 'operator',
    operatorProgram: 'kkn',
  },
  // 4. OPERATOR AM (ASISTENSI MENGAJAR)
  {
    id: 3,
    username: 'operator.am',
    aliases: ['operator.am', 'admin.am'],
    email: 'operator.am@undiksha.ac.id',
    password: '123456',
    roles: ['pegawai'],
    profiles: { id_pegawai: 3 },
    jabatan: 'Operator Asistensi Mengajar (AM)',
    frontendRole: 'operator',
    operatorProgram: 'am',
  },
  // 5. MAHASISWA
  {
    id: 5,
    username: 'mahasiswa',
    aliases: ['mahasiswa', 'amelia', '2215101001'],
    email: 'mahasiswa@undiksha.ac.id',
    password: '123456',
    roles: ['mahasiswa'],
    profiles: { id_mahasiswa: 1 },
    frontendRole: 'mahasiswa',
  },
  // 6. PIC MAGANG / KEJUR
  {
    id: 4,
    username: 'pic.magang',
    aliases: ['pic.magang', 'pic', 'kejur'],
    email: 'pic.magang@undiksha.ac.id',
    password: '123456',
    roles: ['pegawai'],
    profiles: { id_pegawai: 4 },
    jabatan: 'PIC Magang',
    frontendRole: 'pic_magang',
  },
  // 7. DOSEN MAGANG
  {
    id: 8,
    username: 'dosen.magang',
    aliases: ['dosen.magang', 'dosen', 'wirawan.dosen'],
    email: 'dosen.magang@undiksha.ac.id',
    password: '123456',
    roles: ['dosen'],
    profiles: { id_dosen: 1 },
    frontendRole: 'dosen',
  },
  // 8. DOSEN KKN
  {
    id: 21,
    username: 'dosen.kkn',
    aliases: ['dosen.kkn'],
    email: 'dosen.kkn@undiksha.ac.id',
    password: '123456',
    roles: ['dosen'],
    profiles: { id_dosen: 1 },
    frontendRole: 'dosen_kkn',
  },
  // 9. DOSEN AM
  {
    id: 22,
    username: 'dosen.am',
    aliases: ['dosen.am'],
    email: 'dosen.am@undiksha.ac.id',
    password: '123456',
    roles: ['dosen'],
    profiles: { id_dosen: 2 },
    frontendRole: 'dosen_am',
  },
  // 10. GURU AM (GURU PAMONG)
  {
    id: 17,
    username: 'guru.am',
    aliases: ['guru.am', 'guru', 'sekarini.guru'],
    email: 'guru.am@undiksha.ac.id',
    password: '123456',
    roles: ['pembimbing_lapangan'],
    profiles: { id_pembimbing_lapangan: 3 },
    frontendRole: 'guru_am',
  },
];

function findAccount(identifier: string): DummyAccount | null {
  const key = identifier.trim().toLowerCase();
  const preset = DUMMY_ACCOUNTS.find(
    (acc) =>
      acc.username.toLowerCase() === key ||
      acc.email.toLowerCase() === key ||
      acc.aliases.includes(key),
  );
  if (preset) return preset;

  const db = getDummyDB();
  const dynamicUser = db.users.find(
    (u) => u.username.toLowerCase() === key || u.email.toLowerCase() === key,
  );
  if (!dynamicUser) {
    const mhsOnly = db.mahasiswa.find(
      (m) =>
        m.username.toLowerCase() === key ||
        m.email.toLowerCase() === key ||
        m.nim.toLowerCase() === key,
    );
    if (!mhsOnly) return null;
    return {
      id: mhsOnly.id_user || mhsOnly.id + 100,
      username: mhsOnly.username,
      aliases: [mhsOnly.username.toLowerCase(), mhsOnly.nim.toLowerCase()],
      email: mhsOnly.email,
      password: '123456',
      roles: ['mahasiswa'],
      profiles: { id_mahasiswa: mhsOnly.id },
      frontendRole: 'mahasiswa',
    };
  }

  const mhs = db.mahasiswa.find((m) => m.id_user === dynamicUser.id);
  const peg = db.pegawai.find((p) => p.id_user === dynamicUser.id);
  const dos = db.dosen.find((d) => d.id_user === dynamicUser.id);
  const pl = db.pembimbingLapanganDetail.find((p) => p.id_user === dynamicUser.id);

  let frontendRole: DummyAccount['frontendRole'] = 'mahasiswa';
  let operatorProgram: DummyAccount['operatorProgram'];
  if (dynamicUser.roles.includes('admin')) {
    frontendRole = 'admin';
  } else if (dynamicUser.roles.includes('mahasiswa') || (mhs && !peg && !dos)) {
    frontendRole = 'mahasiswa';
  } else if (dynamicUser.roles.includes('pegawai')) {
    const j = (peg?.jabatan || '').toLowerCase();
    if (j.includes('pic') || j.includes('kejur')) {
      frontendRole = 'pic_magang';
    } else {
      frontendRole = 'operator';
      operatorProgram = j.includes('kkn') ? 'kkn' : j.includes('am') || j.includes('asistensi') ? 'am' : 'magang';
    }
  } else if (dynamicUser.roles.includes('dosen')) {
    frontendRole = 'dosen';
  } else if (dynamicUser.roles.includes('pembimbing_lapangan')) {
    frontendRole = 'guru_am';
  }

  return {
    id: dynamicUser.id,
    username: dynamicUser.username,
    aliases: [dynamicUser.username.toLowerCase()],
    email: dynamicUser.email,
    password: '123456',
    roles: dynamicUser.roles,
    profiles: {
      id_mahasiswa: mhs?.id,
      id_pegawai: peg?.id,
      id_dosen: dos?.id,
      id_pembimbing_lapangan: pl?.id,
    },
    jabatan: peg?.jabatan,
    frontendRole,
    operatorProgram,
  };
}

export const authService = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    const identifier = (payload.username || payload.email || '').trim();
    const account = findAccount(identifier);

    if (!account || payload.password !== account.password) {
      throw new ApiError(
        401,
        'INVALID_CREDENTIALS',
        'Username/email atau password salah. Gunakan password dummy: 123456',
      );
    }

    const res: LoginResponse = {
      token: `dummy-token-${account.id}-${Date.now()}`,
      refresh_token: `dummy-refresh-${account.id}-${Date.now()}`,
      expires_in: 86400,
      user: {
        id: account.id,
        username: account.username,
        email: account.email,
        roles: account.roles,
      },
    };

    if (account.roles.includes('mahasiswa')) {
      resetMahasiswaSimulation();
      localStorage.removeItem('active-program');
      localStorage.removeItem('program-readonly');
      sessionStorage.removeItem('active-program');
      sessionStorage.removeItem('program-readonly');
    }

    tokenStorage.setTokens(res.token, res.refresh_token);
    tokenStorage.setUser(res.user);
    tokenStorage.setProfiles(account.profiles);
    return res;
  },

  async getMe(): Promise<MeResponse> {
    const user = tokenStorage.getUser();
    if (!user) {
      throw new ApiError(401, 'UNAUTHORIZED', 'Sesi login tidak ditemukan.');
    }
    const storedProfiles = tokenStorage.getProfiles();
    const account = findAccount(user.username || user.email);
    const profiles = storedProfiles ?? account?.profiles ?? {};
    tokenStorage.setProfiles(profiles);

    return {
      user_id: user.id,
      username: user.username,
      email: user.email,
      roles: user.roles,
      profiles,
    };
  },

  async me(): Promise<MeResponse> {
    return authService.getMe();
  },

  async logout(): Promise<void> {
    const user = tokenStorage.getUser();
    const role = localStorage.getItem('user-role') || sessionStorage.getItem('user-role');
    if (user?.roles.includes('mahasiswa') || role === 'mahasiswa') {
      resetMahasiswaSimulation();
    }
    tokenStorage.clearAll();
  },

  async changePassword(_payload: ChangePasswordRequest): Promise<{ message: string }> {
    return { message: 'Password berhasil diperbarui (simulasi lokal).' };
  },
};
