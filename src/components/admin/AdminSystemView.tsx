'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Play, RefreshCw, Loader2, AlertTriangle, ShieldCheck,
  DollarSign, BarChart3, CheckCircle2,
} from 'lucide-react';
import { adminService } from '@/services/admin.service';
import { phyService } from '@/services/phy.service';
import { getApiError } from '@/lib/api';

type ConfirmAction = 'distribute' | 'reset' | 'calcPhy' | null;

const ACTIONS = [
  {
    key: 'distribute' as const,
    label: 'Distribute Monthly Income',
    description: 'Calculates and distributes level income, pair matching rewards, and referral bonuses to all eligible users for the current month.',
    icon: <Play size={18} />,
    danger: false,
    btnLabel: 'Run Distribution',
    btnClass: 'bg-emerald-600 hover:bg-emerald-500',
  },
  {
    key: 'reset' as const,
    label: 'Reset Monthly Earnings',
    description: 'Resets the monthly earnings tracker for all users. This archives the current month and starts a fresh cycle. Use only at month end.',
    icon: <RefreshCw size={18} />,
    danger: true,
    btnLabel: 'Reset Earnings',
    btnClass: 'bg-red-600 hover:bg-red-500',
  },
  {
    key: 'calcPhy' as const,
    label: 'Calculate PHYC Rewards',
    description: 'Processes all pending PHYC staking rewards. Calculates due rewards for active stakes and distributes or restakes them based on user settings.',
    icon: <BarChart3 size={18} />,
    danger: false,
    btnLabel: 'Calculate PHYC',
    btnClass: 'bg-violet-600 hover:bg-violet-500',
  },
];

export default function AdminSystemView() {
  const qc = useQueryClient();
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);

  const distributeMutation = useMutation({
    mutationFn: () => adminService.distributeMonthlyIncome(),
    onSuccess: (res: any) => {
      toast.success(res?.message || 'Monthly income distributed');
      qc.invalidateQueries({ queryKey: ['admin'] });
      setConfirmAction(null);
    },
    onError: (err) => { toast.error(getApiError(err)); setConfirmAction(null); },
  });

  const resetMutation = useMutation({
    mutationFn: () => adminService.resetMonthlyEarnings(),
    onSuccess: (res: any) => {
      toast.success(res?.message || 'Monthly earnings reset');
      qc.invalidateQueries({ queryKey: ['admin'] });
      setConfirmAction(null);
    },
    onError: (err) => { toast.error(getApiError(err)); setConfirmAction(null); },
  });

  const calcPhyMutation = useMutation({
    mutationFn: () => phyService.calculateRewards(),
    onSuccess: (res: any) => {
      toast.success(res?.message || 'PHYC rewards calculated');
      setConfirmAction(null);
    },
    onError: (err) => { toast.error(getApiError(err)); setConfirmAction(null); },
  });

  const isPending = distributeMutation.isPending || resetMutation.isPending || calcPhyMutation.isPending;

  const runAction = (key: ConfirmAction) => {
    if (key === 'distribute') distributeMutation.mutate();
    else if (key === 'reset')  resetMutation.mutate();
    else if (key === 'calcPhy') calcPhyMutation.mutate();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">System Controls</h1>
        <p className="text-sm text-gray-400 mt-0.5">Administrative system operations — use with caution</p>
      </div>

      {/* Warning banner */}
      <div className="flex items-start gap-3 rounded-xl border border-yellow-500/30 bg-yellow-500/[0.06] p-4">
        <AlertTriangle size={16} className="text-yellow-400 shrink-0 mt-0.5" />
        <div className="text-sm text-yellow-300/80">
          <span className="font-semibold text-yellow-300">Admin actions are irreversible.</span>
          {' '}These operations affect all platform users. Always verify timing before running distribution or reset actions.
        </div>
      </div>

      {/* Action cards */}
      <div className="grid gap-4">
        {ACTIONS.map((action) => (
          <div
            key={action.key}
            className={`rounded-xl border p-5 ${action.danger ? 'border-red-500/20 bg-red-500/[0.03]' : 'border-emerald-500/20 bg-surface-card'}`}
          >
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-start gap-3">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${action.danger ? 'bg-red-500/15 text-red-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                  {action.icon}
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{action.label}</p>
                  <p className="text-xs text-gray-400 mt-1 max-w-lg">{action.description}</p>
                </div>
              </div>
              <button
                onClick={() => setConfirmAction(action.key)}
                disabled={isPending}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50 shrink-0 ${action.btnClass}`}
              >
                {action.icon}
                {action.btnLabel}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Confirm modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-emerald-500/20 bg-[#0e1a0e] p-6 shadow-2xl mx-4">
            <div className="flex items-center gap-3 mb-3">
              <div className={`h-10 w-10 rounded-full flex items-center justify-center ${ACTIONS.find(a => a.key === confirmAction)?.danger ? 'bg-red-500/15 text-red-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                <ShieldCheck size={18} />
              </div>
              <div>
                <p className="font-bold text-white">Confirm Action</p>
                <p className="text-xs text-gray-400">{ACTIONS.find(a => a.key === confirmAction)?.label}</p>
              </div>
            </div>
            <p className="text-sm text-gray-400 mb-5">
              Are you sure you want to run <span className="text-white font-medium">{ACTIONS.find(a => a.key === confirmAction)?.label}</span>? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmAction(null)}
                disabled={isPending}
                className="flex-1 rounded-lg border border-white/10 py-2.5 text-sm text-gray-300 hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => runAction(confirmAction)}
                disabled={isPending}
                className={`flex-1 inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-60 ${ACTIONS.find(a => a.key === confirmAction)?.btnClass}`}
              >
                {isPending ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
