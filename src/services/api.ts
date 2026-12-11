import type {
  ApiErrorResponse,
  ApiResponse,
  MeResponse,
  PaginatedResponse,
  PaginationMeta,
  UserSummary,
} from '../types/api';
import { getUniversalDummyList } from './hybrid';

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
const DEFAULT_API_BASE_URL = 'http://localhost:8080/api/v1';

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL as string | undefined;
  const raw = configured && configured.trim() ? configured.trim() : DEFAULT_API_BASE_URL;
  return raw.replace(/\/+$/, '');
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

function buildUrl(path: string, params?: RequestOptions['params']): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base = getApiBaseUrl();
  const url = new URL(`${base}${normalizedPath}`, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return null;

  refreshPromise = (async () => {
    try {
      const response = await fetch(buildUrl('/auth/refresh'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!response.ok) return null;
      const json = (await response.json()) as ApiResponse<{
        token: string;
        refresh_token: string;
      }>;
      if (!json?.data?.token || !json?.data?.refresh_token) return null;
      tokenStorage.setTokens(json.data.token, json.data.refresh_token);
      return json.data.token;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  let code = `HTTP_${response.status}`;
  let message = response.statusText || 'Terjadi kesalahan pada server.';
  let details: unknown;
  try {
    const payload = (await response.json()) as Partial<ApiErrorResponse>;
    if (payload?.error) {
      code = payload.error.code || code;
      message = payload.error.message || message;
      details = payload.error.details;
    }
  } catch {
    // Abaikan jika body bukan JSON
  }
  return new ApiError(response.status, code, message, details);
}

async function performFetch(
  path: string,
  options: RequestOptions = {},
  hasRetried = false,
): Promise<Response> {
  const { body, params, skipAuth = false, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  let serializedBody: BodyInit | undefined;
  if (body !== undefined && body !== null) {
    if (isFormData || typeof body === 'string' || body instanceof Blob) {
      serializedBody = body as BodyInit;
    } else {
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      serializedBody = JSON.stringify(body);
    }
  }

  if (!skipAuth) {
    const token = tokenStorage.getAccessToken();
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(buildUrl(path, params), {
    ...rest,
    headers,
    body: serializedBody,
  });

  if (response.status === 401 && !skipAuth && !hasRetried) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return performFetch(path, options, true);
    }
    tokenStorage.clearAll();
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return response;
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const response = await performFetch(path, options);
  if (response.status === 204) {
    return undefined as T;
  }
  const text = await response.text();
  if (!text) {
    return undefined as T;
  }
  const parsed = JSON.parse(text) as ApiResponse<T> | T;
  if (parsed && typeof parsed === 'object' && 'data' in parsed) {
    return (parsed as ApiResponse<T>).data;
  }
  return parsed as T;
}

let currentDummyFallback: { active: boolean; reason?: string } = { active: false };

export function getDummyFallbackStatus(): { active: boolean; reason?: string } {
  return currentDummyFallback;
}

export function setDummyFallbackStatus(active: boolean, reason?: string): void {
  currentDummyFallback = { active, reason };
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('api:dummy-status', { detail: { active, reason } }),
  );
}

export async function apiFetchList<T>(
  path: string,
  options: RequestOptions = {},
): Promise<{ data: T[]; meta?: PaginationMeta }> {
  const isPendaftaranPage =
    typeof window !== 'undefined' &&
    window.location.pathname.toLowerCase().includes('/pendaftaran-program');

  try {
    const response = await performFetch(path, options);
    const parsed = (await response.json()) as PaginatedResponse<T> | { data?: T[]; meta?: PaginationMeta };
    const data = Array.isArray(parsed?.data) ? parsed.data : [];
    if (data.length > 0) {
      setDummyFallbackStatus(false);
      return { data, meta: parsed?.meta };
    }
    if (!isPendaftaranPage) {
      const fallback = getUniversalDummyList(path, options.params) as T[];
      if (fallback.length > 0) {
        setDummyFallbackStatus(
          true,
          'Menampilkan data contoh FE karena endpoint/data di BE masih kosong (0 record).',
        );
        return {
          data: fallback,
          meta: { page: 1, limit: fallback.length, total: fallback.length, total_pages: 1 },
        };
      }
    }
    return { data, meta: parsed?.meta };
  } catch (err) {
    if (
      !isPendaftaranPage &&
      err instanceof ApiError &&
      (err.status === 403 || err.status === 404)
    ) {
      const fallback = getUniversalDummyList(path, options.params) as T[];
      if (fallback.length > 0) {
        setDummyFallbackStatus(
          true,
          'Menampilkan data contoh FE karena endpoint/data di BE belum tersedia (403/404).',
        );
        return {
          data: fallback,
          meta: { page: 1, limit: fallback.length, total: fallback.length, total_pages: 1 },
        };
      }
    }
    throw err;
  }
}

export async function apiDownload(path: string, fallbackFilename = 'dokumen'): Promise<void> {
  const response = await performFetch(path, { method: 'GET' });
  const blob = await response.blob();
  const disposition = response.headers.get('Content-Disposition') || '';
  const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^";\n]+)"?/i);
  const filename = match?.[1] ? decodeURIComponent(match[1]) : fallbackFilename;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
