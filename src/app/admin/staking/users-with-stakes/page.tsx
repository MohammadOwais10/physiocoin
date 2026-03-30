"use client";

import { useState, useEffect } from "react";
import { Users, DollarSign, TrendingUp, Search, RefreshCw, Eye, ArrowUpRight, AlertCircle } from "lucide-react";
import { adminService } from "@/services/admin.service";
import { cn } from "@/lib";
import type { GetUsersWithStakesResponse } from "@/types/backend";

export default function UsersWithStakesPage() {
  const [users, setUsers] = useState<GetUsersWithStakesResponse['data']['users']>([]);
  const [summary, setSummary] = useState<GetUsersWithStakesResponse['data']['summary'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUsersWithStakes();
  }, []);

  const loadUsersWithStakes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminService.getUsersWithStakes();
      console.log("response",response)
      
      // Handle the actual response structure
      if (response.success && Array.isArray(response.data)) {
        setUsers(response.data);
        // Calculate summary from the users array
        const calculatedSummary = {
          totalUsers: response.data.length,
          totalInvested: response.data.reduce((sum, user) => sum + (user.totalInvested || 0), 0),
          totalROI: response.data.reduce((sum, user) => sum + (user.totalROI || 0), 0),
          totalWithdrawn: response.data.reduce((sum, user) => sum + (user.totalWithdrawn || 0), 0),
          activeStakes: response.data.reduce((sum, user) => sum + (user.activeStakes || 0), 0),
          totalStakes: response.data.reduce((sum, user) => sum + (user.totalStakes || 0), 0),
        };
        setSummary(calculatedSummary);
      } else {
        throw new Error("Invalid response structure");
      }
    } catch (error: any) {
      console.error("Failed to load users with stakes:", error);
      setError("Failed to load users with stakes. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatPercent = (value: number, total: number) => {
    if (total === 0) return '0%';
    return `${((value / total) * 100).toFixed(1)}%`;
  };

  const filteredUsers = (users || []).filter(user =>
    (user.username || user.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-surface-card via-surface-card to-emerald-950/20 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">Users With Stakes</h1>
              <p className="text-gray-400 text-sm mt-1">Manage and monitor user staking activities</p>
            </div>
          </div>
          <button
            onClick={loadUsersWithStakes}
            disabled={loading}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg transition-colors",
              "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400",
              "hover:bg-emerald-500/20",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            <RefreshCw className={cn("w-5 h-5", loading && "animate-spin")} />
            Refresh
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-red-400 text-sm">{error}</p>
            <button 
              onClick={() => setError(null)} 
              className="ml-auto text-red-400 hover:text-red-300 transition-colors"
            >
              ×
            </button>
          </div>
        )}

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30">
              <div className="rounded-card bg-surface-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">Total Users</p>
                  <div className="h-9 w-9 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-bold text-white">{summary.totalUsers}</p>
                </div>
              </div>
            </div>

            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30">
              <div className="rounded-card bg-surface-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">Total Invested</p>
                  <div className="h-9 w-9 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <DollarSign className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-bold text-white">{formatCurrency(summary.totalInvested)}</p>
                </div>
              </div>
            </div>

            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30">
              <div className="rounded-card bg-surface-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">Total ROI</p>
                  <div className="h-9 w-9 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-bold text-white">{formatCurrency(summary.totalROI)}</p>
                </div>
              </div>
            </div>

            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30">
              <div className="rounded-card bg-surface-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">Active Stakes</p>
                  <div className="h-9 w-9 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-bold text-white">{summary.activeStakes}</p>
                </div>
              </div>
            </div>
          </div>
        )}    

        {/* Search and Filters */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by username or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-surface-card border border-gray-700/30 text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                <span className="text-emerald-400 font-medium">{filteredUsers.length}</span>
                <span className="text-gray-400 ml-2">Results</span>
              </div>
            </div>
          </div>

        {/* Users List */}
        <div className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30">
          <div className="rounded-card bg-surface-card p-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="w-6 h-6 text-emerald-400 animate-spin" />
                <span className="ml-2 text-gray-400">Loading...</span>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No users found</p>
                <p className="text-gray-500 text-sm mt-2">Try adjusting your search criteria</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredUsers.map((user) => (
                  <div
                    key={user._id}
                    className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30"
                  >
                    <div className="rounded-card bg-surface-card p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="h-10 w-10 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                              <Users className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="text-lg font-medium text-white">{user.username || user.email}</h3>
                              <p className="text-gray-400 text-sm">{user.email}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              {user.activeStakes > 0 && (
                                <span className="px-2 py-1 rounded-full text-xs border font-medium bg-emerald-500/10 border-emerald-500/30 text-emerald-400">
                                  {user.activeStakes} Active
                                </span>
                              )}
                              <span className="px-2 py-1 rounded-full text-xs border font-medium bg-gray-500/10 border-gray-500/30 text-gray-400">
                                {user.totalStakes} Total Stakes
                              </span>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                            <div>
                              <span className="text-gray-400 text-sm">Total Invested</span>
                              <p className="text-white font-bold">{formatCurrency(user.totalInvested)}</p>
                            </div>
                            <div>
                              <span className="text-gray-400 text-sm">Total ROI</span>
                              <p className="text-emerald-400 font-bold">{formatCurrency(user.totalROI)}</p>
                              <p className="text-gray-500 text-xs">
                                {user.totalInvested > 0 ? formatPercent(user.totalROI, user.totalInvested) : '0%'}
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-400 text-sm">Total Withdrawn</span>
                              <p className="text-emerald-400 font-bold">{formatCurrency(user.totalWithdrawn)}</p>
                            </div>
                            <div>
                              <span className="text-gray-400 text-sm">Available Balance</span>
                              <p className="text-emerald-400 font-bold">
                                {formatCurrency(user.totalInvested + user.totalROI - user.totalWithdrawn)}
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-400 text-sm">Stake Activity</span>
                              <p className="text-white font-medium">{user.activeStakes}/{user.totalStakes}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
