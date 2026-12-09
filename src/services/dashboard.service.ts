import type {
  DashboardAdminMagangResponse,
  DashboardStatsResponse,
} from '../types/api';
import { apiFetch } from './api';

export const dashboardService = {
  getStats: async (): Promise<DashboardStatsResponse> => {
    return apiFetch<DashboardStatsResponse>('/dashboard/stats', { method: 'GET' });
  },

  getAdminMagang: async (): Promise<DashboardAdminMagangResponse> => {
    return apiFetch<DashboardAdminMagangResponse>('/dashboard/magang', { method: 'GET' });
  },
};
