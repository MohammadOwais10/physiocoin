"use client";

import { useQuery } from "@tanstack/react-query";
import { Gift, DollarSign, TrendingUp, Calendar, Search, Loader2, AlertTriangle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { format } from "date-fns";
import { walletService } from "@/services/wallet.service";
import { getApiError } from "@/lib/api";
import type { GiftItem } from "@/types/backend";
import { useState } from "react";

export default function GiftPage() {
  const { isAuthenticated } = useAuth();
  const [search, setSearch] = useState("");

  const { data: giftsRes, isLoading, error } = useQuery({
    queryKey: ['wallet', 'gifts'],
    queryFn: () => walletService.getGifts(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const gifts: GiftItem[] = giftsRes?.data ?? [];
  const filtered = search
    ? gifts.filter((g) => {
        const q = search.toLowerCase();
        return (
          g.giftType.toLowerCase().includes(q) ||
          (g.message && g.message.toLowerCase().includes(q)) ||
          g.status.toLowerCase().includes(q)
        );
      })
    : gifts;

  const totalGiftIncome = gifts.reduce((sum, g) => sum + g.amount, 0);
  const processedGifts = gifts.filter(g => g.status === 'processed').length;
  const pendingGifts = gifts.filter(g => g.status === 'pending').length;

  const statusColor = (status: string) => {
    if (status === 'processed') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    if (status === 'pending') return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30';
    return 'bg-red-500/10 text-red-400 border-red-500/30';
  };

  const typeColor = (type: string) => {
    if (type === 'bonus') return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
    if (type === 'reward') return 'bg-violet-500/10 text-violet-400 border-violet-500/30';
    if (type === 'promotion') return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-4xl text-white font-bold">Gift Income</h1>
        <p className="text-gray-400 mt-1 text-sm">Track your gift earnings and rewards.</p>
      </div>

      {/* Stats Cards */}
      {!isLoading && gifts.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { 
              label: 'Total Gift Income', 
              value: `$${totalGiftIncome.toLocaleString()}`, 
              icon: <DollarSign size={16} />, 
              color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500' 
            },
            { 
              label: 'Total Gifts', 
              value: gifts.length.toLocaleString(), 
              icon: <Gift size={16} />, 
              color: 'text-sky-400 bg-sky-500/10 border-sky-500/30' 
            },
            { 
              label: 'Processed', 
              value: processedGifts.toLocaleString(), 
              icon: <TrendingUp size={16} />, 
              color: 'text-violet-400 bg-violet-500/10 border-violet-500/30' 
            },
            { 
              label: 'Pending', 
              value: pendingGifts.toLocaleString(), 
              icon: <Calendar size={16} />, 
              color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' 
            },
          ].map((stat) => (
            <div key={stat.label} className="rounded-card border border-emerald-500/30 p-[1px] bg-gradient-to-br to-transparent">
              <div className="rounded-card bg-emerald-500/5 p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${stat.color}`}>
                  {stat.icon}
                </div>
                <div>
                  <p className="text-xs text-gray-400">{stat.label}</p>
                  <p className="text-lg font-bold text-white">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Search */}
      {gifts.length > 0 && (
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by type, message, or status…"
              className="pl-8 pr-4 py-2 rounded-lg border border-emerald-500/30 bg-white/5 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500 w-72"
            />
          </div>
          {search && (
            <span className="text-xs text-gray-500">
              {filtered.length} result{filtered.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      )}

      {/* Gift Income List */}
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
            {search ? `No gifts matching "${search}"` : 'No gift income received yet.'}
          </div>
        ) : (
          <div className="divide-y divide-emerald-500/10">
            {filtered.map((g) => (
              <div key={g._id} className="flex items-center justify-between px-4 py-4 hover:bg-white/5 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize border ${typeColor(g.giftType)}`}>
                      {g.giftType}
                    </span>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize border ${statusColor(g.status)}`}>
                      {g.status}
                    </span>
                  </div>
                  <p className="text-sm text-white capitalize mb-1">{g.giftType} Gift</p>
                  {g.message && (
                    <p className="text-xs text-gray-500 mb-1">{g.message}</p>
                  )}
                  <p className="text-xs text-gray-500">
                    {g.createdAt ? format(new Date(g.createdAt), 'MMMM d, yyyy h:mm a') : '—'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-emerald-400">+${g.amount.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Summary for empty state */}
      {!isLoading && gifts.length === 0 && (
        <div className="rounded-xl border border-emerald-500/20 bg-surface-card p-8 text-center">
          <Gift size={48} className="mx-auto text-gray-500 mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No Gift Income Yet</h3>
          <p className="text-sm text-gray-400">
            Gift income will appear here when you receive bonuses, rewards, or promotional gifts.
          </p>
        </div>
      )}
    </div>
  );
}
