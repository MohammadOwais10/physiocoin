'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Loader2, ArrowDownToLine, Clock, CheckCircle2, XCircle, AlertCircle, Copy } from 'lucide-react';
import { cn } from '@/lib';
import { withdrawService } from '@/services/withdraw.service';
import { walletService } from '@/services/wallet.service';
import { getApiError } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import type { WithdrawalItem } from '@/types/backend';
import { format } from 'date-fns';

const schema = z.object({
  amount: z.number({ invalid_type_error: 'Enter a valid amount' }).positive('Amount must be positive'),
  walletAddress: z.string().min(10, 'Enter a valid wallet address').startsWith('0x', 'Address must start with 0x'),
});

type FormValues = z.infer<typeof schema>;

const STATUS_ICON: Record<string, React.ReactNode> = {
  pending:  <Clock size={14} className="text-yellow-400" />,
  approved: <CheckCircle2 size={14} className="text-emerald-400" />,
  rejected: <XCircle size={14} className="text-red-400" />,
};

const STATUS_COLOR: Record<string, string> = {
  pending:  'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
  approved: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
  rejected: 'text-red-400 bg-red-400/10 border-red-400/30',
};

export default function WithdrawView() {
  const qc = useQueryClient();
  const { user } = useAuth();

  const { data: balanceRes } = useQuery({
    queryKey: ['wallet', 'balance'],
    queryFn: () => walletService.getBalance(),
    staleTime: 30_000,
  });

  const { data: historyRes, isLoading: historyLoading } = useQuery({
    queryKey: ['withdraw', 'history'],
    queryFn: () => withdrawService.getHistory(),
    staleTime: 30_000,
  });

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const mutation = useMutation({
    mutationFn: withdrawService.request,
    onSuccess: () => {
      toast.success('Withdrawal request submitted! Pending admin approval.');
      reset();
      qc.invalidateQueries({ queryKey: ['withdraw'] });
      qc.invalidateQueries({ queryKey: ['wallet'] });
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const available = balanceRes?.data?.withdrawableBalance ?? 0;
  const withdrawals: WithdrawalItem[] = historyRes?.data ?? [];

  const onSubmit = (data: FormValues) => {
    if (data.amount > available) {
      toast.error('Amount exceeds available balance');
      return;
    }
    mutation.mutate(data);
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Transaction hash copied to clipboard');
    } catch (err) {
      console.error('Failed to copy transaction hash:', err);
      toast.error('Failed to copy transaction hash');
    }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Withdraw Funds</h2>
        <p className="mt-1 text-sm text-gray-400">Request a USDT withdrawal to your BSC wallet</p>
      </div>

      {/* Balance card */}
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5">
        <p className="text-sm text-gray-400">Available to Withdraw</p>
        <p className="text-3xl font-bold text-white mt-1">${available.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
        <p className="text-xs text-gray-500 mt-1">USDT on BSC</p>
      </div>

      {/* Withdraw form */}
      <div className="rounded-xl border border-emerald-500/20 bg-surface-card p-6">
        <h3 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
          <ArrowDownToLine size={18} className="text-emerald-400" />
          New Withdrawal
        </h3>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Amount */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">Amount (USDT)</label>
            <div className="relative">
              <input
                {...register('amount', { valueAsNumber: true })}
                type="number"
                step="0.01"
                min="1"
                placeholder="0.00"
                className="w-full rounded-lg border border-emerald-500/30 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50"
              />
              <button
                type="button"
                onClick={() => setValue('amount', available)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-emerald-400 hover:text-emerald-300"
              >
                MAX
              </button>
            </div>
            {errors.amount && <p className="mt-1 text-xs text-red-400">{errors.amount.message}</p>}
          </div>

          {/* Wallet address */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">BSC Wallet Address</label>
            <input
              {...register('walletAddress')}
              placeholder="0x..."
              defaultValue=""
              className="w-full rounded-lg border border-emerald-500/30 bg-white/5 px-4 py-2.5 font-mono text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50"
            />
            {errors.walletAddress && (
              <p className="mt-1 text-xs text-red-400">{errors.walletAddress.message}</p>
            )}
          </div>

          {/* Notice */}
          <div className="flex items-start gap-2 rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3 text-xs text-yellow-400">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            <span>Withdrawals are reviewed by admin. Processing may take 24–48 hours. Ensure the address is correct — transactions are irreversible.</span>
          </div>

          <button
            type="submit"
            disabled={mutation.isPending || available <= 0}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-700 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {mutation.isPending && <Loader2 size={16} className="animate-spin" />}
            Submit Withdrawal Request
          </button>
        </form>
      </div>

      {/* History */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-4">Withdrawal History</h3>
        {historyLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="animate-spin text-emerald-400" size={24} />
          </div>
        ) : withdrawals.length === 0 ? (
          <div className="rounded-xl border border-emerald-500/20 bg-surface-card p-8 text-center text-gray-500">
            No withdrawal requests yet.
          </div>
        ) : (
          <div className="space-y-3">
            {withdrawals.map((w) => (
              <div
                key={w._id}
                className="rounded-xl border border-emerald-500/20 bg-surface-card p-4 flex items-center justify-between gap-4 flex-wrap"
              >
                <div>
                  <p className="text-sm font-semibold text-white">${w.amount.toLocaleString()} USDT</p>
                  <p className="text-xs text-gray-500 mt-0.5 font-mono truncate max-w-[200px]">{w.walletAddress}</p>
                  {w.txHash && (
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-xs text-emerald-400 font-mono truncate max-w-[200px]">Tx: {w.txHash}</p>
                      <button
                        onClick={() => w.txHash && copyToClipboard(w.txHash)}
                        className="text-emerald-400 hover:text-emerald-300 transition-colors"
                        title="Copy transaction hash"
                      >
                        <Copy size={12} />
                      </button>
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <span className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
                    STATUS_COLOR[w.status] || STATUS_COLOR.pending
                  )}>
                    {STATUS_ICON[w.status]}
                    <span className="capitalize">{w.status}</span>
                  </span>
                  <p className="text-xs text-gray-500 mt-1">
                    {w.createdAt ? format(new Date(w.createdAt), 'MMM d, yyyy') : '—'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
