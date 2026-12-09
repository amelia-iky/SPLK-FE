import type {
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
  MeResponse,
} from '../types/api';
import { apiFetch, tokenStorage } from './api';

export const authService = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    const res = await apiFetch<LoginResponse>('/auth/login', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });

    tokenStorage.setTokens(res.token, res.refresh_token);
    tokenStorage.setUser(res.user);
    return res;
  },

  async getMe(): Promise<MeResponse> {
    const me = await apiFetch<MeResponse>('/auth/me', { method: 'GET' });
    if (me.profiles) {
      tokenStorage.setProfiles(me.profiles);
    }
    const existingUser = tokenStorage.getUser();
    if (
      existingUser &&
      (existingUser.account_type !== (me.account_type ?? existingUser.account_type) ||
        existingUser.assigned_program !== (me.assigned_program ?? existingUser.assigned_program))
    ) {
      tokenStorage.setUser({
        ...existingUser,
        id: me.user_id,
        username: me.username,
        email: me.email,
        roles: me.roles,
        account_type: me.account_type ?? existingUser.account_type,
        assigned_program: me.assigned_program ?? existingUser.assigned_program,
      });
    }
    return me;
  },

  async me(): Promise<MeResponse> {
    return authService.getMe();
  },

  async logout(): Promise<void> {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      if (refreshToken) {
        await apiFetch<void>('/auth/logout', {
          method: 'POST',
          body: { refresh_token: refreshToken },
        });
      }
    } finally {
      tokenStorage.clearAll();
    }
  },

  async changePassword(payload: ChangePasswordRequest): Promise<{ message: string }> {
    return apiFetch<{ message: string }>('/auth/password', {
      method: 'PUT',
      body: payload,
    });
  },
};
