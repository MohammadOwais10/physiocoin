import { api } from '@/lib/api';
import type {
  GetDirectReferralsResponse,
  UpdatePlacementPayload,
  UpdatePlacementResponse,
} from '@/types/backend';

export const binaryService = {
  getTree: () => api.get('/binary/tree').then((r) => r.data),
  getTeam: () => api.get('/binary/team').then((r) => r.data),
  getMatchingStatus: () => api.get<{ success: boolean; data: import('@/types/backend').BinaryMatchingStatus }>('/binary/matching-status').then((r) => r.data),
  getPairHistory: (page = 1, limit = 20) =>
    api.get('/binary/pair-history', { params: { page, limit } }).then((r) => r.data),
  getTeamMembers: (page = 1, limit = 20) =>
    api.get('/binary/team-members', { params: { page, limit } }).then((r) => r.data),
  getTreeStats: () => api.get('/binary/tree-stats').then((r) => r.data),
  getDashboard: () => api.get('/binary/dashboard').then((r) => r.data),
  
  // New binary tree management APIs
  getDirectReferralsWithPositions: (): Promise<GetDirectReferralsResponse> =>
    api.get('/binary/direct-referrals').then((r) => r.data),
  
  updateReferralPlacement: (payload: UpdatePlacementPayload): Promise<UpdatePlacementResponse> =>
    api.put('/binary/update-placement', payload).then((r) => r.data),
};
