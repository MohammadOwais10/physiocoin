"use client";

import { useState, useEffect } from "react";
import { TrendingUp, Shield, DollarSign, Users, ArrowUpRight, ArrowDownRight, RefreshCw, AlertCircle } from "lucide-react";
import { adminService } from "@/services/admin.service";
import { cn } from "@/lib";
import type { GetSystemStatsResponse } from "@/types/backend";

export default function SystemStatsPage() {
  const [stats, setStats] = useState<GetSystemStatsResponse['data'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSystemStats();
  }, []);

  const loadSystemStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminService.getSystemStats();
      setStats(response.data);
    } catch (error: any) {
      console.error("Failed to load system stats:", error);
      if (error.response?.status === 404) {
        setError("Backend staking admin APIs are not implemented yet.");
      } else {
        setError(error.response?.data?.message || "Failed to load system stats");
      }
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

  return (
    <div className="min-h-screen bg-surface-card p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">System Statistics</h1>
              <p className="text-gray-400 text-sm mt-1">Overview of staking system performance</p>
            </div>
          </div>
          <button
            onClick={loadSystemStats}
            disabled={loading}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg transition-colors",
              "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400",
              "hover:bg-emerald-500/20",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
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

        {stats && (
          <>
            {/* Main Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30">
                <div className="rounded-card bg-surface-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-12 w-12 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <DollarSign className="w-6 h-6" />
                    </div>
                    <div className="flex items-center gap-1 text-emerald-400">
                      <ArrowUpRight className="w-4 h-4" />
                      <span className="text-sm font-medium">Total Value</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-white mb-2">{formatCurrency(stats.totalSystemValue)}</p>
                    <p className="text-gray-400 text-sm">Total system value including all stakes and returns</p>
                  </div>
                </div>
              </div>

              <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30">
                <div className="rounded-card bg-surface-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-12 w-12 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <div className="flex items-center gap-1 text-emerald-400">
                      <ArrowUpRight className="w-4 h-4" />
                      <span className="text-sm font-medium">Net Profit</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-white mb-2">{formatCurrency(stats.netSystemProfit)}</p>
                    <p className="text-gray-400 text-sm">Net profit across all staking activities</p>
                  </div>
                </div>
              </div>

              <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30">
                <div className="rounded-card bg-surface-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-12 w-12 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <Shield className="w-6 h-6" />
                    </div>
                    <div className="flex items-center gap-1 text-emerald-400">
                      <Users className="w-4 h-4" />
                      <span className="text-sm font-medium">Active Stakes</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-white mb-2">{stats.staking.activeStakes}</p>
                    <p className="text-gray-400 text-sm">Currently active staking positions</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Stats Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Staking Statistics */}
              <div className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30">
                <div className="rounded-card bg-surface-card p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="h-10 w-10 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <Shield className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-semibold text-white">Staking Statistics</h2>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-emerald-500/5 rounded-lg">
                      <div>
                        <p className="text-white font-medium">Total Staked</p>
                        <p className="text-gray-400 text-sm">Amount currently staked</p>
                      </div>
                      <p className="text-emerald-400 font-bold">{formatCurrency(stats.staking.totalStaked)}</p>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-blue-500/5 rounded-lg">
                      <div>
                        <p className="text-white font-medium">Total ROI Generated</p>
                        <p className="text-gray-400 text-sm">Returns on investments</p>
                      </div>
                      <p className="text-emerald-400 font-bold">{formatCurrency(stats.staking.totalROI)}</p>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-emerald-500/5 rounded-lg">
                      <div>
                        <p className="text-white font-medium">Active Stakes</p>
                        <p className="text-gray-400 text-sm">Currently active positions</p>
                      </div>
                      <div className="text-right">
                        <p className="text-emerald-400 font-bold">{stats.staking.activeStakes}</p>
                        <p className="text-gray-500 text-sm">of {stats.staking.totalStakes} total</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-emerald-500/5 rounded-lg">
                      <div>
                        <p className="text-white font-medium">Completion Rate</p>
                        <p className="text-gray-400 text-sm">Stakes completed</p>
                      </div>
                      <p className="text-emerald-400 font-bold">
                        {formatPercent(stats.staking.totalStakes - stats.staking.activeStakes, stats.staking.totalStakes)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Withdrawal Statistics */}
              <div className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30">
                <div className="rounded-card bg-surface-card p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="h-10 w-10 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-semibold text-white">Withdrawal Statistics</h2>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-blue-500/5 rounded-lg">
                      <div>
                        <p className="text-white font-medium">Total Requests</p>
                        <p className="text-gray-400 text-sm">All withdrawal requests</p>
                      </div>
                      <p className="text-blue-400 font-bold">{stats.withdrawals.totalRequests}</p>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-emerald-500/5 rounded-lg">
                      <div>
                        <p className="text-white font-medium">Approved Amount</p>
                        <p className="text-gray-400 text-sm">Successfully withdrawn</p>
                      </div>
                      <p className="text-emerald-400 font-bold">{formatCurrency(stats.withdrawals.totalApproved)}</p>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-emerald-500/5 rounded-lg">
                      <div>
                        <p className="text-white font-medium">Pending Amount</p>
                        <p className="text-gray-400 text-sm">Awaiting processing</p>
                      </div>
                      <p className="text-emerald-400 font-bold">{formatCurrency(stats.withdrawals.pendingAmount)}</p>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-emerald-500/5 rounded-lg">
                      <div>
                        <p className="text-white font-medium">Rejected Amount</p>
                        <p className="text-gray-400 text-sm">Denied withdrawals</p>
                      </div>
                      <p className="text-emerald-400 font-bold">{formatCurrency(stats.withdrawals.totalRejected)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Withdrawal Status Breakdown */}
            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30">
              <div className="rounded-card bg-surface-card p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-10 w-10 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Withdrawal Status Breakdown</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
                    <div className="text-2xl font-bold text-emerald-400 mb-2">{stats.withdrawals.totalRequests}</div>
                    <p className="text-gray-400 text-sm">Total Requests</p>
                    <div className="mt-2 w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '100%' }}></div>
                    </div>
                  </div>
                  
                  <div className="text-center p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
                    <div className="text-2xl font-bold text-emerald-400 mb-2">{stats.withdrawals.approvedCount}</div>
                    <p className="text-gray-400 text-sm">Approved</p>
                    <div className="mt-2 w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-emerald-500 h-2 rounded-full" style={{ 
                        width: formatPercent(stats.withdrawals.approvedCount, stats.withdrawals.totalRequests).replace('%', '') 
                      }}></div>
                    </div>
                  </div>
                  
                  <div className="text-center p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
                    <div className="text-2xl font-bold text-emerald-400 mb-2">{stats.withdrawals.pendingCount}</div>
                    <p className="text-gray-400 text-sm">Pending</p>
                    <div className="mt-2 w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-emerald-500 h-2 rounded-full" style={{ 
                        width: formatPercent(stats.withdrawals.pendingCount, stats.withdrawals.totalRequests).replace('%', '') 
                      }}></div>
                    </div>
                  </div>
                  
                  <div className="text-center p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
                    <div className="text-2xl font-bold text-emerald-400 mb-2">{stats.withdrawals.rejectedCount}</div>
                    <p className="text-gray-400 text-sm">Rejected</p>
                    <div className="mt-2 w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-emerald-500 h-2 rounded-full" style={{ 
                        width: formatPercent(stats.withdrawals.rejectedCount, stats.withdrawals.totalRequests).replace('%', '') 
                      }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30">
                <div className="rounded-card bg-surface-card p-6 text-center">
                  <div className="text-3xl font-bold text-emerald-400 mb-2">
                    {stats.staking.totalStaked > 0 ? formatPercent(stats.staking.totalROI, stats.staking.totalStaked) : '0%'}
                  </div>
                  <p className="text-white font-medium mb-1">Average ROI Rate</p>
                  <p className="text-gray-400 text-sm">Total ROI relative to total staked</p>
                </div>
              </div>

              <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30">
                <div className="rounded-card bg-surface-card p-6 text-center">
                  <div className="text-3xl font-bold text-emerald-400 mb-2">
                    {stats.withdrawals.totalRequests > 0 ? formatPercent(stats.withdrawals.approvedCount, stats.withdrawals.totalRequests) : '0%'}
                  </div>
                  <p className="text-white font-medium mb-1">Approval Rate</p>
                  <p className="text-gray-400 text-sm">Approved vs total requests</p>
                </div>
              </div>

              <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30">
                <div className="rounded-card bg-surface-card p-6 text-center">
                  <div className="text-3xl font-bold text-emerald-400 mb-2">
                    {stats.staking.totalStakes > 0 ? (stats.staking.totalStaked / stats.staking.totalStakes).toFixed(0) : '0'}
                  </div>
                  <p className="text-white font-medium mb-1">Average Stake Size</p>
                  <p className="text-gray-400 text-sm">Average amount per stake</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
