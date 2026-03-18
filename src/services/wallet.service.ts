import { api } from '@/lib/api';
import type { GetWalletBalanceResponse, GetWalletHistoryResponse, GiftItem } from '@/types/backend';

export const walletService = {
  getBalance: () =>
    api.get<GetWalletBalanceResponse>('/wallet/balance').then((r) => r.data),

  getHistory: () =>
    api.get<GetWalletHistoryResponse>('/wallet/history').then((r) => r.data),

  getMonthlyCap: () =>
    api.get<{ success: boolean; data: unknown }>('/wallet/monthly-cap').then((r) => r.data),

  getPairs: () =>
    api.get<{ success: boolean; data: unknown }>('/wallet/pairs').then((r) => r.data),

  getMonthlyIncome: () =>
    api.get<{ success: boolean; data: unknown }>('/wallet/monthly-income').then((r) => r.data),

  getGifts: (page = 1, limit = 50) =>
    api.get<{ success: boolean; data: GiftItem[]; total: number }>('/wallet/gifts', { params: { page, limit } }).then((r) => r.data),
};
