'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2, CheckCircle, XCircle, AlertTriangle, Clock, DollarSign, CheckCircle2, TrendingDown, Wallet, Coins, Copy, Check } from 'lucide-react';
import { cn } from '@/lib';
import { withdrawService } from '@/services/withdraw.service';
import { adminService } from '@/services/admin.service';
import { getApiError } from '@/lib/api';
import type { AdminWithdrawalItem } from '@/types/backend';
import { format } from 'date-fns';
import { useAppKitAccount, useAppKit, useAppKitProvider } from '@reown/appkit/react';
import { useWriteContract, useWaitForTransactionReceipt, useChainId } from 'wagmi';
import { parseUnits } from 'viem';
import { bsc, bscTestnet } from '@reown/appkit/networks';

const STATUS_COLOR: Record<string, string> = {
  pending:    'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
  approved:   'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
  rejected:   'text-red-400 bg-red-400/10 border-red-400/30',
  processing: 'text-blue-400 bg-blue-400/10 border-blue-400/30',
  completed:  'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
};

// ── env ─────────────────────────────────────────────────────────────────────
const USDT_CONTRACT = (process.env.NEXT_PUBLIC_USDT_CONTRACT ||
  '0x1F71139BACbf9Ab15d239342f7783C69951736f7') as `0x${string}`;

// Minimal ERC-20 ABI — only transfer
const ERC20_ABI = [
  {
    name: 'transfer',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to',     type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
] as const;

function CopyHash({ hash }: { hash: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(hash).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <div className="flex items-center gap-1.5 font-mono text-xs text-gray-400">
      <span className="truncate max-w-[120px]">{hash.slice(0, 8)}…{hash.slice(-6)}</span>
      <button
        onClick={copy}
        title="Copy tx hash"
        className="shrink-0 text-gray-500 hover:text-emerald-400 transition-colors"
      >
        {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
      </button>
    </div>
  );
}

export default function AdminWithdrawalsView() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'pending' | 'all'>('pending');
  const [allPage, setAllPage] = useState(1);
  const PAGE_SIZE = 20;

  // Wallet connection
  const { address, isConnected } = useAppKitAccount();
  const { open } = useAppKit();
  const { walletProvider } = useAppKitProvider<{
    request: (args: { method: string; params?: unknown }) => Promise<unknown>
  }>('eip155');
  const chainId = useChainId();
  const networkName = chainId === bscTestnet.id
    ? 'BSC Testnet'
    : chainId === bsc.id
    ? 'BSC Mainnet'
    : `Chain ${chainId}`;

  // Rejection dialog state
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Approval dialog state
  const [approveTarget, setApproveTarget] = useState<AdminWithdrawalItem | null>(null);

  // Pending withdrawals from /withdraw/pending
  const { data: pendingRes, isLoading: pendingLoading, error: pendingError } = useQuery({
    queryKey: ['admin', 'withdrawals', 'pending'],
    queryFn: () => withdrawService.getPending(),
    staleTime: 30_000,
    retry: 1,
    enabled: tab === 'pending',
  });

  // All withdrawals — fetch everything at once (backend paginate() bug: totalPages always 1)
  const { data: allRes, isLoading: allLoading, error: allError } = useQuery({
    queryKey: ['admin', 'withdrawals', 'all'],
    queryFn: () => adminService.getWithdrawals(1, 10000),
    staleTime: 30_000,
    retry: 1,
    enabled: tab === 'all',
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin', 'withdrawals'] });
    qc.invalidateQueries({ queryKey: ['withdraw'] });
  };

  const approveMutation = useMutation({
    mutationFn: ({ id, txHash }: { id: string; txHash: string }) =>
      withdrawService.approve(id, txHash),
    onSuccess: (res) => {
      toast.success(res.message || 'Withdrawal approved');
      setApproveTarget(null);
      invalidate();
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  // ── wagmi: write USDT transfer ──────────────────────────────────────────────
  const {
    writeContract,
    data: txHashFromWrite,
    isPending: isSending,
    reset: resetWrite,
    error: writeError,
  } = useWriteContract();

  // Wait for on-chain confirmation
  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
    data: receipt,
  } = useWaitForTransactionReceipt({
    hash: txHashFromWrite,
    confirmations: 1,
  });

  // Auto-submit to backend after tx confirms
  useEffect(() => {
    if (isConfirmed && receipt && approveTarget && address) {
      approveMutation.mutate({
        id: approveTarget._id,
        txHash: receipt.transactionHash,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConfirmed]);

  // Show write errors
  useEffect(() => {
    if (writeError) {
      const msg = (writeError as unknown as { shortMessage?: string }).shortMessage || writeError.message || 'Transaction failed';
      toast.error(msg);
    }
  }, [writeError]);

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      withdrawService.reject(id, reason),
    onSuccess: (res) => {
      toast.success(res.message || 'Withdrawal rejected');
      setRejectTarget(null);
      setRejectReason('');
      invalidate();
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const pendingList = (pendingRes?.data ?? []) as AdminWithdrawalItem[];
  const allListFull = (allRes?.data ?? []).filter((item: AdminWithdrawalItem) => item.withdrawalType === "USDT") as AdminWithdrawalItem[];
  const allTotalPages = Math.ceil(allListFull.length / PAGE_SIZE) || 1;
  const allList = allListFull.slice((allPage - 1) * PAGE_SIZE, allPage * PAGE_SIZE);

  const isLoading = tab === 'pending' ? pendingLoading : allLoading;
  const error = tab === 'pending' ? pendingError : allError;
  const withdrawals = tab === 'pending' ? pendingList : allList;




  const getUserLabel = (item: AdminWithdrawalItem) => {
    const u = item.userId;
    if (typeof u === 'object' && u !== null) {
      const name = [u.firstName, u.lastName].filter(Boolean).join(' ');
      return name || u.email;
    }
    return String(u);
  };

  // ── handlers ────────────────────────────────────────────────────────────────
  const handleApprove = (withdrawal: AdminWithdrawalItem) => {
    if (!isConnected || !address) {
      open();
      return;
    }
    setApproveTarget(withdrawal);
    resetWrite();
  };

  const handleSendUSDT = async () => {
    if (!approveTarget) return;

    const amount = approveTarget.amount ?? 0;
    if (amount <= 0) {
      toast.error('Invalid amount');
      return;
    }

    // Register USDT token with the wallet so Reown decodes the transfer
    if (walletProvider) {
      try {
        await walletProvider.request({
          method: 'wallet_watchAsset',
          params: {
            type: 'ERC20',
            options: {
              address: USDT_CONTRACT,
              symbol: 'USDT',
              decimals: 18,
            },
          } as never,
        });
      } catch {
        // Some wallets don't support wallet_watchAsset — safe to ignore
      }
    }

    // BSC USDT has 18 decimals
    const amountWei = parseUnits(amount.toString(), 18);

    writeContract({
      address: USDT_CONTRACT,
      abi: ERC20_ABI,
      functionName: 'transfer',
      args: [approveTarget.walletAddress as `0x${string}`, amountWei],
    });
  };

  const closeApproveModal = () => {
    if (isSending || isConfirming || approveMutation.isPending) return;
    setApproveTarget(null);
    resetWrite();
  };

  // ── derived state ───────────────────────────────────────────────────────────
  const isProcessing = isSending || isConfirming || approveMutation.isPending;

  const statusLabel = isSending
    ? 'Waiting for wallet approval…'
    : isConfirming
    ? 'Confirming on-chain…'
    : approveMutation.isPending
    ? 'Approving withdrawal…'
    : null;

  const totalPending = pendingList.length;
  const pendingAmount = pendingList.reduce((s, w) => s + (w.amount ?? 0), 0);
  const approvedAll = allListFull.filter((w) => w.status === 'approved' || w.status === 'completed');
  const approvedAmount = approvedAll.reduce((s, w) => s + (w.amount ?? 0), 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Withdrawals</h1>
        <p className="text-sm text-gray-400 mt-0.5">Review and process withdrawal requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Pending',          value: totalPending.toLocaleString(),          icon: <Clock size={15} />,        color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
          { label: 'Pending Amount',   value: `$${pendingAmount.toLocaleString()}`,   icon: <DollarSign size={15} />,   color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
          { label: 'Approved',         value: approvedAll.length.toLocaleString(),    icon: <CheckCircle2 size={15} />, color: 'text-emerald-400',bg: 'bg-emerald-500/10'},
          { label: 'Approved Amount',  value: `$${approvedAmount.toLocaleString()}`,  icon: <TrendingDown size={15} />, color: 'text-emerald-400',bg: 'bg-emerald-500/10'},
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-emerald-500/15 bg-surface-card p-4 flex items-center gap-3">
            <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${s.bg} ${s.color}`}>{s.icon}</div>
            <div>
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className="text-lg font-bold text-white">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-emerald-500/20">
        {(['pending', 'all'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-4 py-2 text-sm font-medium capitalize transition-colors border-b-2 -mb-px',
              tab === t
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-gray-400 hover:text-white',
            )}
          >
            {t === 'pending' ? `Pending (${pendingList.length})` : 'All'}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl border border-emerald-500/20 bg-surface-card overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-emerald-400" size={28} />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center py-16 gap-2 text-red-400">
            <AlertTriangle size={24} />
            <p className="text-sm">{getApiError(error)}</p>
          </div>
        ) : withdrawals.length === 0 ? (
          <div className="text-center text-gray-500 py-16">
            {tab === 'pending' ? 'No pending withdrawals.' : 'No withdrawals found.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead className="border-b border-emerald-500/20 text-gray-400 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">User</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-left">Wallet</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  {tab === 'all' && <th className="px-4 py-3 text-left">Tx Hash</th>}
                  <th className="px-4 py-3 text-right">Requested</th>
                  {tab === 'pending' && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {withdrawals.map((w) => (
                  <tr key={w._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 text-gray-300 text-sm">{getUserLabel(w)}</td>
                    <td className="px-4 py-3 text-right text-white font-semibold">
                      ${(w.amount ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-400 max-w-[160px] truncate">
                      {w.walletAddress}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={cn(
                          'inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize',
                          STATUS_COLOR[w.status] ?? STATUS_COLOR.pending,
                        )}
                      >
                        {w.status}
                      </span>
                    </td>
                    {tab === 'all' && (
                      <td className="px-4 py-3">
                        {w.txHash ? <CopyHash hash={w.txHash} /> : <span className="text-gray-600 text-xs">—</span>}
                      </td>
                    )}
                    <td className="px-4 py-3 text-right text-gray-400 text-xs">
                      {w.createdAt ? format(new Date(w.createdAt), 'MMM d, yyyy') : '—'}
                    </td>
                    {tab === 'pending' && (
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleApprove(w)}
                            disabled={approveMutation.isPending || isProcessing}
                            className="flex items-center gap-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs text-emerald-400 hover:bg-emerald-500/20 transition disabled:opacity-50"
                          >
                            {(approveMutation.isPending || isProcessing) ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : (
                              <CheckCircle size={12} />
                            )}
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              setRejectTarget(w._id);
                              setRejectReason('');
                            }}
                            className="flex items-center gap-1 rounded-lg bg-red-500/10 border border-red-500/30 px-3 py-1 text-xs text-red-400 hover:bg-red-500/20 transition"
                          >
                            <XCircle size={12} />
                            Reject
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* All tab pagination */}
      {tab === 'all' && allTotalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setAllPage((p) => Math.max(1, p - 1))}
            disabled={allPage === 1}
            className="rounded-lg border border-emerald-500/30 px-3 py-1.5 text-xs text-gray-300 hover:text-white disabled:opacity-40 transition"
          >
            ← Prev
          </button>
          <span className="text-xs text-gray-400">
            Page {allPage} of {allTotalPages}
          </span>
          <button
            onClick={() => setAllPage((p) => Math.min(allTotalPages, p + 1))}
            disabled={allPage === allTotalPages}
            className="rounded-lg border border-emerald-500/30 px-3 py-1.5 text-xs text-gray-300 hover:text-white disabled:opacity-40 transition"
          >
            Next →
          </button>
        </div>
      )}

      {/* Rejection reason dialog */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-red-500/20 bg-surface-card p-6 shadow-2xl">
            <h2 className="text-base font-semibold text-white mb-2 flex items-center gap-2">
              <XCircle size={16} className="text-red-400" /> Reject Withdrawal
            </h2>
            <p className="text-xs text-gray-400 mb-4">
              Optionally provide a reason. The user&apos;s balance will be refunded.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Reason (optional)"
              rows={3}
              className="w-full rounded-lg border border-red-500/30 bg-white/5 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-red-500 resize-none"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setRejectTarget(null)}
                className="flex-1 rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-300 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                onClick={() => rejectMutation.mutate({ id: rejectTarget, reason: rejectReason })}
                disabled={rejectMutation.isPending}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-red-600 hover:bg-red-500 px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60"
              >
                {rejectMutation.isPending && <Loader2 size={14} className="animate-spin" />}
                Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approval payment dialog */}
      {approveTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-emerald-500/30 bg-[#0f1a14] shadow-2xl">
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-emerald-500/20 px-6 py-4">
              <div className="flex items-center gap-2">
                <Wallet className="text-emerald-400" size={20} />
                <div>
                  <h3 className="font-bold text-white">Approve Withdrawal</h3>
                  <p className="text-xs text-gray-400">
                    Send USDT to user wallet and get transaction hash
                  </p>
                </div>
              </div>
              <button
                onClick={closeApproveModal}
                disabled={isProcessing}
                className="text-gray-500 hover:text-white transition disabled:opacity-40"
              >
                <XCircle size={20} />
              </button>
            </div>

            {/* Modal body */}
            <div className="px-6 py-5 space-y-4">
              {/* User info */}
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs space-y-2">
                <p className="font-semibold text-emerald-400 mb-1">Withdrawal Details</p>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-400 shrink-0">User:</span>
                  <span className="text-white break-all text-right">{getUserLabel(approveTarget)}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-400 shrink-0">Amount:</span>
                  <span className="text-white font-semibold">${(approveTarget.amount ?? 0).toLocaleString()} USDT</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-400 shrink-0">To (user wallet):</span>
                  <span className="font-mono text-white break-all text-right">{approveTarget.walletAddress}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Network:</span>
                  <span className="text-white">{networkName}</span>
                </div>
              </div>

              {/* Token contract info */}
              <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3 text-xs text-gray-300 space-y-1">
                <p className="font-semibold text-yellow-400 mb-1">Transaction details</p>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-400 shrink-0">Token contract:</span>
                  <span className="font-mono text-white break-all text-right">{USDT_CONTRACT}</span>
                </div>
              </div>

              {/* Status indicator */}
              {statusLabel && (
                <div className="flex items-center gap-2 text-sm text-emerald-400">
                  <Loader2 size={14} className="animate-spin" />
                  {statusLabel}
                </div>
              )}

              {/* Success state */}
              {isConfirmed && !approveMutation.isPending && (
                <div className="flex items-center gap-2 text-sm text-emerald-400">
                  <CheckCircle2 size={14} />
                  Transaction confirmed! Approving withdrawal…
                </div>
              )}

              {/* Send button */}
              <button
                onClick={handleSendUSDT}
                disabled={isProcessing}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-700 py-3 text-sm font-semibold text-white transition disabled:opacity-50 hover:opacity-90"
              >
                {isProcessing
                  ? <Loader2 size={14} className="animate-spin" />
                  : <Coins size={14} />
                }
                {isProcessing ? 'Processing…' : 'Send USDT & Approve'}
              </button>

              <p className="text-center text-xs text-gray-500">
                Your wallet will open to confirm the transaction. After on-chain confirmation, the withdrawal will be approved automatically.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
