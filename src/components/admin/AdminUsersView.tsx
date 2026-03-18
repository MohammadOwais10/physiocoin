'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Search, AlertTriangle, Users, UserCheck, DollarSign, Package, ShieldOff, ShieldCheck, Trash2, X } from 'lucide-react';
import { adminService } from '@/services/admin.service';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminUserItem } from '@/types/backend';
import { getApiError } from '@/lib/api';
import { format } from 'date-fns';
import Link from 'next/link';
import { toast } from 'sonner';

const PACKAGES = ['STARTER', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND', 'EXECUTIVE', 'PREMIUM', 'ELITE'] as const;

type ModalAction = { type: 'suspend' | 'activate' | 'delete'; user: AdminUserItem } | null;

export default function AdminUsersView() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [packageFilter, setPackageFilter] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState('');
  const [modal, setModal] = useState<ModalAction>(null);
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'users', 'all'],
    queryFn: () => adminService.getUsers(1, 10000),
    staleTime: 30_000,
    retry: 1,
  });

  const suspendMutation = useMutation({
    mutationFn: (id: string) => adminService.suspendUser(id),
    onSuccess: (res) => {
      toast.success(res.message || 'User suspended');
      qc.invalidateQueries({ queryKey: ['admin', 'users', 'all'] });
      setModal(null);
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const activateMutation = useMutation({
    mutationFn: (id: string) => adminService.activateUser(id),
    onSuccess: (res) => {
      toast.success(res.message || 'User activated');
      qc.invalidateQueries({ queryKey: ['admin', 'users', 'all'] });
      setModal(null);
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminService.deleteUser(id),
    onSuccess: (res) => {
      toast.success(res.message || 'User deleted');
      qc.invalidateQueries({ queryKey: ['admin', 'users', 'all'] });
      setModal(null);
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const allUsers: AdminUserItem[] = data?.data ?? [];

  const filtered = allUsers.filter((u) => {
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      const name = [u.firstName, u.lastName].filter(Boolean).join(' ').toLowerCase();
      if (!name.includes(q) && !u.email.toLowerCase().includes(q) && !u.referralCode?.toLowerCase().includes(q)) return false;
    }
    if (packageFilter && u.package !== packageFilter) return false;
    if (verifiedFilter === 'verified' && !u.isEmailVerified) return false;
    if (verifiedFilter === 'unverified' && u.isEmailVerified) return false;
    if (verifiedFilter === 'active' && u.packageStatus !== 'active') return false;
    if (verifiedFilter === 'inactive' && u.packageStatus === 'active') return false;
    return true;
  });

  const totalItems = filtered.length;
  const totalPages = Math.ceil(totalItems / 10) || 1;
  const startIndex = (page - 1) * 10;
  const users = filtered.slice(startIndex, startIndex + 10);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => { setSearch(e.target.value); setPage(1); };
  const handlePackageFilter = (v: string) => { setPackageFilter(v); setPage(1); };
  const handleVerifiedFilter = (v: string) => { setVerifiedFilter(v); setPage(1); };

  const availablePackages = [
    ...PACKAGES.filter((p) => allUsers.some((u) => u.package === p)),
    ...Array.from(new Set(allUsers.map((u) => u.package).filter((p): p is string => !!p && !(PACKAGES as readonly string[]).includes(p)))),
  ];

  const verifiedCount = allUsers.filter((u) => u.isEmailVerified).length;
  const activeCount   = allUsers.filter((u) => u.packageStatus === 'active').length;
  const totalInvested = allUsers.reduce((s, u) => s + (u.investmentAmount ?? 0), 0);

  const isPending = suspendMutation.isPending || activateMutation.isPending || deleteMutation.isPending;

  const handleConfirm = () => {
    if (!modal) return;
    if (modal.type === 'suspend')  suspendMutation.mutate(modal.user._id);
    if (modal.type === 'activate') activateMutation.mutate(modal.user._id);
    if (modal.type === 'delete')   deleteMutation.mutate(modal.user._id);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage registered platform users</p>
        </div>
      </div>

      {/* Stats */}
      {!isLoading && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Total Users',    value: totalItems.toLocaleString(),          icon: <Users size={15} />,       color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
            { label: 'Verified',       value: verifiedCount.toLocaleString(),       icon: <UserCheck size={15} />,   color: 'text-sky-400',     bg: 'bg-sky-500/10'     },
            { label: 'Active Package', value: activeCount.toLocaleString(),         icon: <Package size={15} />,     color: 'text-violet-400',  bg: 'bg-violet-500/10'  },
            { label: 'Total Invested', value: `$${totalInvested.toLocaleString()}`, icon: <DollarSign size={15} />,  color: 'text-amber-400',   bg: 'bg-amber-500/10'   },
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

      {/* Search + Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          <input
            value={search}
            onChange={handleSearch}
            placeholder="Search by name, email, code…"
            className="pl-8 pr-4 py-2 rounded-lg border border-emerald-500/30 bg-white/5 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500 w-64"
          />
        </div>
        <select
          value={packageFilter}
          onChange={(e) => handlePackageFilter(e.target.value)}
          className="rounded-lg border border-emerald-500/30 bg-[#0a0f0a] text-sm text-white px-3 py-2 outline-none focus:border-emerald-500"
        >
          <option value="">All Packages</option>
          {availablePackages.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select
          value={verifiedFilter}
          onChange={(e) => handleVerifiedFilter(e.target.value)}
          className="rounded-lg border border-emerald-500/30 bg-[#0a0f0a] text-sm text-white px-3 py-2 outline-none focus:border-emerald-500"
        >
          <option value="">All Status</option>
          <option value="verified">Verified</option>
          <option value="unverified">Not Verified</option>
          <option value="active">Active Package</option>
          <option value="inactive">No Package</option>
        </select>
        {(packageFilter || verifiedFilter || search) && (
          <button
            onClick={() => { setPackageFilter(''); setVerifiedFilter(''); setSearch(''); setPage(1); }}
            className="text-xs text-gray-400 hover:text-white border border-white/10 rounded-lg px-3 py-2 transition-colors"
          >
            Clear
          </button>
        )}
        {(packageFilter || verifiedFilter || debouncedSearch) && (
          <span className="text-xs text-gray-500">{totalItems} result{totalItems !== 1 ? 's' : ''}</span>
        )}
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
            <table className="w-full text-sm min-w-[700px]">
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
                      <p className="font-medium text-white">{[u.firstName, u.lastName].filter(Boolean).join(' ') || '—'}</p>
                      <p className="text-gray-500 text-xs">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-300">{u.referralCode}</td>
                    <td className="px-4 py-3 text-emerald-400 capitalize">{u.package ?? '—'}</td>
                    <td className="px-4 py-3 text-right text-white">${(u.investmentAmount ?? 0).toLocaleString()}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                        u.isActive === false
                          ? 'bg-red-500/10 text-red-400'
                          : u.isEmailVerified
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-gray-500/10 text-gray-400'
                      }`}>
                        {u.isActive === false ? 'Suspended' : u.isEmailVerified ? 'Verified' : 'Not Verified'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-400 text-xs">
                      {u.createdAt ? format(new Date(u.createdAt), 'MMM d, yyyy') : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/admin/users/${u._id}`} className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300 transition-colors">
                          View
                        </Link>
                        {u.isActive === false ? (
                          <button
                            onClick={() => setModal({ type: 'activate', user: u })}
                            className="inline-flex items-center gap-1 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-400 hover:bg-sky-500/20 hover:text-sky-300 transition-colors"
                          >
                            <ShieldCheck size={12} /> Activate
                          </button>
                        ) : (
                          <button
                            onClick={() => setModal({ type: 'suspend', user: u })}
                            className="inline-flex items-center gap-1 rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-3 py-1.5 text-xs font-medium text-yellow-400 hover:bg-yellow-500/20 hover:text-yellow-300 transition-colors"
                          >
                            <ShieldOff size={12} /> Suspend
                          </button>
                        )}
                        <button
                          onClick={() => setModal({ type: 'delete', user: u })}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors"
                        >
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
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
          <span className="text-xs text-gray-400">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="rounded-lg border border-emerald-500/30 px-3 py-1.5 text-xs text-gray-300 hover:text-white disabled:opacity-40 transition"
          >
            Next →
          </button>
        </div>
      )}

      {/* Confirm Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0d120d] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white capitalize">
                {modal.type === 'suspend' ? 'Suspend User' : modal.type === 'activate' ? 'Activate User' : 'Delete User'}
              </h2>
              <button onClick={() => setModal(null)} className="text-gray-400 hover:text-white"><X size={18} /></button>
            </div>
            <p className="text-sm text-gray-400 mb-6">
              {modal.type === 'delete'
                ? <>Are you sure you want to <span className="text-red-400 font-semibold">permanently delete</span> <span className="text-white">{modal.user.email}</span>? This cannot be undone.</>
                : modal.type === 'suspend'
                ? <>Suspend <span className="text-white">{modal.user.email}</span>? They will lose access until reactivated.</>
                : <>Activate <span className="text-white">{modal.user.email}</span>? Their account access will be restored.</>
              }
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setModal(null)}
                className="text-sm text-gray-400 hover:text-white border border-white/10 rounded-lg px-4 py-2 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={isPending}
                className={`text-sm font-semibold rounded-lg px-4 py-2 transition-colors disabled:opacity-50 flex items-center gap-2 text-white ${
                  modal.type === 'delete' ? 'bg-red-600 hover:bg-red-500' :
                  modal.type === 'suspend' ? 'bg-yellow-600 hover:bg-yellow-500' :
                  'bg-sky-600 hover:bg-sky-500'
                }`}
              >
                {isPending && <Loader2 size={14} className="animate-spin" />}
                {modal.type === 'delete' ? 'Delete' : modal.type === 'suspend' ? 'Suspend' : 'Activate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
