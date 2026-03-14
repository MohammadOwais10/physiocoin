'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, AlertTriangle } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import { getApiError } from '@/lib/api';
import type { AdminTransactionItem } from '@/types/backend';
import { format } from 'date-fns';

const PAGE_SIZE = 20;

export default function AdminTransactionsView() {
  const [page, setPage] = useState(1);

  // Fetch all at once — backend paginate() bug causes totalPages to always be 1
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'transactions', 'all'],
    queryFn: () => adminService.getTransactions(1, 10000),
    staleTime: 30_000,
    retry: 1,
  });

  const allTransactions: AdminTransactionItem[] = data?.data ?? [];
  const totalItems = allTransactions.length;
  const totalPages = Math.ceil(totalItems / PAGE_SIZE) || 1;
  const transactions = allTransactions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const getUserLabel = (item: AdminTransactionItem) => {
    const u = item.userId;
    if (typeof u === 'object' && u !== null) return u.email;
    return String(u);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Transactions</h1>
        <span className="text-sm text-gray-400">{totalItems.toLocaleString()} total</span>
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
