"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, XCircle, DollarSign, User, Calendar, Search, RefreshCw, Filter, Eye, AlertCircle, Clock } from "lucide-react";
import { adminService } from "@/services/admin.service";
import { cn } from "@/lib";
import type { GetProcessedWithdrawalsResponse, GetProcessedWithdrawalsParams } from "@/types/backend";

export default function ProcessedWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<GetProcessedWithdrawalsResponse['data']['withdrawals']>([]);
  const [summary, setSummary] = useState<GetProcessedWithdrawalsResponse['data']['summary'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<'APPROVED' | 'REJECTED' | ''>('');
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<GetProcessedWithdrawalsResponse['data']['withdrawals'][0] | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProcessedWithdrawals();
  }, [statusFilter]);

  const loadProcessedWithdrawals = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: GetProcessedWithdrawalsParams = {};
      if (statusFilter) params.status = statusFilter;
      
      const response = await adminService.getProcessedWithdrawals(params);
      setWithdrawals(response.data.withdrawals);
      setSummary(response.data.summary);
    } catch (error: any) {
      console.error("Failed to load processed withdrawals:", error);
      if (error.response?.status === 404) {
        setError("Backend staking admin APIs are not implemented yet.");
      } else {
        setError(error.response?.data?.message || "Failed to load processed withdrawals");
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const filteredWithdrawals = withdrawals.filter(withdrawal =>
    (withdrawal.userId.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
     withdrawal.userId.email.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (statusFilter ? withdrawal.status === statusFilter : true)
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400';
      case 'REJECTED':
        return 'bg-red-500/10 border-red-500/30 text-red-400';
      default:
        return 'bg-gray-500/10 border-gray-500/30 text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'REJECTED':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-surface-card p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-badge bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">Processed Withdrawals</h1>
              <p className="text-gray-400 text-sm mt-1">View approved and rejected withdrawal requests</p>
            </div>
          </div>
          <button
            onClick={loadProcessedWithdrawals}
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

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-blue-500/20 via-blue-500/5 to-transparent border-blue-500/30">
              <div className="rounded-card bg-surface-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">Total Processed</p>
                  <div className="h-9 w-9 rounded-badge bg-blue-500/20 text-blue-400 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-bold text-white">{summary.totalCount}</p>
                </div>
              </div>
            </div>
            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30">
              <div className="rounded-card bg-surface-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">Approved</p>
                  <div className="h-9 w-9 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-bold text-white">{summary.approvedCount}</p>
                  <p className="text-sm text-emerald-400">{formatCurrency(summary.totalApproved)}</p>
                </div>
              </div>
            </div>
            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-red-500/20 via-red-500/5 to-transparent border-red-500/30">
              <div className="rounded-card bg-surface-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">Rejected</p>
                  <div className="h-9 w-9 rounded-badge bg-red-500/20 text-red-400 flex items-center justify-center">
                    <XCircle className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-bold text-white">{summary.rejectedCount}</p>
                  <p className="text-sm text-red-400">{formatCurrency(summary.totalRejected)}</p>
                </div>
              </div>
            </div>
            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-purple-500/20 via-purple-500/5 to-transparent border-purple-500/30">
              <div className="rounded-card bg-surface-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">Total Value</p>
                  <div className="h-9 w-9 rounded-badge bg-purple-500/20 text-purple-400 flex items-center justify-center">
                    <DollarSign className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-bold text-white">{formatCurrency(summary.totalApproved + summary.totalRejected)}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by username or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-surface-card border border-gray-700/30 text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="appearance-none pl-10 pr-8 py-2 rounded-lg bg-surface-card border border-gray-700/30 text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="">All Status</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {/* Withdrawals List */}
        <div className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30">
          <div className="rounded-card bg-surface-card p-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="w-6 h-6 text-emerald-400 animate-spin" />
                <span className="ml-2 text-gray-400">Loading...</span>
              </div>
            ) : filteredWithdrawals.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-400 mb-2">No processed withdrawals found</p>
                {error && error.includes("API not available") && (
                  <p className="text-gray-500 text-sm">The staking admin feature is not yet available. Backend APIs need to be implemented.</p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredWithdrawals.map((withdrawal) => (
                  <div
                    key={withdrawal.id}
                    className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30"
                  >
                    <div className="rounded-card bg-surface-card p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <span className={cn(
                              "px-2 py-1 rounded-full text-xs border font-medium flex items-center gap-1",
                              getStatusColor(withdrawal.status)
                            )}>
                              {getStatusIcon(withdrawal.status)}
                              {withdrawal.status}
                            </span>
                            <span className="text-sm text-gray-400">
                              Requested on {formatDate(withdrawal.requestedAt)}
                            </span>
                            {withdrawal.processedAt && (
                              <span className="text-sm text-gray-400">
                                • Processed on {formatDate(withdrawal.processedAt)}
                              </span>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                            <div>
                              <span className="text-gray-400 text-sm">User</span>
                              <p className="text-white font-medium">{withdrawal.userId.username}</p>
                              <p className="text-gray-500 text-xs">{withdrawal.userId.email}</p>
                            </div>
                            <div>
                              <span className="text-gray-400 text-sm">Amount</span>
                              <p className={cn(
                                "font-bold",
                                withdrawal.status === 'APPROVED' ? 'text-emerald-400' : 'text-red-400'
                              )}>
                                {formatCurrency(withdrawal.amount)}
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-400 text-sm">Processed By</span>
                              <p className="text-white font-medium">{withdrawal.processedBy?.username}</p>
                              <p className="text-gray-500 text-xs">{withdrawal.processedBy?.email}</p>
                            </div>
                            <div>
                              <span className="text-gray-400 text-sm">Stake Package</span>
                              <p className="text-white font-medium">{withdrawal.stakingId.packageType}</p>
                              <p className="text-gray-500 text-xs">{formatCurrency(withdrawal.stakingId.amount)} stake</p>
                            </div>
                          </div>

                          {/* Transaction Hash for approved withdrawals */}
                          {withdrawal.status === 'APPROVED' && withdrawal.transactionHash && (
                            <div className="mb-2">
                              <span className="text-gray-400 text-sm">Transaction Hash:</span>
                              <p className="text-emerald-400 font-mono text-xs break-all">{withdrawal.transactionHash}</p>
                            </div>
                          )}

                          {/* Rejection reason for rejected withdrawals */}
                          {withdrawal.status === 'REJECTED' && withdrawal.rejectionReason && (
                            <div className="mb-2">
                              <span className="text-gray-400 text-sm">Rejection Reason:</span>
                              <p className="text-red-400 text-sm">{withdrawal.rejectionReason}</p>
                            </div>
                          )}

                          {/* Admin notes */}
                          {withdrawal.adminNotes && (
                            <div className="mb-2">
                              <span className="text-gray-400 text-sm">Admin Notes:</span>
                              <p className="text-gray-300 text-sm">{withdrawal.adminNotes}</p>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => {
                            setSelectedWithdrawal(withdrawal);
                            setShowDetailsModal(true);
                          }}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors bg-gray-700 hover:bg-gray-600 text-white ml-4"
                        >
                          <Eye className="w-4 h-4" />
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Details Modal */}
        {showDetailsModal && selectedWithdrawal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="rounded-card bg-surface-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-white">Withdrawal Details</h3>
                  <button
                    onClick={() => {
                      setShowDetailsModal(false);
                      setSelectedWithdrawal(null);
                    }}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    ×
                  </button>
                </div>
                
                <div className="space-y-4">
                  {/* Status and Amount */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-surface-card/50 rounded-lg p-3">
                      <span className="text-gray-400 text-sm">Status</span>
                      <div className={cn(
                        "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs border font-medium mt-1",
                        getStatusColor(selectedWithdrawal.status)
                      )}>
                        {getStatusIcon(selectedWithdrawal.status)}
                        {selectedWithdrawal.status}
                      </div>
                    </div>
                    <div className="bg-surface-card/50 rounded-lg p-3">
                      <span className="text-gray-400 text-sm">Amount</span>
                      <p className={cn(
                        "font-bold text-lg mt-1",
                        selectedWithdrawal.status === 'APPROVED' ? 'text-emerald-400' : 'text-red-400'
                      )}>
                        {formatCurrency(selectedWithdrawal.amount)}
                      </p>
                    </div>
                  </div>

                  {/* User Information */}
                  <div className="bg-surface-card/50 rounded-lg p-3">
                    <h4 className="text-white font-medium mb-2">User Information</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-400">Username:</span>
                        <p className="text-white">{selectedWithdrawal.userId.username}</p>
                      </div>
                      <div>
                        <span className="text-gray-400">Email:</span>
                        <p className="text-white">{selectedWithdrawal.userId.email}</p>
                      </div>
                    </div>
                  </div>

                  {/* Stake Information */}
                  <div className="bg-surface-card/50 rounded-lg p-3">
                    <h4 className="text-white font-medium mb-2">Stake Information</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-400">Package Type:</span>
                        <p className="text-white">{selectedWithdrawal.stakingId.packageType}</p>
                      </div>
                      <div>
                        <span className="text-gray-400">Stake Amount:</span>
                        <p className="text-white">{formatCurrency(selectedWithdrawal.stakingId.amount)}</p>
                      </div>
                      <div>
                        <span className="text-gray-400">Start Date:</span>
                        <p className="text-white">{formatDate(selectedWithdrawal.stakingId.startDate)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Processing Information */}
                  <div className="bg-surface-card/50 rounded-lg p-3">
                    <h4 className="text-white font-medium mb-2">Processing Information</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-400">Requested At:</span>
                        <p className="text-white">{formatDate(selectedWithdrawal.requestedAt)}</p>
                      </div>
                      <div>
                        <span className="text-gray-400">Processed At:</span>
                        <p className="text-white">{selectedWithdrawal.processedAt ? formatDate(selectedWithdrawal.processedAt) : 'N/A'}</p>
                      </div>
                      <div>
                        <span className="text-gray-400">Processed By:</span>
                        <p className="text-white">{selectedWithdrawal.processedBy?.username || 'N/A'}</p>
                      </div>
                      <div>
                        <span className="text-gray-400">Processor Email:</span>
                        <p className="text-white">{selectedWithdrawal.processedBy?.email || 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Transaction Hash (for approved) */}
                  {selectedWithdrawal.status === 'APPROVED' && selectedWithdrawal.transactionHash && (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3">
                      <h4 className="text-emerald-400 font-medium mb-2">Transaction Information</h4>
                      <div className="text-sm">
                        <span className="text-gray-400">Transaction Hash:</span>
                        <p className="text-emerald-400 font-mono text-xs break-all mt-1">{selectedWithdrawal.transactionHash}</p>
                      </div>
                    </div>
                  )}

                  {/* Rejection Reason (for rejected) */}
                  {selectedWithdrawal.status === 'REJECTED' && selectedWithdrawal.rejectionReason && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                      <h4 className="text-red-400 font-medium mb-2">Rejection Information</h4>
                      <div className="text-sm">
                        <span className="text-gray-400">Reason:</span>
                        <p className="text-red-400 mt-1">{selectedWithdrawal.rejectionReason}</p>
                      </div>
                    </div>
                  )}

                  {/* Admin Notes */}
                  {selectedWithdrawal.adminNotes && (
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                      <h4 className="text-blue-400 font-medium mb-2">Admin Notes</h4>
                      <p className="text-gray-300 text-sm">{selectedWithdrawal.adminNotes}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
