import type {
  MeResponse,
  PaginationMeta,
  UserSummary,
} from '../types/api';

const TOKEN_KEY = 'auth-token';
const REFRESH_TOKEN_KEY = 'refresh-token';
const USER_KEY = 'auth-user';
const PROFILES_KEY = 'auth-profiles';

const SESSION_MIRROR_KEYS = [
  TOKEN_KEY,
  REFRESH_TOKEN_KEY,
  USER_KEY,
  PROFILES_KEY,
  'user-role',
  'user-email',
  'user-name',
  'dosen-program',
  'admin-program',
  'operator-program',
  'active-program',
  'program-readonly',
];

function getStoredItem(key: string): string | null {
  return sessionStorage.getItem(key);
}

function setStoredItem(key: string, value: string): void {
  localStorage.removeItem(key);
  sessionStorage.setItem(key, value);
}

function removeStoredItem(key: string): void {
  localStorage.removeItem(key);
  sessionStorage.removeItem(key);
}

/**
 * Mode FE standalone (tanpa backend).
 */
export function getApiBaseUrl(): string {
  return 'local://dummy';
}

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const tokenStorage = {
  getAccessToken(): string | null {
    return getStoredItem(TOKEN_KEY);
  },
  getRefreshToken(): string | null {
    return getStoredItem(REFRESH_TOKEN_KEY);
  },
  setTokens(accessToken: string, refreshToken: string): void {
    setStoredItem(TOKEN_KEY, accessToken);
    setStoredItem(REFRESH_TOKEN_KEY, refreshToken);
  },
  getUser(): UserSummary | null {
    try {
      const raw = getStoredItem(USER_KEY);
      return raw ? (JSON.parse(raw) as UserSummary) : null;
    } catch {
      return null;
    }
  },
  setUser(user: UserSummary): void {
    setStoredItem(USER_KEY, JSON.stringify(user));
  },
  getProfiles(): MeResponse['profiles'] | null {
    try {
      const raw = getStoredItem(PROFILES_KEY);
      return raw ? (JSON.parse(raw) as MeResponse['profiles']) : null;
    } catch {
      return null;
    }
  },
  setProfiles(profiles: MeResponse['profiles']): void {
    setStoredItem(PROFILES_KEY, JSON.stringify(profiles));
  },
  syncLocalToSession(): void {
    if (typeof window === 'undefined') return;
    // Bersihkan kunci sesi lama di localStorage agar sesi tidak otomatis aktif setelah browser ditutup.
    if (!sessionStorage.getItem(TOKEN_KEY)) {
      SESSION_MIRROR_KEYS.forEach((key) => {
        localStorage.removeItem(key);
      });
    }
  },
  clearAll(): void {
    SESSION_MIRROR_KEYS.forEach(removeStoredItem);
    removeStoredItem('dosen-profile');
    removeStoredItem('dosen-magang-profile');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth:updated'));
    }
  },
};

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined | null>;
  skipAuth?: boolean;
}

export async function apiFetch<T>(
  _path: string,
  _options: RequestOptions = {},
): Promise<T> {
  throw new ApiError(501, 'STANDALONE_MODE', 'Endpoint tidak tersedia pada mode dummy standalone.');
}

export async function apiFetchList<T>(
  _path: string,
  _options: RequestOptions = {},
): Promise<{ data: T[]; meta?: PaginationMeta }> {
  return { data: [], meta: { page: 1, limit: 50, total: 0, total_pages: 1 } };
}

export async function apiDownload(_path: string, fallbackFilename = 'dokumen'): Promise<void> {
  const blob = new Blob([`Dokumen dummy: ${fallbackFilename}`], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fallbackFilename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
