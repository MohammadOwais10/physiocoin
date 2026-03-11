'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Coins, DollarSign, TrendingUp, CheckCircle2, Loader2, X,
} from 'lucide-react';
import { cn } from '@/lib';
import { packageService } from '@/services/package.service';
import { getApiError } from '@/lib/api';
import { useAppKitAccount, useAppKit, useAppKitProvider } from '@reown/appkit/react';
import { useWriteContract, useWaitForTransactionReceipt, useChainId } from 'wagmi';
import { parseUnits } from 'viem';
import { bsc, bscTestnet } from '@reown/appkit/networks';

// ── env ─────────────────────────────────────────────────────────────────────
const COMPANY_WALLET = (process.env.NEXT_PUBLIC_COMPANY_WALLET ||
  '0x196F73655f0FAD29a0EB938c826539560530b32B') as `0x${string}`;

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

// ── static meta ──────────────────────────────────────────────────────────────
const PACKAGE_META: Record<string, { emoji: string }> = {
  STARTER:   { emoji: '🌱' },
  SILVER:    { emoji: '🥈' },
  GOLD:      { emoji: '🥇' },
  PLATINUM:  { emoji: '💠' },
  DIAMOND:   { emoji: '💎' },
  EXECUTIVE: { emoji: '🏆' },
  PREMIUM:   { emoji: '👑' },
  ELITE:     { emoji: '🚀' },
};

interface BackendPackage { name: string; min: number; max: number; monthlyCap: number; }
interface ModalState    { pkg: BackendPackage; amount: string; }

// ── component ────────────────────────────────────────────────────────────────
export default function PackagesView() {
  const qc = useQueryClient();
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

  // Which package the user clicked "Buy" on
  const [modal, setModal] = useState<ModalState | null>(null);

  // ── data fetching ──────────────────────────────────────────────────────────
  const { data: packagesRes, isLoading } = useQuery({
    queryKey: ['packages', 'all'],
    queryFn: () => packageService.getAll(),
    staleTime: 300_000,
  });

  const { data: myPkgRes } = useQuery({
    queryKey: ['package', 'my'],
    queryFn: () => packageService.getMyPackage(),
    staleTime: 60_000,
  });

  const packages: BackendPackage[] = packagesRes?.data
    ? Object.entries(packagesRes.data).map(([name, vals]) => ({ name, ...vals as Omit<BackendPackage,'name'> }))
    : [];

  const currentPackage = myPkgRes?.data?.user?.package;

  // ── backend mutation ────────────────────────────────────────────────────────
  const backendMutation = useMutation({
    mutationFn: (payload: {
      packageType: string;
      txHash: string;
      tokenContract: string;
      senderAddress: string;
    }) => packageService.buy(payload),
    onSuccess: () => {
      toast.success('Package purchased! Rewards are being distributed.');
      setModal(null);
      qc.invalidateQueries({ queryKey: ['package'] });
      qc.invalidateQueries({ queryKey: ['wallet'] });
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
    if (isConfirmed && receipt && modal && address) {
      backendMutation.mutate({
        packageType:   modal.pkg.name,
        txHash:        receipt.transactionHash,
        tokenContract: USDT_CONTRACT,
        senderAddress: address,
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

  // ── handlers ────────────────────────────────────────────────────────────────
  const handleBuy = (pkg: BackendPackage) => {
    if (!isConnected || !address) {
      open();
      return;
    }
    setModal({ pkg, amount: '' });
    resetWrite();
  };

  const handleSendUSDT = async () => {
    if (!modal) return;

    const amt = parseFloat(modal.amount);
    if (isNaN(amt) || amt <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    if (amt < modal.pkg.min) {
      toast.error(`Minimum amount is $${modal.pkg.min} USDT`);
      return;
    }
    if (amt > modal.pkg.max) {
      toast.error(`Maximum amount is $${modal.pkg.max} USDT`);
      return;
    }

    // Register USDT token with the wallet so Reown decodes the transfer
    // and shows the correct amount + recipient (company wallet) instead of "0 BNB + contract"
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
    const amountWei = parseUnits(modal.amount, 18);

    writeContract({
      address: USDT_CONTRACT,
      abi: ERC20_ABI,
      functionName: 'transfer',
      args: [COMPANY_WALLET, amountWei],
    });
  };

  const closeModal = () => {
    if (isSending || isConfirming || backendMutation.isPending) return;
    setModal(null);
    resetWrite();
  };

  // ── derived state ───────────────────────────────────────────────────────────
  const isProcessing = isSending || isConfirming || backendMutation.isPending;

  const statusLabel = isSending
    ? 'Waiting for wallet approval…'
    : isConfirming
    ? 'Confirming on-chain…'
    : backendMutation.isPending
    ? 'Activating package…'
    : null;

  // ── loading skeleton ────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-emerald-400" size={32} />
      </div>
    );
  }

  // ── render ──────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Investment Packages</h2>
        <p className="mt-1 text-sm text-gray-400">
          Select a package, enter your USDT amount, and confirm in your wallet.
        </p>
        {currentPackage && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-sm text-emerald-400">
            <CheckCircle2 size={14} />
            Current Package: <span className="font-semibold capitalize">{currentPackage}</span>
          </div>
        )}
      </div>

      {/* MLM rewards banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">
        <div className="text-center">
          <p className="text-2xl font-bold text-emerald-400">10%</p>
          <p className="text-sm text-gray-400 mt-1">Direct Referral Bonus</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-emerald-400">0.5%</p>
          <p className="text-sm text-gray-400 mt-1">Level Income × 10 Levels</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-emerald-400">$100</p>
          <p className="text-sm text-gray-400 mt-1">Per Binary Pair Match</p>
        </div>
      </div>

      {/* Package grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {packages.map((pkg) => {
          const meta = PACKAGE_META[pkg.name] || { emoji: '📦' };
          const isActive = currentPackage === pkg.name;

          return (
            <div
              key={pkg.name}
              className={cn(
                'relative rounded-xl border bg-surface-card transition-all duration-200',
                isActive
                  ? 'border-emerald-500 shadow-lg shadow-emerald-500/20'
                  : 'border-emerald-500/20 hover:border-emerald-500/50',
              )}
            >
              {isActive && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-500 px-3 py-0.5 text-xs font-semibold text-white">
                  Active
                </div>
              )}

              <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-xl">{meta.emoji}</span>
                    <h3 className="text-lg font-bold text-white mt-0.5 capitalize">{pkg.name}</h3>
                  </div>
                </div>

                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 flex items-center gap-1.5">
                      <DollarSign size={13} />Range
                    </span>
                    <span className="text-white font-medium">
                      ${pkg.min.toLocaleString()} – ${pkg.max.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 flex items-center gap-1.5">
                      <TrendingUp size={13} />Monthly Cap
                    </span>
                    <span className="text-emerald-400 font-semibold">
                      ${pkg.monthlyCap.toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleBuy(pkg)}
                  className="mt-4 w-full flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 py-2.5 text-sm font-semibold text-white transition"
                >
                  <Coins size={14} />
                  {isActive ? 'Add Investment' : 'Buy Package'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Buy modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-emerald-500/30 bg-[#0f1a14] shadow-2xl">
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-emerald-500/20 px-6 py-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{(PACKAGE_META[modal.pkg.name] || { emoji: '📦' }).emoji}</span>
                <div>
                  <h3 className="font-bold text-white capitalize">{modal.pkg.name}</h3>
                  <p className="text-xs text-gray-400">
                    Range: ${modal.pkg.min.toLocaleString()} – ${modal.pkg.max.toLocaleString()} USDT
                  </p>
                </div>
              </div>
              <button
                onClick={closeModal}
                disabled={isProcessing}
                className="text-gray-500 hover:text-white transition disabled:opacity-40"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal body */}
            <div className="px-6 py-5 space-y-4">
              {/* Amount input */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Amount (USDT)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                    $
                  </span>
                  <input
                    type="number"
                    min={modal.pkg.min}
                    max={modal.pkg.max}
                    step="0.01"
                    value={modal.amount}
                    onChange={(e) => setModal({ ...modal, amount: e.target.value })}
                    placeholder={`${modal.pkg.min} – ${modal.pkg.max}`}
                    disabled={isProcessing}
                    className="w-full rounded-lg border border-emerald-500/30 bg-white/5 pl-7 pr-4 py-2.5 text-white placeholder-gray-600 outline-none focus:border-emerald-500 disabled:opacity-50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Enter the USDT amount you want to invest within the allowed range.
                </p>
              </div>

              {/* Destination info */}
              <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3 text-xs text-gray-300 space-y-1">
                <p className="font-semibold text-yellow-400 mb-1">Transaction details</p>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-400 shrink-0">To (company wallet):</span>
                  <span className="font-mono text-white break-all text-right">{COMPANY_WALLET}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-400 shrink-0">Token contract:</span>
                  <span className="font-mono text-white break-all text-right">{USDT_CONTRACT}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Network:</span>
                  <span className="text-white">{networkName}</span>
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
              {isConfirmed && !backendMutation.isPending && (
                <div className="flex items-center gap-2 text-sm text-emerald-400">
                  <CheckCircle2 size={14} />
                  Transaction confirmed! Activating package…
                </div>
              )}

              {/* Send button */}
              <button
                onClick={handleSendUSDT}
                disabled={isProcessing || !modal.amount}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-700 py-3 text-sm font-semibold text-white transition disabled:opacity-50 hover:opacity-90"
              >
                {isProcessing
                  ? <Loader2 size={14} className="animate-spin" />
                  : <Coins size={14} />
                }
                {isProcessing ? 'Processing…' : 'Send USDT & Activate'}
              </button>

              <p className="text-center text-xs text-gray-500">
                Your wallet will open to confirm the transaction. After on-chain confirmation, your package activates automatically.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
