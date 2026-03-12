'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Search, AlertTriangle } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminUserItem } from '@/types/backend';
import { getApiError } from '@/lib/api';
import { format } from 'date-fns';
import Link from 'next/link';

export default function AdminUsersView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  // Fetch all users at once, then handle pagination client-side
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'users', 'all', debouncedSearch],
    queryFn: () => adminService.getUsers(1, 10000, debouncedSearch || undefined), // Get all users
    staleTime: 30_000,
    retry: 1,
  });

  const allUsers: AdminUserItem[] = data?.data ?? [];
  const totalItems = allUsers.length;
  const totalPages = Math.ceil(totalItems / 10) || 1;
  
  // Client-side pagination: slice the allUsers array
  const startIndex = (page - 1) * 10;
  const endIndex = startIndex + 10;
  const users = allUsers.slice(startIndex, endIndex);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <span className="text-sm text-gray-400">{totalItems.toLocaleString()} total</span>
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
        <input
          value={search}
          onChange={handleSearch}
          placeholder="Search by name, email, code…"
          className="w-full pl-8 pr-4 py-2 rounded-lg border border-emerald-500/30 bg-white/5 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500"
        />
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
        ) : users.length === 0 ? (
          <div className="text-center text-gray-500 py-16">
            {debouncedSearch ? `No users matching "${debouncedSearch}"` : 'No users found.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead className="border-b border-emerald-500/20 text-gray-400 text-xs uppercase bg-emerald-800/10">
                <tr>
                  <th className="px-4 py-4 text-left">User</th>
                  <th className="px-4 py-4 text-left">Referral Code</th>
                  <th className="px-4 py-4 text-left">Package</th>
                  <th className="px-4 py-4 text-right">Investment</th>
                  <th className="px-4 py-4 text-center">Status</th>
                  <th className="px-4 py-4 text-right">Joined</th>
                  <th className="px-4 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-white">
                        {[u.firstName, u.lastName].filter(Boolean).join(' ') || '—'}
                      </p>
                      <p className="text-gray-500 text-xs">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-300">{u.referralCode}</td>
                    <td className="px-4 py-3 text-emerald-400 capitalize">{u.package ?? '—'}</td>
                    <td className="px-4 py-3 text-right text-white">
                      ${(u.investmentAmount ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                          u.isEmailVerified === true
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-gray-500/10 text-gray-400'
                        }`}
                      >
                        {u.isEmailVerified ? 'Verified' : 'Not Verified'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-400 text-xs">
                      {u.createdAt ? format(new Date(u.createdAt), 'MMM d, yyyy') : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/users/${u._id}`}
                        className="text-xs text-emerald-400 hover:text-emerald-300 hover:underline"
                      >
                        View
                      </Link>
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
