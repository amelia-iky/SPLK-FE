import { ApiError, apiFetch, apiFetchList } from './api';
import { getDummyDB, paginate } from './dummyStore';
import type { LogAktivitasItem } from '../types/api';

export interface LogAktivitasQuery {
  id_user?: number;
  action?: string;
  status?: boolean;
  search?: string;
  start_date?: string;
  end_date?: string;
  page?: number;
  limit?: number;
}

export const logaktivitasService = {
  list: async (params?: LogAktivitasQuery) => {
    try {
      return await apiFetchList<LogAktivitasItem>('/log-aktivitas', {
        params: {
          id_user: params?.id_user,
          action: params?.action,
          status: params?.status,
          search: params?.search,
          start_date: params?.start_date,
          end_date: params?.end_date,
          page: params?.page,
          limit: params?.limit,
        },
      });
    } catch {
      let list = [...getDummyDB().logAktivitas];
      if (params?.id_user)
        list = list.filter((l) => l.id_user === params.id_user);
      if (params?.action) list = list.filter((l) => l.action === params.action);
      if (params?.status !== undefined)
        list = list.filter((l) => l.status === params.status);
      if (params?.search) {
        const s = params.search.toLowerCase();
        list = list.filter(
          (l) =>
            l.nama_user.toLowerCase().includes(s) ||
            l.action.toLowerCase().includes(s),
        );
      }
      if (params?.start_date)
        list = list.filter((l) => l.created_at >= params.start_date!);
      if (params?.end_date)
        list = list.filter((l) => l.created_at <= params.end_date!);
      return paginate(list, params?.page, params?.limit);
    }
  },

  getById: async (id: number): Promise<LogAktivitasItem> => {
    try {
      return await apiFetch<LogAktivitasItem>(`/log-aktivitas/${id}`);
    } catch {
      const item = getDummyDB().logAktivitas.find((l) => l.id === id);
      if (!item)
        throw new ApiError(404, 'NOT_FOUND', 'Log aktivitas tidak ditemukan.');
      return item;
    }
  },
};
