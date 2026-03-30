import { api } from '@/lib/api';
import type {
  GetStakingSummaryResponse,
  GetStakingHistoryResponse,
  GetAvailableWithdrawalResponse,
  WithdrawalRequestPayload,
  CreateWithdrawalRequestResponse,
  GetWithdrawalHistoryParams,
  GetWithdrawalHistoryResponse,
  UpdateROIResponse,
  GetPendingWithdrawalsResponse,
  ApproveWithdrawalPayload,
  ApproveWithdrawalResponse,
  RejectWithdrawalPayload,
  RejectWithdrawalResponse,
  GetProcessedWithdrawalsParams,
  GetProcessedWithdrawalsResponse,
  GetSystemStatsResponse,
  GetPhyBalanceResponse,
} from '@/types/backend';

export const stakingService = {
  // User Staking APIs
  
  // 🎯 1. Get Staking Summary
  getSummary: () =>
    api.get<GetStakingSummaryResponse>('/staking/summary').then((r) => r.data),

  // 🎯 2. Get Staking History
  getHistory: () =>
    api.get<GetStakingHistoryResponse>('/staking/history').then((r) => r.data),

  // 🎯 3. Get Available Withdrawal
  getAvailableWithdrawal: (stakingId: string) =>
    api.get<GetAvailableWithdrawalResponse>(`/staking/${stakingId}/available-withdrawal`).then((r) => r.data),

  // 🎯 4. Create Withdrawal Request
  createWithdrawalRequest: (payload: WithdrawalRequestPayload) =>
    api.post<CreateWithdrawalRequestResponse>('/staking/withdrawal-request', payload).then((r) => r.data),

  // 🎯 5. Get Withdrawal History
  getWithdrawalHistory: (params?: GetWithdrawalHistoryParams) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    
    const query = searchParams.toString();
    const url = query ? `/staking/withdrawal-history?${query}` : '/staking/withdrawal-history';
    
    return api.get<GetWithdrawalHistoryResponse>(url).then((r) => r.data);
  },

  // 🎯 6. Update My ROI
  updateROI: () =>
    api.post<UpdateROIResponse>('/staking/update-roi').then((r) => r.data),

  // 🎯 7. Get PHY Token Balance
  getPhyBalance: () =>
    api.get<GetPhyBalanceResponse>('/staking/phy-balance').then((r) => r.data),

  // Admin Staking APIs
  
  // 🔐 8. Get Pending Withdrawals (Admin)
  getPendingWithdrawals: () =>
    api.get<GetPendingWithdrawalsResponse>('/staking/admin/pending-withdrawals').then((r) => r.data),

  // 🔐 9. Approve Withdrawal (Admin)
  approveWithdrawal: (withdrawalId: string, payload?: ApproveWithdrawalPayload) =>
    api.post<ApproveWithdrawalResponse>(`/staking/admin/approve-withdrawal/${withdrawalId}`, payload || {}).then((r) => r.data),

  // 🔐 10. Reject Withdrawal (Admin)
  rejectWithdrawal: (withdrawalId: string, payload: RejectWithdrawalPayload) =>
    api.post<RejectWithdrawalResponse>(`/staking/admin/reject-withdrawal/${withdrawalId}`, payload).then((r) => r.data),

  // 🔐 11. Get Processed Withdrawals (Admin)
  getProcessedWithdrawals: (params?: GetProcessedWithdrawalsParams) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.startDate) searchParams.append('startDate', params.startDate);
    if (params?.endDate) searchParams.append('endDate', params.endDate);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    
    const query = searchParams.toString();
    const url = query ? `/staking/admin/processed-withdrawals?${query}` : '/staking/admin/processed-withdrawals';
    
    return api.get<GetProcessedWithdrawalsResponse>(url).then((r) => r.data);
  },

  // 🔐 12. Get System Statistics (Admin)
  getSystemStats: () =>
    api.get<GetSystemStatsResponse>('/staking/admin/system-stats').then((r) => r.data),
};
