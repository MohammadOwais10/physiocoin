'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, AlertTriangle, Gift, Send, Search, DollarSign } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import { getApiError } from '@/lib/api';
import { format } from 'date-fns';
import type { GiftItem } from '@/types/backend';

function resolveUser(u: GiftItem['sentBy'] | GiftItem['receivedBy'] | null | undefined) {
  if (!u) return { name: '—', email: '—' };
  if (typeof u === 'string') return { name: '—', email: u };
  return { name: [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || '—', email: u.email || '—' };
}

export default function AdminGiftsView() {
  const [search, setSearch] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'gifts'],
    queryFn: () => adminService.getGifts(1, 200),
    staleTime: 30_000,
  });

  const gifts: GiftItem[] = data?.data ?? [];
  const filtered = search
    ? gifts.filter((g) => {
        const q = search.toLowerCase();
        const recv = resolveUser(g.receivedBy);
        return recv.name.toLowerCase().includes(q) || recv.email.toLowerCase().includes(q);
      })
    : gifts;

  const totalSent = gifts.reduce((s, g) => s + g.amount, 0);

  const statusColor = (s: string) => {
    if (s === 'processed') return 'bg-emerald-500/10 text-emerald-400';
    if (s === 'pending')   return 'bg-yellow-500/10 text-yellow-400';
    return 'bg-red-500/10 text-red-400';
  };

  const typeColor = (t: string) => {
    if (t === 'bonus')     return 'bg-sky-500/10 text-sky-400';
    if (t === 'reward')    return 'bg-violet-500/10 text-violet-400';
    if (t === 'promotion') return 'bg-amber-500/10 text-amber-400';
    return 'bg-gray-500/10 text-gray-400';
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Gifts</h1>
          <p className="text-sm text-gray-400 mt-0.5">Gift income history across all users</p>
        </div>
      </div>

      {/* Stats */}
      {!isLoading && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { label: 'Total Gifts Sent', value: gifts.length.toLocaleString(),       icon: <Gift size={15} />,       color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
            { label: 'Total Amount',     value: `$${totalSent.toLocaleString()}`,    icon: <DollarSign size={15} />, color: 'text-amber-400',   bg: 'bg-amber-500/10'   },
            { label: 'Processed',        value: gifts.filter((g) => g.status === 'processed').length.toLocaleString(), icon: <Send size={15} />, color: 'text-sky-400', bg: 'bg-sky-500/10' },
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

      {/* Search */}
      <div className="flex items-center gap-2">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by recipient name or email…"
            className="pl-8 pr-4 py-2 rounded-lg border border-emerald-500/30 bg-white/5 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500 w-72"
          />
        </div>
        {search && <span className="text-xs text-gray-500">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>}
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
            {search ? `No gifts matching "${search}"` : 'No gifts sent yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead className="border-b border-emerald-500/20 text-gray-400 text-xs uppercase bg-emerald-800/10">
                <tr>
                  <th className="px-4 py-4 text-left">Recipient</th>
                  <th className="px-4 py-4 text-left">Sent By</th>
                  <th className="px-4 py-4 text-right">Amount</th>
                  <th className="px-4 py-4 text-center">Type</th>
                  <th className="px-4 py-4 text-center">Status</th>
                  <th className="px-4 py-4 text-left">Message</th>
                  <th className="px-4 py-4 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {filtered.map((g) => {
                  const recv = resolveUser(g.receivedBy);
                  const sent = resolveUser(g.sentBy);
                  return (
                    <tr key={g._id} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-white">{recv.name}</p>
                        <p className="text-gray-500 text-xs">{recv.email}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{sent.email}</td>
                      <td className="px-4 py-3 text-right text-white font-medium">${g.amount.toLocaleString()}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${typeColor(g.giftType)}`}>
                          {g.giftType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColor(g.status)}`}>
                          {g.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs max-w-[160px] truncate">{g.message || '—'}</td>
                      <td className="px-4 py-3 text-right text-gray-400 text-xs">
                        {g.createdAt ? format(new Date(g.createdAt), 'MMM d, yyyy') : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
