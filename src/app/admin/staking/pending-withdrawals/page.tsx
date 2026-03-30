"use client";

import { useState, useEffect } from "react";
import { Clock, AlertCircle, CheckCircle2, XCircle, DollarSign, User, Calendar, Search, RefreshCw, Eye } from "lucide-react";
import { adminService } from "@/services/admin.service";
import { cn } from "@/lib";
import type { GetPendingWithdrawalsResponse, ApproveWithdrawalPayload, RejectWithdrawalPayload } from "@/types/backend";

export default function PendingWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<GetPendingWithdrawalsResponse['data']['withdrawals']>([]);
  const [summary, setSummary] = useState<GetPendingWithdrawalsResponse['data']['summary'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<GetPendingWithdrawalsResponse['data']['withdrawals'][0] | null>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [approveForm, setApproveForm] = useState({ transactionHash: "", adminNotes: "" });
  const [rejectForm, setRejectForm] = useState({ rejectionReason: "", adminNotes: "" });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPendingWithdrawals();
  }, []);

  const loadPendingWithdrawals = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminService.getPendingWithdrawals();
      setWithdrawals(response.data.withdrawals);
      setSummary(response.data.summary);
    } catch (error: any) {
      console.error("Failed to load pending withdrawals:", error);
      if (error.response?.status === 404) {
        setError("Backend staking admin APIs are not implemented yet.");
      } else {
        setError(error.response?.data?.message || "Failed to load pending withdrawals");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedWithdrawal || !approveForm.transactionHash) {
      setError("Transaction hash is required");
      return;
    }

    try {
      setActionLoading(selectedWithdrawal.id);
      setError(null);
      
      const payload: ApproveWithdrawalPayload = {
        transactionHash: approveForm.transactionHash,
        adminNotes: approveForm.adminNotes || undefined
      };

      await adminService.approveWithdrawal(selectedWithdrawal.id, payload);
      
      // Reset form and close modal
      setApproveForm({ transactionHash: "", adminNotes: "" });
      setShowApproveModal(false);
      setSelectedWithdrawal(null);
      
      // Reload data
      await loadPendingWithdrawals();
      
      alert("Withdrawal approved successfully!");
    } catch (error: any) {
      console.error("Failed to approve withdrawal:", error);
      if (error.response?.status === 404) {
        setError("Backend API not available yet. This feature is still being implemented.");
      } else {
        setError(error.response?.data?.message || "Failed to approve withdrawal");
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    if (!selectedWithdrawal || !rejectForm.rejectionReason) {
      setError("Rejection reason is required");
      return;
    }

    try {
      setActionLoading(selectedWithdrawal.id);
      setError(null);
      
      const payload: RejectWithdrawalPayload = {
        rejectionReason: rejectForm.rejectionReason,
        adminNotes: rejectForm.adminNotes || undefined
      };

      await adminService.rejectWithdrawal(selectedWithdrawal.id, payload);
      
      // Reset form and close modal
      setRejectForm({ rejectionReason: "", adminNotes: "" });
      setShowRejectModal(false);
      setSelectedWithdrawal(null);
      
      // Reload data
      await loadPendingWithdrawals();
      
      alert("Withdrawal rejected successfully!");
    } catch (error: any) {
      console.error("Failed to reject withdrawal:", error);
      if (error.response?.status === 404) {
        setError("Backend API not available yet. This feature is still being implemented.");
      } else {
        setError(error.response?.data?.message || "Failed to reject withdrawal");
      }
    } finally {
      setActionLoading(null);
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
    withdrawal.userId.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    withdrawal.userId.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    withdrawal.walletAddress.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-surface-card p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-badge bg-yellow-500/20 text-yellow-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">Pending Withdrawals</h1>
              <p className="text-gray-400 text-sm mt-1">Review and process withdrawal requests</p>
            </div>
          </div>
          <button
            onClick={loadPendingWithdrawals}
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-yellow-500/20 via-yellow-500/5 to-transparent border-yellow-500/30">
              <div className="rounded-card bg-surface-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">Pending Requests</p>
                  <div className="h-9 w-9 rounded-badge bg-yellow-500/20 text-yellow-400 flex items-center justify-center">
                    <Clock className="w-4 h-4" />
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
                  <p className="text-sm text-gray-400">Total Amount</p>
                  <div className="h-9 w-9 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <DollarSign className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-bold text-white">{formatCurrency(summary.totalAmount)}</p>
                </div>
              </div>
            </div>
            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-blue-500/20 via-blue-500/5 to-transparent border-blue-500/30">
              <div className="rounded-card bg-surface-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">Average Amount</p>
                  <div className="h-9 w-9 rounded-badge bg-blue-500/20 text-blue-400 flex items-center justify-center">
                    <DollarSign className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-2xl font-bold text-white">
                    {summary.totalCount > 0 ? formatCurrency(summary.totalAmount / summary.totalCount) : formatCurrency(0)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by username, email, or wallet address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-surface-card border border-gray-700/30 text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500"
          />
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
                <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-400 mb-2">No pending withdrawals found</p>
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
                            <span className="px-2 py-1 rounded-full text-xs border font-medium bg-yellow-500/10 border-yellow-500/30 text-yellow-400">
                              PENDING
                            </span>
                            <span className="text-sm text-gray-400">
                              Requested on {formatDate(withdrawal.requestedAt)}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                            <div>
                              <span className="text-gray-400 text-sm">User</span>
                              <p className="text-white font-medium">{withdrawal.userId.username}</p>
                              <p className="text-gray-500 text-xs">{withdrawal.userId.email}</p>
                            </div>
                            <div>
                              <span className="text-gray-400 text-sm">Amount</span>
                              <p className="text-emerald-400 font-bold">{formatCurrency(withdrawal.amount)}</p>
                            </div>
                            <div>
                              <span className="text-gray-400 text-sm">Wallet Address</span>
                              <p className="text-white font-mono text-xs truncate">{withdrawal.walletAddress}</p>
                            </div>
                            <div>
                              <span className="text-gray-400 text-sm">Stake Package</span>
                              <p className="text-white font-medium">{withdrawal.stakingId.packageType}</p>
                              <p className="text-gray-500 text-xs">{formatCurrency(withdrawal.stakingId.amount)} stake</p>
                            </div>
                          </div>

                          {withdrawal.notes && (
                            <div className="mb-4">
                              <span className="text-gray-400 text-sm">Notes:</span>
                              <p className="text-gray-300 text-sm mt-1">{withdrawal.notes}</p>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                          <button
                            onClick={() => {
                              setSelectedWithdrawal(withdrawal);
                              setShowApproveModal(true);
                            }}
                            disabled={actionLoading === withdrawal.id}
                            className={cn(
                              "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                              "bg-emerald-500 hover:bg-emerald-600 text-white",
                              "disabled:opacity-50 disabled:cursor-not-allowed"
                            )}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              setSelectedWithdrawal(withdrawal);
                              setShowRejectModal(true);
                            }}
                            disabled={actionLoading === withdrawal.id}
                            className={cn(
                              "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                              "bg-red-500 hover:bg-red-600 text-white",
                              "disabled:opacity-50 disabled:cursor-not-allowed"
                            )}
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Approve Modal */}
        {showApproveModal && selectedWithdrawal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30 max-w-md w-full">
              <div className="rounded-card bg-surface-card p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Approve Withdrawal</h3>
                
                <div className="mb-4">
                  <p className="text-gray-400 text-sm mb-2">Withdrawal Details:</p>
                  <div className="bg-surface-card/50 rounded-lg p-3 space-y-1">
                    <p className="text-sm"><span className="text-gray-400">User:</span> <span className="text-white">{selectedWithdrawal.userId.username}</span></p>
                    <p className="text-sm"><span className="text-gray-400">Amount:</span> <span className="text-emerald-400 font-bold">{formatCurrency(selectedWithdrawal.amount)}</span></p>
                    <p className="text-sm"><span className="text-gray-400">Wallet:</span> <span className="text-white font-mono text-xs">{selectedWithdrawal.walletAddress}</span></p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Transaction Hash <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={approveForm.transactionHash}
                      onChange={(e) => setApproveForm(prev => ({ ...prev, transactionHash: e.target.value }))}
                      className="w-full px-4 py-2 rounded-lg bg-surface-card border border-gray-700/30 text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500"
                      placeholder="0x..."
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Admin Notes
                    </label>
                    <textarea
                      value={approveForm.adminNotes}
                      onChange={(e) => setApproveForm(prev => ({ ...prev, adminNotes: e.target.value }))}
                      className="w-full px-4 py-2 rounded-lg bg-surface-card border border-gray-700/30 text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 resize-none"
                      placeholder="Optional notes about this approval"
                      rows={3}
                    />
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={handleApprove}
                    disabled={actionLoading === selectedWithdrawal.id}
                    className={cn(
                      "flex-1 px-4 py-2 rounded-lg font-medium transition-colors",
                      "bg-emerald-500 hover:bg-emerald-600 text-white",
                      "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                  >
                    {actionLoading === selectedWithdrawal.id ? 'Processing...' : 'Approve'}
                  </button>
                  <button
                    onClick={() => {
                      setShowApproveModal(false);
                      setSelectedWithdrawal(null);
                      setApproveForm({ transactionHash: "", adminNotes: "" });
                    }}
                    className="flex-1 px-4 py-2 rounded-lg font-medium bg-gray-700 hover:bg-gray-600 text-white transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Reject Modal */}
        {showRejectModal && selectedWithdrawal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-red-500/20 via-red-500/5 to-transparent border-red-500/30 max-w-md w-full">
              <div className="rounded-card bg-surface-card p-6">
                <h3 className="text-xl font-semibold text-white mb-4">Reject Withdrawal</h3>
                
                <div className="mb-4">
                  <p className="text-gray-400 text-sm mb-2">Withdrawal Details:</p>
                  <div className="bg-surface-card/50 rounded-lg p-3 space-y-1">
                    <p className="text-sm"><span className="text-gray-400">User:</span> <span className="text-white">{selectedWithdrawal.userId.username}</span></p>
                    <p className="text-sm"><span className="text-gray-400">Amount:</span> <span className="text-red-400 font-bold">{formatCurrency(selectedWithdrawal.amount)}</span></p>
                    <p className="text-sm"><span className="text-gray-400">Wallet:</span> <span className="text-white font-mono text-xs">{selectedWithdrawal.walletAddress}</span></p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Rejection Reason <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      value={rejectForm.rejectionReason}
                      onChange={(e) => setRejectForm(prev => ({ ...prev, rejectionReason: e.target.value }))}
                      className="w-full px-4 py-2 rounded-lg bg-surface-card border border-gray-700/30 text-white placeholder-gray-400 focus:outline-none focus:border-red-500 resize-none"
                      placeholder="Explain why this withdrawal is being rejected"
                      rows={3}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Admin Notes
                    </label>
                    <textarea
                      value={rejectForm.adminNotes}
                      onChange={(e) => setRejectForm(prev => ({ ...prev, adminNotes: e.target.value }))}
                      className="w-full px-4 py-2 rounded-lg bg-surface-card border border-gray-700/30 text-white placeholder-gray-400 focus:outline-none focus:border-red-500 resize-none"
                      placeholder="Additional notes for internal use"
                      rows={2}
                    />
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={handleReject}
                    disabled={actionLoading === selectedWithdrawal.id}
                    className={cn(
                      "flex-1 px-4 py-2 rounded-lg font-medium transition-colors",
                      "bg-red-500 hover:bg-red-600 text-white",
                      "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                  >
                    {actionLoading === selectedWithdrawal.id ? 'Processing...' : 'Reject'}
                  </button>
                  <button
                    onClick={() => {
                      setShowRejectModal(false);
                      setSelectedWithdrawal(null);
                      setRejectForm({ rejectionReason: "", adminNotes: "" });
                    }}
                    className="flex-1 px-4 py-2 rounded-lg font-medium bg-gray-700 hover:bg-gray-600 text-white transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
