import { api } from '@/lib/api';
import type {
  GetAdminDashboardResponse,
  PaginatedResponse,
  AdminUserItem,
  AdminWithdrawalItem,
  AdminTransactionItem,
  GiftItem,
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

  deleteUser: (id: string) =>
    api.delete<{ success: boolean; message: string }>(`/admin/users/${id}`).then((r) => r.data),

  suspendUser: (id: string, reason?: string) =>
    api.post<{ success: boolean; message: string }>(`/admin/users/${id}/suspend`, { reason }).then((r) => r.data),

  activateUser: (id: string) =>
    api.post<{ success: boolean; message: string }>(`/admin/users/${id}/activate`).then((r) => r.data),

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
    api.get<{ success: boolean; data: unknown }>(`/admin/mlm-tree/${userId}`, { params: { levels: 10 } }).then((r) => r.data),

  // Gift management
  sendGift: (payload: { userId: string; amount: number; giftType?: string; message?: string; adminNotes?: string }) =>
    api.post<{ success: boolean; message: string; data: { gift: GiftItem } }>('/admin/gift/send', payload).then((r) => r.data),

  getGifts: (page = 1, limit = 50) =>
    api.get<{ success: boolean; data: GiftItem[]; total: number }>('/admin/gifts', { params: { page, limit } }).then((r) => r.data),

  getUserGifts: (userId: string, page = 1, limit = 50) =>
    api.get<{ success: boolean; data: GiftItem[]; total: number }>(`/admin/gifts/user/${userId}`, { params: { page, limit } }).then((r) => r.data),

  getSentGifts: (page = 1, limit = 50) =>
    api.get<{ success: boolean; data: GiftItem[] }>('/admin/gifts/sent', { params: { page, limit } }).then((r) => r.data),

  // Monthly distribution
  distributeMonthlyIncome: () =>
    api.post<{ success: boolean; message: string }>('/admin/distribute-monthly-income').then((r) => r.data),

  distributeMonthlyIncomeForUser: (userId: string) =>
    api.post<{ success: boolean; message: string }>(`/admin/distribute-monthly-income/${userId}`).then((r) => r.data),

  resetMonthlyEarnings: () =>
    api.post<{ success: boolean; message: string }>('/admin/reset-monthly-earnings').then((r) => r.data),
};
