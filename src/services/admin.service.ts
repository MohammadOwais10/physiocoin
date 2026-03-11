import { api } from '@/lib/api';
import type {
  GetAdminDashboardResponse,
  PaginatedResponse,
  AdminUserItem,
  AdminWithdrawalItem,
  AdminTransactionItem,
} from '@/types/backend';

export const adminService = {
  getDashboard: () =>
    api.get<GetAdminDashboardResponse>('/admin/dashboard').then((r) => r.data),

  getUsers: (page = 1, limit = 20, search?: string) =>
    api
      .get<PaginatedResponse<AdminUserItem>>('/admin/users', { params: { page, limit, ...(search ? { search } : {}) } })
      .then((r) => r.data),

  getUserById: (id: string) =>
    api.get<{ success: boolean; data: unknown }>(`/admin/users/${id}`).then((r) => r.data),

  getWithdrawals: (page = 1, limit = 20, status?: string) =>
    api
      .get<PaginatedResponse<AdminWithdrawalItem>>('/admin/withdrawals', { params: { page, limit, ...(status ? { status } : {}) } })
      .then((r) => r.data),

  getTransactions: (page = 1, limit = 20) =>
    api
      .get<PaginatedResponse<AdminTransactionItem>>('/admin/transactions', { params: { page, limit } })
      .then((r) => r.data),

  getPairLogs: (userId: string) =>
    api.get<{ success: boolean; data: unknown }>(`/admin/pair-logs/${userId}`).then((r) => r.data),

  getMLMTree: (userId: string) =>
    api.get<{ success: boolean; data: unknown }>(`/admin/mlm-tree/${userId}`).then((r) => r.data),

  // Monthly distribution (routes on /api/admin/*)
  distributeMonthlyIncome: () =>
    api.post<{ success: boolean; message: string }>('/admin/distribute-monthly-income').then((r) => r.data),

  distributeMonthlyIncomeForUser: (userId: string) =>
    api.post<{ success: boolean; message: string }>(`/admin/distribute-monthly-income/${userId}`).then((r) => r.data),

  resetMonthlyEarnings: () =>
    api.post<{ success: boolean; message: string }>('/admin/reset-monthly-earnings').then((r) => r.data),
};
