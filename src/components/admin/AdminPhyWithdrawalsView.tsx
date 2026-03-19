'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Loader2, AlertTriangle, ArrowDownToLine, Clock, CheckCircle2,
  XCircle, Search, Copy, Check, X, Wallet, Coins,
} from 'lucide-react';
import { phyService } from '@/services/phy.service';
import { getApiError } from '@/lib/api';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { useAppKitAccount, useAppKit, useAppKitProvider } from '@reown/appkit/react';
import { useWriteContract, useWaitForTransactionReceipt, useChainId } from 'wagmi';
import { parseUnits } from 'viem';
import { bsc, bscTestnet } from '@reown/appkit/networks';

interface PhyWithdrawalUser {
  firstName?: string;
  lastName?: string;
  email?: string;
}

interface PhyWithdrawal {
  id: string;
  _id?: string;
  userId: string | PhyWithdrawalUser;
  amount: number;
  USDValue?: number;
  withdrawalType?: string;
  walletAddress: string;
  txHash?: string;
  status: string;
  rejectionReason?: string;
  createdAt?: string;
}

function CopyText({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <div className="flex items-center gap-1.5 font-mono text-xs text-gray-400">
      <span className="truncate max-w-[120px]">{text.slice(0, 8)}…{text.slice(-6)}</span>
      <button onClick={copy} title="Copy" className="shrink-0 text-gray-500 hover:text-emerald-400 transition-colors">
        {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
      </button>
    </div>
  );
}

function resolveUser(u: PhyWithdrawal['userId']) {
  if (!u) return { name: '—', email: '—' };
  if (typeof u === 'string') return { name: '—', email: u };
  const name = [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || '—';
  return { name, email: u.email || '—' };
}

function getId(w: PhyWithdrawal) {
  return w.id ?? w._id ?? '';
}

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

type ModalState =
  | { type: 'approve'; withdrawal: PhyWithdrawal }
  | { type: 'reject';  withdrawal: PhyWithdrawal }
  | null;

type Tab = 'pending' | 'all';

export default function AdminPhyWithdrawalsView() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>('pending');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<ModalState>(null);
  const [rejectReason, setRejectReason] = useState('');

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

  // Approval dialog state
  const [approveTarget, setApproveTarget] = useState<PhyWithdrawal | null>(null);

  // GET /phy/admin/withdrawals/pending
  const pendingQuery = useQuery({
    queryKey: ['admin', 'phy-withdrawals', 'pending'],
    queryFn: () => phyService.adminGetPhyPendingWithdrawals(),
    staleTime: 20_000,
  });

  // GET /phy/admin/withdrawals?page=1&limit=100
  const allQuery = useQuery({
    queryKey: ['admin', 'phy-withdrawals', 'all'],
    queryFn: () => phyService.adminGetPhyWithdrawals(1, 100),
    staleTime: 20_000,
    enabled: tab === 'all',
  });

  // POST /phy/admin/withdrawals/approve/:id  — body: { txHash }
  const approveMutation = useMutation({
    mutationFn: ({ id, hash }: { id: string; hash: string }) =>
      phyService.adminApprovePhyWithdrawal(id, hash),
    onSuccess: () => {
      toast.success('Withdrawal approved');
      qc.invalidateQueries({ queryKey: ['admin', 'phy-withdrawals'] });
      setModal(null);
      setApproveTarget(null);
    },
    onError: (e) => toast.error(getApiError(e)),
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
        id: getId(approveTarget),
        hash: receipt.transactionHash,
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

  // POST /phy/admin/withdrawals/reject/:id  — body: { rejectionReason }
  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      phyService.adminRejectPhyWithdrawal(id, reason),
    onSuccess: () => {
      toast.success('Withdrawal rejected');
      qc.invalidateQueries({ queryKey: ['admin', 'phy-withdrawals'] });
      setModal(null);
      setRejectReason('');
    },
    onError: (e) => toast.error(getApiError(e)),
  });

  // Parse response: { success, data: { withdrawals, count } }
  const pendingList: PhyWithdrawal[] =
    pendingQuery.data?.data?.withdrawals ?? pendingQuery.data?.withdrawals ?? [];
  const allList: PhyWithdrawal[] =
    allQuery.data?.data?.withdrawals ?? allQuery.data?.withdrawals ?? [];


    console.log("allQuery",allQuery?.data)
  const activeList = tab === 'pending' ? pendingList : allList;
  const isLoading  = tab === 'pending' ? pendingQuery.isLoading : allQuery.isLoading;
  const error      = tab === 'pending' ? pendingQuery.error     : allQuery.error;

  const filtered = search
    ? activeList.filter((w) => {
        const q = search.toLowerCase();
        const u = resolveUser(w.userId);
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          w.walletAddress?.toLowerCase().includes(q)
        );
      })
    : activeList;

  const statusColor = (s: string) => {
    if (s === 'approved') return 'bg-emerald-500/10 text-emerald-400';
    if (s === 'pending')  return 'bg-yellow-500/10 text-yellow-400';
    return 'bg-red-500/10 text-red-400';
  };

  // ── handlers ────────────────────────────────────────────────────────────────
  const handleApprove = (withdrawal: PhyWithdrawal) => {
    if (!isConnected || !address) {
      open();
      return;
    }
    setApproveTarget(withdrawal);
    resetWrite();
  };

  const handleSendUSDT = async () => {
    if (!approveTarget) return;

    const amount = approveTarget.USDValue ?? 0;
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

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">PHYC Withdrawals</h1>
        <p className="text-sm text-gray-400 mt-0.5">Manage PHYC token withdrawal requests</p>
      </div>

      {/* Stats */}
      {!pendingQuery.isLoading && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { label: 'Pending',  value: pendingList.length,                                          icon: <Clock size={15} />,           color: 'text-yellow-400',  bg: 'bg-yellow-500/10'  },
            { label: 'Total',    value: allList.length || pendingList.length,                        icon: <ArrowDownToLine size={15} />, color: 'text-emerald-400',     bg: 'bg-emerald-500/10'     },
            { label: 'Approved', value: allList.filter((w) => w.status === 'approved').length || 0,  icon: <CheckCircle2 size={15} />,    color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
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
      )}

      {/* Tabs + Search */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-1 rounded-lg border border-emerald-500/20 bg-white/5 p-1">
          {(['pending', 'all'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
                tab === t ? 'bg-emerald-500/20 text-emerald-400' : 'text-gray-400 hover:text-white'
              }`}
            >
              {t === 'pending' ? `Pending (${pendingList.length})` : 'All'}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user or address…"
            className="pl-8 pr-4 py-2 rounded-lg border border-emerald-500/30 bg-white/5 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500 w-64"
          />
        </div>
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
        ) : filtered.length === 0 ? (
          <div className="text-center text-gray-500 py-16">
            {search ? `No withdrawals matching "${search}"` : `No ${tab === 'pending' ? 'pending ' : ''}withdrawals.`}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead className="border-b border-emerald-500/20 text-gray-400 text-xs uppercase bg-emerald-800/10">
                <tr>
                  <th className="px-4 py-4 text-left">User</th>
                  <th className="px-4 py-4 text-right">PHYC</th>
                  <th className="px-4 py-4 text-right">USD</th>
                  <th className="px-4 py-4 text-center">Type</th>
                  <th className="px-4 py-4 text-left">Wallet Address</th>
                  {tab === 'all' && <th className="px-4 py-4 text-left">Tx Hash</th>}
                  <th className="px-4 py-4 text-center">Status</th>
                  <th className="px-4 py-4 text-right">Date</th>
                  {tab === 'pending' && <th className="px-4 py-4 text-center">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {filtered.map((w) => {
                  const u   = resolveUser(w.userId);
                  const wid = getId(w);
                  return (
                    <tr key={wid} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-white">{u.name}</p>
                        <p className="text-gray-500 text-xs">{u.email}</p>
                      </td>
                      <td className="px-4 py-3 text-right text-white font-medium">
                        {w.amount?.toLocaleString(undefined, { maximumFractionDigits: 6 })}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-400 text-xs">
                        {w.USDValue != null ? `$${w.USDValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : '—'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize bg-sky-500/10 text-sky-400">
                          {w.withdrawalType ?? '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {w.walletAddress ? <CopyText text={w.walletAddress} /> : <span className="text-gray-600 text-xs">—</span>}
                      </td>
                      {tab === 'all' && (
                        <td className="px-4 py-3">
                          {w.txHash ? <CopyText text={w.txHash} /> : <span className="text-gray-600 text-xs">—</span>}
                        </td>
                      )}
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColor(w.status)}`}>
                          {w.status}
                        </span>
                        {w.status === 'rejected' && w.rejectionReason && (
                          <p className="text-xs text-gray-500 mt-0.5 max-w-[140px] truncate">{w.rejectionReason}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-400 text-xs">
                        {w.createdAt ? format(new Date(w.createdAt), 'MMM d, yyyy') : '—'}
                      </td>
                      {tab === 'pending' && (
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleApprove(w)}
                              disabled={approveMutation.isPending || isProcessing}
                              className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 px-3 py-1.5 text-xs font-medium transition-colors flex items-center gap-1 disabled:opacity-50"
                            >
                              {(approveMutation.isPending || isProcessing) ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <CheckCircle2 size={12} />
                              )}
                              Approve
                            </button>
                            <button
                              onClick={() => { setRejectReason(''); setModal({ type: 'reject', withdrawal: w }); }}
                              className="rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 px-3 py-1.5 text-xs font-medium transition-colors flex items-center gap-1"
                            >
                              <XCircle size={12} /> Reject
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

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
                  <span className="text-white break-all text-right">{resolveUser(approveTarget.userId).name}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-400 shrink-0">PHYC Amount:</span>
                  <span className="text-white font-semibold">{approveTarget.amount?.toLocaleString(undefined, { maximumFractionDigits: 6 })} PHYC</span>
                </div>
                {approveTarget.USDValue != null && (
                  <div className="flex justify-between gap-2">
                    <span className="text-gray-400 shrink-0">USD Value:</span>
                    <span className="text-white font-semibold">${approveTarget.USDValue.toLocaleString(undefined, { maximumFractionDigits: 2 })} USDT</span>
                  </div>
                )}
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

      {/* Reject Modal */}
      {modal?.type === 'reject' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-red-500/20 bg-[#0e1510] shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Reject Withdrawal</h3>
                <p className="text-sm text-gray-400 mt-0.5">
                  {modal.withdrawal.amount} PHYC · {resolveUser(modal.withdrawal.userId).email}
                </p>
              </div>
              <button onClick={() => setModal(null)} className="text-gray-500 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Rejection Reason</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Enter reason for rejection…"
                rows={3}
                className="w-full rounded-lg border border-red-500/30 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-red-500 resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setModal(null)}
                className="flex-1 rounded-lg border border-white/10 bg-white/5 text-white hover:bg-white/10 py-2.5 text-sm font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => rejectMutation.mutate({ id: getId(modal.withdrawal), reason: rejectReason })}
                disabled={!rejectReason.trim() || rejectMutation.isPending}
                className="flex-1 rounded-lg bg-red-500 hover:bg-red-400 disabled:opacity-50 text-white font-semibold py-2.5 text-sm transition-colors flex items-center justify-center gap-2"
              >
                {rejectMutation.isPending ? <Loader2 size={15} className="animate-spin" /> : <XCircle size={15} />}
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
