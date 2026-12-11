import type {
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
  MeResponse,
} from '../types/api';
import { apiFetch, tokenStorage } from './api';

type ExtendedAccountFields = {
  account_type?: string;
  assigned_program?: string;
};

let inFlightMe: Promise<MeResponse> | null = null;
let lastMeData: MeResponse | null = null;
let lastMeAt = 0;

export const authService = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    const res = await apiFetch<LoginResponse>('/auth/login', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });

    inFlightMe = null;
    lastMeData = null;
    lastMeAt = 0;

    tokenStorage.setTokens(res.token, res.refresh_token);
    tokenStorage.setUser(res.user);
    return res;
  },

  async getMe(force = false): Promise<MeResponse> {
    const now = Date.now();
    if (!force && lastMeData && now - lastMeAt < 5000) {
      return lastMeData;
    }
    if (inFlightMe) {
      return inFlightMe;
    }

    inFlightMe = (async () => {
      try {
        const me = await apiFetch<MeResponse>('/auth/me', { method: 'GET' });
        lastMeData = me;
        lastMeAt = Date.now();

        const existingProfiles = tokenStorage.getProfiles();
        if (
          me.profiles &&
          JSON.stringify(existingProfiles) !== JSON.stringify(me.profiles)
        ) {
          tokenStorage.setProfiles(me.profiles);
        }

        const existingUser = tokenStorage.getUser();
        if (existingUser) {
          const extUser = existingUser as typeof existingUser & ExtendedAccountFields;
          const extMe = me as MeResponse & ExtendedAccountFields;

          const nextAccountType = extMe.account_type ?? extUser.account_type;
          const nextAssignedProgram =
            extMe.assigned_program ?? extUser.assigned_program;

          if (
            extUser.account_type !== nextAccountType ||
            extUser.assigned_program !== nextAssignedProgram
          ) {
            const updatedUser = {
              ...existingUser,
              id: me.user_id,
              username: me.username,
              email: me.email,
              roles: me.roles,
              account_type: nextAccountType,
              assigned_program: nextAssignedProgram,
            };
            tokenStorage.setUser(updatedUser as typeof existingUser);
          }
        }

        return me;
      } finally {
        inFlightMe = null;
      }
    })();

    return inFlightMe;
  },

  async me(): Promise<MeResponse> {
    return authService.getMe();
  },

  async logout(): Promise<void> {
    const refreshToken = tokenStorage.getRefreshToken();
    inFlightMe = null;
    lastMeData = null;
    lastMeAt = 0;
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