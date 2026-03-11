/**
 * React Query hooks for all backend REST API data.
 * All query keys follow pattern: [resource, subResource?, page?]
 * All hooks are gated by isAuthenticated to prevent unauthenticated requests.
 */
import { useQuery } from '@tanstack/react-query';
import { walletService } from '@/services/wallet.service';
import { packageService } from '@/services/package.service';
import { binaryService } from '@/services/binary.service';
import { mlmService } from '@/services/mlm.service';
import { useAuth } from '@/context/AuthContext';

// ─── Wallet hooks ─────────────────────────────────────────────────────────────

export function useWalletBalance() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['wallet', 'balance'],
    queryFn: () => walletService.getBalance(),
    enabled: isAuthenticated,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useWalletHistory() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['wallet', 'history'],
    queryFn: () => walletService.getHistory(),
    enabled: isAuthenticated,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useMonthlyCap() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['wallet', 'monthly-cap'],
    queryFn: () => walletService.getMonthlyCap(),
    enabled: isAuthenticated,
    staleTime: 60_000,
    retry: 1,
  });
}

// ─── Package hooks ────────────────────────────────────────────────────────────

export function useMyPackage() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['package', 'my'],
    queryFn: () => packageService.getMyPackage(),
    enabled: isAuthenticated,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useAllPackages() {
  return useQuery({
    queryKey: ['packages', 'all'],
    queryFn: () => packageService.getAll(),
    staleTime: 300_000,
    retry: 1,
  });
}

// ─── Binary tree hooks ────────────────────────────────────────────────────────

export function useBinaryDashboard() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['binary', 'dashboard'],
    queryFn: () => binaryService.getDashboard(),
    enabled: isAuthenticated,
    staleTime: 30_000,
    retry: 1,
  });
}

export function useBinaryTree() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['binary', 'tree'],
    queryFn: () => binaryService.getTree(),
    enabled: isAuthenticated,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useTeamMembers(page = 1) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['binary', 'team-members', page],
    queryFn: () => binaryService.getTeamMembers(page),
    enabled: isAuthenticated,
    staleTime: 60_000,
    retry: 1,
  });
}

export function usePairHistory(page = 1) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['binary', 'pair-history', page],
    queryFn: () => binaryService.getPairHistory(page),
    enabled: isAuthenticated,
    staleTime: 30_000,
    retry: 1,
  });
}

// ─── MLM hooks ────────────────────────────────────────────────────────────────

export function useDirectReferrals() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['mlm', 'direct-referrals'],
    queryFn: () => mlmService.getDirectReferrals(),
    enabled: isAuthenticated,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useMLMLevels() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: ['mlm', 'levels'],
    queryFn: () => mlmService.getLevels(),
    enabled: isAuthenticated,
    staleTime: 60_000,
    retry: 1,
  });
}
