import { api } from '@/lib/api';
import type { GetWithdrawHistoryResponse, WithdrawRequestPayload } from '@/types/backend';

export const withdrawService = {
  // Legacy withdrawal request (for wallet withdrawals, not staking withdrawals)
  request: (payload: WithdrawRequestPayload) =>
    api.post<{ success: boolean; message: string; data: unknown }>('/withdraw/request', payload).then((r) => r.data),

  // Legacy withdrawal history (for wallet withdrawals, not staking withdrawals)
  getHistory: () =>
    api.get<GetWithdrawHistoryResponse>('/withdraw/history').then((r) => r.data),

  // Admin
  getPending: () =>
    api.get<{ success: boolean; count: number; data: unknown[] }>('/withdraw/pending').then((r) => r.data),

  approve: (id: string, txHash: string) =>
    api.post<{ success: boolean; message: string }>(`/withdraw/approve/${id}`, { txHash }).then((r) => r.data),

  reject: (id: string, reason?: string) =>
    api.post<{ success: boolean; message: string }>(`/withdraw/reject/${id}`, { reason }).then((r) => r.data),
};

// Note: For staking-related withdrawals, use stakingService instead:
// - stakingService.createWithdrawalRequest()
// - stakingService.getWithdrawalHistory()
// - stakingService.getAvailableWithdrawal()
// - stakingService.getPendingWithdrawals() (admin)
// - stakingService.approveWithdrawal() (admin)
// - stakingService.rejectWithdrawal() (admin)
