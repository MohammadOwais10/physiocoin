'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, AlertTriangle, Receipt, CheckCircle2, Clock, DollarSign, Search } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import { getApiError } from '@/lib/api';
import type { AdminTransactionItem } from '@/types/backend';
import { format } from 'date-fns';
import { useDebounce } from '@/hooks/useDebounce';

const PAGE_SIZE = 20;

export default function AdminTransactionsView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  // Fetch all at once — backend paginate() bug causes totalPages to always be 1
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'transactions', 'all'],
    queryFn: () => adminService.getTransactions(1, 10000),
    staleTime: 30_000,
    retry: 1,
  });

  const allTransactions: AdminTransactionItem[] = data?.data ?? [];

  const filtered = allTransactions.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false;
    if (typeFilter && t.type !== typeFilter) return false;
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      const u = t.userId;
      const email = typeof u === 'object' && u !== null ? u.email : String(u ?? '');
      if (!email.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const totalItems = filtered.length;
  const totalPages = Math.ceil(totalItems / PAGE_SIZE) || 1;
  const transactions = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const getUserLabel = (item: AdminTransactionItem) => {
    const u = item.userId;
    if (typeof u === 'object' && u !== null) return u.email;
    return String(u);
  };

  const confirmed = allTransactions.filter((t) => t.status === 'confirmed' || t.status === 'verified');
  const pending   = allTransactions.filter((t) => t.status === 'pending');
  const totalVol  = allTransactions.reduce((s, t) => s + (t.amount ?? 0), 0);

  const handleFilter = (setter: (v: string) => void) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    setter(e.target.value);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Transactions</h1>
        <p className="text-sm text-gray-400 mt-0.5">All platform investment transactions</p>
      </div>

      {/* Stats */}
      {!isLoading && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Total',       value: totalItems.toLocaleString(),          icon: <Receipt size={15} />,      color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
            { label: 'Confirmed',   value: confirmed.length.toLocaleString(),    icon: <CheckCircle2 size={15} />, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
            { label: 'Pending',     value: pending.length.toLocaleString(),      icon: <Clock size={15} />,        color: 'text-yellow-400',  bg: 'bg-yellow-500/10'  },
            { label: 'Total Volume',value: `$${totalVol.toLocaleString()}`,      icon: <DollarSign size={15} />,   color: 'text-sky-400',     bg: 'bg-sky-500/10'     },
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

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by email…"
            className="pl-8 pr-4 py-2 rounded-lg border border-emerald-500/30 bg-white/5 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500 w-56"
          />
        </div>
        <select
          value={statusFilter}
          onChange={handleFilter(setStatusFilter)}
          className="rounded-lg border border-emerald-500/30 bg-[#0a0f0a] text-sm text-white px-3 py-2 outline-none focus:border-emerald-500"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="confirmed">Confirmed</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          value={typeFilter}
          onChange={handleFilter(setTypeFilter)}
          className="rounded-lg border border-emerald-500/30 bg-[#0a0f0a] text-sm text-white px-3 py-2 outline-none focus:border-emerald-500 capitalize"
        >
          <option value="">All Types</option>
          <option value="investment">Investment</option>
          <option value="withdrawal">Withdrawal</option>
          <option value="bonus">Bonus</option>
          <option value="penalty">Penalty</option>
        </select>
        {(statusFilter || typeFilter || search) && (
          <button
            onClick={() => { setStatusFilter(''); setTypeFilter(''); setSearch(''); setPage(1); }}
            className="text-xs text-gray-400 hover:text-white border border-white/10 rounded-lg px-3 py-2 transition-colors"
          >
            Clear
          </button>
        )}
        {(statusFilter || typeFilter || debouncedSearch) && (
          <span className="text-xs text-gray-500">{totalItems} result{totalItems !== 1 ? 's' : ''}</span>
        )}
      </div>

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
        ) : transactions.length === 0 ? (
          <div className="text-center text-gray-500 py-16">No transactions found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead className="border-b border-emerald-500/20 text-gray-400 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">User</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Package</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-center">Status</th>
                  <th className="px-4 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 text-gray-300 text-xs">{getUserLabel(tx)}</td>
                    <td className="px-4 py-3 text-emerald-400 capitalize">{tx.type}</td>
                    <td className="px-4 py-3 text-gray-300 capitalize">{tx.packageType ?? '—'}</td>
                    <td className="px-4 py-3 text-right text-white font-semibold">
                      ${(tx.amount ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                          tx.status === 'confirmed' || tx.status === 'verified'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : tx.status === 'pending'
                            ? 'bg-yellow-500/10 text-yellow-400'
                            : 'bg-red-500/10 text-red-400'
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-400 text-xs">
                      {tx.createdAt ? format(new Date(tx.createdAt), 'MMM d, yyyy') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-lg border border-emerald-500/30 px-3 py-1.5 text-xs text-gray-300 hover:text-white disabled:opacity-40 transition"
          >
            ← Prev
          </button>
          <span className="text-xs text-gray-400">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="rounded-lg border border-emerald-500/30 px-3 py-1.5 text-xs text-gray-300 hover:text-white disabled:opacity-40 transition"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
