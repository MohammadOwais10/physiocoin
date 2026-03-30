"use client";

import { useState, useEffect } from "react";
import { Shield, TrendingUp, Clock, DollarSign, ArrowUpRight, History, RefreshCw, AlertCircle, CheckCircle2, Wallet } from "lucide-react";
import { stakingService } from "@/services/staking.service";
import { cn } from "@/lib";
import type { GetStakingSummaryResponse, Stake, GetAvailableWithdrawalResponse, WithdrawalRequestPayload } from "@/types/backend";

// ── Stat Card Component ──
interface StatCardProps {
  title: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  accent?: "green" | "red";
}

function GlassStat({ title, value, sub, icon, accent = "green" }: StatCardProps) {
  const accentMap = {
    red: "from-brand-red/20 via-brand-red/5 to-transparent border-brand-red/30",
    green: "from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30",
  };
  const iconMap = {
    red: "bg-brand-red/20 text-brand-red",
    green: "bg-emerald-500/20 text-emerald-400",
  };
  return (
    <div className={cn("relative rounded-card p-[1px] bg-gradient-to-br", accentMap[accent])}>
      <div className="rounded-card bg-surface-card p-5 h-full flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-400">{title}</p>
          <div className={cn("h-9 w-9 rounded-badge flex items-center justify-center", iconMap[accent])}>
            {icon}
          </div>
        </div>
        <div>
          <p className="text-2xl font-bold text-white leading-tight">{value}</p>
          {sub && <p className="text-sm text-gray-500 mt-0.5">{sub}</p>}
        </div>
      </div>
    </div>
  );
}

export default function StakingPage() {
  const [summary, setSummary] = useState<GetStakingSummaryResponse | null>(null);
  const [stakes, setStakes] = useState<Stake[]>([]);
  const [selectedStake, setSelectedStake] = useState<Stake | null>(null);
  const [availableWithdrawal, setAvailableWithdrawal] = useState<GetAvailableWithdrawalResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [withdrawalLoading, setWithdrawalLoading] = useState(false);
  const [roiLoading, setRoiLoading] = useState(false);
  const [withdrawalRequestLoading, setWithdrawalRequestLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'withdraw'>('overview');
  const [error, setError] = useState<string | null>(null);
  const [withdrawalForm, setWithdrawalForm] = useState({
    amount: '',
    walletAddress: '',
    notes: ''
  });
  const [withdrawalForms, setWithdrawalForms] = useState<{ [key: string]: { amount: string; walletAddress: string; notes: string } }>({});
  const [withdrawalRequestLoadingByStake, setWithdrawalRequestLoadingByStake] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    loadStakingData();
  }, []);

  const loadStakingData = async () => {
    try {
      setLoading(true);
      setError(null);
      const summaryData = await stakingService.getSummary();
      setSummary(summaryData);
      setStakes(summaryData.data.stakes);
    } catch (error: any) {
      console.error("Failed to load staking data:", error);
      
      // Check if it's a 404 error (backend not implemented)
      if (error.response?.status === 404) {
        setError("Backend staking APIs are not implemented yet. Showing demo data for preview.");
        
        // Set mock data for demonstration
        const mockSummary = {
          success: true,
          data: {
            totalInvested: 1500,
            totalROI: 210,
            totalWithdrawn: 0,
            activeStakes: 2,
            totalAvailable: 1710,
            netProfit: 210,
            activeStakesCount: 2,
            totalStakesCount: 2,
            stakes: [
              {
                id: "demo-1",
                amount: 1000,
                startDate: "2024-01-15T06:43:02.506Z",
                endDate: "2025-01-15T06:43:02.506Z",
                totalReturn: 1150,
                withdrawnAmount: 0,
                isActive: true,
                packageType: "STARTER",
                transactionHash: "0x8f82b11c1353548d5e95e03ca06d4465650e69d1208633ddf9aafd9b63daa80e",
                roiAccrued: 150,
                elapsedMonths: 3,
                remainingDays: 274,
                totalPotentialROI: 150,
                availableForWithdrawal: 0,
                withdrawalPercentage: 0,
                createdAt: "2024-01-15T06:43:02.507Z",
                // Legacy fields for compatibility
                lockPeriod: 12,
                apy: 15,
                status: 'active' as const,
                totalROI: 150,
                withdrawalStage: 'locked' as const,
                unlockDate: "2025-01-15T06:43:02.506Z",
              },
              {
                id: "demo-2",
                amount: 500,
                startDate: "2023-12-01T06:43:02.506Z",
                endDate: "2024-06-01T06:43:02.506Z",
                totalReturn: 560,
                withdrawnAmount: 0,
                isActive: true,
                packageType: "PROFESSIONAL",
                transactionHash: "0x8f82b11c1353548d5e95e03ca06d4465650e69d1208633ddf9aafd9b63daa80e",
                roiAccrued: 60,
                elapsedMonths: 4,
                remainingDays: 61,
                totalPotentialROI: 60,
                availableForWithdrawal: 280,
                withdrawalPercentage: 50,
                createdAt: "2023-12-01T06:43:02.507Z",
                // Legacy fields for compatibility
                lockPeriod: 6,
                apy: 12,
                status: 'active' as const,
                totalROI: 60,
                withdrawalStage: 'partial_unlocked' as const,
                unlockDate: "2024-06-01T06:43:02.506Z",
              }
            ]
          }
        };
        setSummary(mockSummary);
        setStakes(mockSummary.data.stakes);
      } else {
        setError(error.response?.data?.error?.message || "Failed to load staking data");
        
        // Set empty data to prevent UI crashes
        setSummary({
          success: true,
          data: {
            totalInvested: 0,
            totalROI: 0,
            totalWithdrawn: 0,
            activeStakes: 0,
            totalAvailable: 0,
            netProfit: 0,
            activeStakesCount: 0,
            totalStakesCount: 0,
            stakes: []
          }
        });
        setStakes([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateROI = async () => {
    try {
      setRoiLoading(true);
      await stakingService.updateROI();
      await loadStakingData();
    } catch (error: any) {
      console.error("Failed to update ROI:", error);
      if (error.response?.status === 404) {
        setError("Staking API not available yet. The backend endpoints are not implemented.");
      } else {
        setError(error.response?.data?.error?.message || "Failed to update ROI");
      }
    } finally {
      setRoiLoading(false);
    }
  };

  const handleStakeSelect = async (stake: Stake) => {
    setSelectedStake(stake);
    try {
      setWithdrawalLoading(true);
      setError(null);
      
      // Call the real API to get available withdrawal info
      const withdrawalData = await stakingService.getAvailableWithdrawal(stake.id);
      setAvailableWithdrawal(withdrawalData);
      
      console.log("Available withdrawal data:", withdrawalData);
    } catch (error: any) {
      console.error("Failed to get available withdrawal:", error);
      
      // If API fails, show stake data directly for demo
      if (error.response?.status === 404) {
        setError("Withdrawal API not available yet. Using stake data for demo.");
        setAvailableWithdrawal({
          success: true,
          data: {
            stakeId: stake.id,
            totalInvested: stake.amount,
            totalROI: getTotalROI(stake),
            totalReturn: stake.totalReturn,
            withdrawnAmount: stake.withdrawnAmount,
            availableForWithdrawal: stake.availableForWithdrawal,
            withdrawalStage: getWithdrawalStage(stake),
            elapsedMonths: stake.elapsedMonths,
            remainingDays: stake.remainingDays,
            withdrawalRules: {
              partialUnlockPercentage: 50,
              fullUnlockAfterMonths: 12,
              earlyWithdrawalPenalty: 10
            }
          }
        });
      } else {
        setError(error.response?.data?.error?.message || "Failed to get withdrawal information");
      }
    } finally {
      setWithdrawalLoading(false);
    }
  };

  const handleWithdrawalRequest = async () => {
    if (!selectedStake || !withdrawalForm.amount || !withdrawalForm.walletAddress) {
      setError("Please fill in all required fields");
      return;
    }

    // Validate amount
    const amount = parseFloat(withdrawalForm.amount);
    const maxAmount = availableWithdrawal?.data.availableForWithdrawal || selectedStake.availableForWithdrawal;
    
    if (amount <= 0) {
      setError("Amount must be greater than 0");
      return;
    }
    
    if (amount > maxAmount) {
      setError(`Amount cannot exceed ${formatCurrency(maxAmount)}`);
      return;
    }

    try {
      setWithdrawalRequestLoading(true);
      setError(null);
      
      const payload: WithdrawalRequestPayload = {
        stakingId: selectedStake.id,
        amount: amount,
        walletAddress: withdrawalForm.walletAddress,
        notes: withdrawalForm.notes || undefined
      };

      console.log("Submitting withdrawal request:", payload);
      
      // Call the real API
      const response = await stakingService.createWithdrawalRequest(payload);
      console.log("Withdrawal request response:", response);
      
      // Reset form
      setWithdrawalForm({ amount: '', walletAddress: '', notes: '' });
      
      // Reload data to update the UI
      await loadStakingData();
      
      // Show success message
      alert(`Withdrawal request submitted successfully! Request ID: ${response.data.id}`);
      
      // Clear selected stake and withdrawal data
      setSelectedStake(null);
      setAvailableWithdrawal(null);
      
    } catch (error: any) {
      console.error("Failed to create withdrawal request:", error);
      
      if (error.response?.status === 404) {
        setError("Withdrawal request API not available yet. This feature is still being implemented.");
      } else {
        setError(error.response?.data?.error?.message || "Failed to submit withdrawal request");
      }
    } finally {
      setWithdrawalRequestLoading(false);
    }
  };

  const updateWithdrawalForm = (stakeId: string, field: 'amount' | 'walletAddress' | 'notes', value: string) => {
    setWithdrawalForms(prev => ({
      ...prev,
      [stakeId]: {
        ...prev[stakeId],
        [field]: value
      }
    }));
  };

  const handleWithdrawalRequestForStake = async (stake: Stake) => {
    const form = withdrawalForms[stake.id];
    if (!form?.amount || !form?.walletAddress) {
      setError("Please fill in all required fields");
      return;
    }

    // Validate amount
    const amount = parseFloat(form.amount);
    const maxAmount = stake.availableForWithdrawal || 0;
    
    if (amount <= 0) {
      setError("Amount must be greater than 0");
      return;
    }
    
    if (amount > maxAmount) {
      setError(`Amount cannot exceed ${formatCurrency(maxAmount)}`);
      return;
    }

    try {
      setWithdrawalRequestLoadingByStake(prev => ({ ...prev, [stake.id]: true }));
      setError(null);
      
      const payload: WithdrawalRequestPayload = {
        stakingId: stake.id,
        amount: amount,
        walletAddress: form.walletAddress,
        notes: form.notes || undefined
      };

      console.log("Submitting withdrawal request:", payload);
      
      // Call the real API
      const response = await stakingService.createWithdrawalRequest(payload);
      console.log("Withdrawal request response:", response);
      
      // Reset form for this stake
      setWithdrawalForms(prev => ({
        ...prev,
        [stake.id]: { amount: '', walletAddress: '', notes: '' }
      }));
      
      // Reload data to update the UI
      await loadStakingData();
      
      // Show success message
      alert(`Withdrawal request submitted successfully! Request ID: ${response.data.id}`);
      
    } catch (error: any) {
      console.error("Failed to create withdrawal request:", error);
      
      if (error.response?.status === 404) {
        setError("Withdrawal request API not available yet. This feature is still being implemented.");
      } else {
        setError(error.response?.data?.error?.message || "Failed to submit withdrawal request");
      }
    } finally {
      setWithdrawalRequestLoadingByStake(prev => ({ ...prev, [stake.id]: false }));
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

  const getStatusColor = (status: string | boolean) => {
    // Handle both isActive boolean and status string
    if (status === true || status === 'active') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    if (status === false || status === 'completed') return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    if (status === 'unlocked') return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
  };

  const getWithdrawalStageColor = (stage: string) => {
    switch (stage) {
      case 'locked': return 'text-red-400';
      case 'partial_unlocked': return 'text-yellow-400';
      case 'fully_unlocked': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  const getStakeStatus = (stake: Stake) => {
    // Use isActive if available, otherwise fall back to status
    return stake.isActive ? 'active' : (stake.status || 'inactive');
  };

  const getWithdrawalStage = (stake: Stake) => {
    // Calculate withdrawal stage based on withdrawalPercentage
    if (stake.withdrawalPercentage === 0) return 'locked';
    if (stake.withdrawalPercentage < 100) return 'partial_unlocked';
    return 'fully_unlocked';
  };

  const getAPY = (stake: Stake) => {
    // Calculate APY from totalPotentialROI and amount
    if (stake.apy) return stake.apy;
    const roi = stake.totalPotentialROI || 0;
    const amount = stake.amount || 1;
    return Math.round((roi / amount) * 100);
  };

  const getTotalROI = (stake: Stake) => {
    // Use roiAccrued if available, otherwise totalROI or totalPotentialROI
    return stake.roiAccrued || stake.totalROI || stake.totalPotentialROI || 0;
  };

  const getEndDate = (stake: Stake) => {
    // Use endDate if available, otherwise unlockDate
    return stake.endDate || stake.unlockDate || '';
  };



  return (
    <div className="min-h-screen bg-surface-card p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">Staking</h1>
            {error && error.includes("demo data") && (
              <span className="px-3 py-1 bg-yellow-500/10 border border-yellow-500/30 rounded-full text-xs text-yellow-400">
                Demo Mode
              </span>
            )}
          </div>
          <button
            onClick={handleUpdateROI}
            disabled={roiLoading}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg transition-colors",
              "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400",
              "hover:bg-emerald-500/20",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            <RefreshCw className={cn("w-4 h-4", roiLoading && "animate-spin")} />
            {roiLoading ? 'Updating...' : 'Update ROI'}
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
            <GlassStat
              title="Total Invested"
              value={formatCurrency(summary.data.totalInvested)}
              icon={<DollarSign className="w-4 h-4" />}
              accent="green"
            />
            <GlassStat
              title="Total ROI"
              value={formatCurrency(summary.data.totalROI)}
              icon={<TrendingUp className="w-4 h-4" />}
              accent="green"
            />
            <GlassStat
              title="Available"
              value={formatCurrency(summary.data.totalAvailable)}
              icon={<ArrowUpRight className="w-4 h-4" />}
              accent="green"
            />
            <GlassStat
              title="Active Stakes"
              value={summary.data.activeStakesCount.toString()}
              sub={`${summary.data.totalStakesCount} total`}
              icon={<Shield className="w-4 h-4" />}
              accent="green"
            />
          </div>
        )}

        {/* Tabs */}
        <div className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30 border mb-6">
          <div className="rounded-card bg-surface-card p-1">
            <div className="flex gap-1">
              {[
                { id: 'overview', label: 'Overview', icon: Shield },
                { id: 'history', label: 'History', icon: History },
                { id: 'withdraw', label: 'Withdraw', icon: ArrowUpRight },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as any)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200",
                    activeTab === id
                      ? "bg-emerald-500/10 text-emerald-400 shadow-sm"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30">
              <div className="rounded-card bg-surface-card p-6">
                <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-emerald-400" />
                  Active Stakes
                </h2>
                {stakes.length === 0 ? (
                  <div className="text-center py-12">
                    <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-400 mb-2">No active stakes found</p>
                    {error && error.includes("API not available") && (
                      <p className="text-gray-500 text-sm">The staking feature is not yet available. Backend APIs need to be implemented.</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {stakes.map((stake) => (
                      <div
                        key={stake.id}
                        className={cn(
                          "relative rounded-card p-[1px] bg-gradient-to-br cursor-pointer transition-all duration-200",
                          "hover:from-emerald-500/10 hover:via-emerald-500/5 hover:to-transparent hover:border-emerald-500/30",
                          "from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30"
                        )}
                        onClick={() => handleStakeSelect(stake)}
                      >
                        <div className="rounded-card bg-surface-card p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-3">
                                <span className={cn(
                                  "px-2 py-1 rounded-full text-xs border font-medium",
                                  getStakeStatus(stake) === 'active' 
                                    ? "bg-green-500/10 border-green-500/30 text-green-400"
                                    : "bg-gray-500/10 border-gray-500/30 text-gray-400"
                                )}>
                                  {getStakeStatus(stake)}
                                </span>
                                <span className={cn(
                                  "text-sm font-medium",
                                  getWithdrawalStageColor(getWithdrawalStage(stake))
                                )}>
                                  {getWithdrawalStage(stake).replace('_', ' ')}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="text-gray-400">Amount:</span>
                                  <p className="text-white font-medium">{formatCurrency(stake.amount)}</p>
                                </div>
                                <div>
                                  <span className="text-gray-400">APY:</span>
                                  <p className="text-white font-medium">{getAPY(stake)}%</p>
                                </div>
                                <div>
                                  <span className="text-gray-400">ROI:</span>
                                  <p className="text-green-400 font-medium">{formatCurrency(getTotalROI(stake))}</p>
                                </div>
                                <div>
                                  <span className="text-gray-400">End Date:</span>
                                  <p className="text-white font-medium">{formatDate(getEndDate(stake))}</p>
                                </div>
                              </div>
                            </div>
                            <Clock className="w-5 h-5 text-gray-400" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30">
            <div className="rounded-card bg-surface-card p-6">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <History className="w-5 h-5 text-emerald-400" />
                Staking History
              </h2>
              
              {stakes.length === 0 ? (
                <div className="text-center py-12">
                  <History className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400 mb-2">No staking history found</p>
                  {error && error.includes("API not available") && (
                    <p className="text-gray-500 text-sm">The staking feature is not yet available. Backend APIs need to be implemented.</p>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-700/30">
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Package</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Amount</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Duration</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">ROI</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Start Date</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">End Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stakes.map((stake, index) => (
                        <tr 
                          key={stake.id} 
                          className={cn(
                            "border-b border-gray-700/20 transition-colors hover:bg-emerald-500/5",
                            index === stakes.length - 1 && "border-b-0"
                          )}
                        >
                          <td className="py-3 px-4">
                            <span className={cn(
                              "px-2 py-1 rounded-full text-xs border font-medium",
                              getStakeStatus(stake) === 'active' 
                                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                                : "bg-gray-500/10 border-gray-500/30 text-gray-400"
                            )}>
                              {getStakeStatus(stake)}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-white font-medium">{stake.packageType}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-white font-medium">{formatCurrency(stake.amount)}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-white">{stake.lockPeriod || `${stake.remainingDays} days`}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-emerald-400 font-medium">{formatCurrency(getTotalROI(stake))}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-white">{formatDate(stake.startDate)}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-white">{formatDate(getEndDate(stake))}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'withdraw' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-6">
              <div className="h-8 w-8 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </div>
              <h2 className="text-xl font-semibold text-white">Withdraw Funds</h2>
            </div>
            
            {stakes.length === 0 ? (
              <div className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30">
                <div className="rounded-card bg-surface-card p-12 text-center">
                  <ArrowUpRight className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400 mb-4">No stakes available for withdrawal</p>
                  {error && error.includes("API not available") && (
                    <p className="text-gray-500 text-sm">The staking feature is not yet available. Backend APIs need to be implemented.</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {stakes.map((stake) => {
                  const stakeAvailableWithdrawal = stake.availableForWithdrawal || 0;
                  const hasWithdrawalAvailable = stakeAvailableWithdrawal > 0;
                  
                  return (
                    <div key={stake.id} className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/20 via-gray-700/5 to-transparent border-gray-700/30">
                      <div className="rounded-card bg-surface-card p-6">
                        {/* Stake Header */}
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                              <Shield className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="text-lg font-medium text-white">Stake</h3>
                              <div className="flex items-center gap-2 mt-1">
                                <span className={cn(
                                  "px-2 py-1 rounded-full text-xs border font-medium",
                                  getStakeStatus(stake) === 'active' 
                                    ? "bg-green-500/10 border-green-500/30 text-green-400"
                                    : "bg-gray-500/10 border-gray-500/30 text-gray-400"
                                )}>
                                  {getStakeStatus(stake)}
                                </span>
                                <span className={cn(
                                  "text-sm font-medium",
                                  getWithdrawalStageColor(getWithdrawalStage(stake))
                                )}>
                                  {getWithdrawalStage(stake).replace('_', ' ')}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-400">Available for Withdrawal</p>
                            <p className={cn(
                              "text-xl font-bold",
                              hasWithdrawalAvailable ? "text-emerald-400" : "text-gray-400"
                            )}>
                              {formatCurrency(stakeAvailableWithdrawal)}
                            </p>
                          </div>
                        </div>

                        {/* Stake Details */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-sm">
                          <div>
                            <span className="text-gray-400">Package:</span>
                            <p className="text-white font-medium">{stake.packageType}</p>
                          </div>
                          <div>
                            <span className="text-gray-400">Invested:</span>
                            <p className="text-white font-medium">{formatCurrency(stake.amount)}</p>
                          </div>
                          <div>
                            <span className="text-gray-400">ROI Earned:</span>
                            <p className="text-green-400 font-medium">{formatCurrency(getTotalROI(stake))}</p>
                          </div>
                          <div>
                            <span className="text-gray-400">End Date:</span>
                            <p className="text-white font-medium">{formatDate(getEndDate(stake))}</p>
                          </div>
                        </div>

                        {/* Withdrawal Status */}
                        <div className="relative rounded-card p-[1px] bg-gradient-to-br from-gray-700/10 via-gray-700/5 to-transparent border-gray-700/20 mb-6">
                          <div className="rounded-card bg-surface-card p-4">
                            <h4 className="text-md font-medium text-white mb-3 flex items-center gap-2">
                              <Clock className="w-4 h-4 text-emerald-400" />
                              Withdrawal Status
                            </h4>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                              <div className="flex items-center justify-between">
                                <span className="text-gray-400">Stage:</span>
                                <span className={cn(
                                  "font-medium",
                                  getWithdrawalStageColor(getWithdrawalStage(stake))
                                )}>
                                  {getWithdrawalStage(stake).replace('_', ' ')}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-gray-400">Elapsed:</span>
                                <span className="text-white font-medium">{stake.elapsedMonths} months</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-gray-400">Remaining:</span>
                                <span className="text-white font-medium">{stake.remainingDays} days</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Withdrawal Form - Always Show */}
                        <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30">
                          <div className="rounded-card bg-surface-card p-4">
                            <h4 className="text-md font-medium text-white mb-4 flex items-center gap-2">
                              <Wallet className="w-4 h-4 text-emerald-400" />
                              Request Withdrawal
                            </h4>
                            
                            {!hasWithdrawalAvailable && (
                              <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                                <div className="flex items-start gap-2">
                                  <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                                  <div>
                                    <p className="text-yellow-400 text-sm font-medium">Currently Locked</p>
                                    <p className="text-gray-400 text-xs mt-1">
                                      This stake is still locked. Available: {formatCurrency(stakeAvailableWithdrawal)}. 
                                      Check back after {stake.remainingDays} days.
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )}
                            
                            <div className="space-y-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                  Amount {hasWithdrawalAvailable ? `(Max: ${formatCurrency(stakeAvailableWithdrawal)})` : `(Currently: ${formatCurrency(stakeAvailableWithdrawal)})`}
                                </label>
                                <input
                                  type="number"
                                  max={stakeAvailableWithdrawal}
                                  step="0.01"
                                  value={withdrawalForms[stake.id]?.amount || ''}
                                  onChange={(e) => updateWithdrawalForm(stake.id, 'amount', e.target.value)}
                                  className={cn(
                                    "w-full px-4 py-2 rounded-lg bg-surface-card border transition-colors",
                                    "focus:outline-none focus:border-emerald-500 text-white",
                                    "border-gray-700/30"
                                  )}
                                  placeholder="Enter amount"
                                />
                                {!hasWithdrawalAvailable && (
                                  <p className="text-xs text-gray-500 mt-1">
                                    You can submit a request for future processing when funds become available.
                                  </p>
                                )}
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                  Wallet Address
                                </label>
                                <input
                                  type="text"
                                  value={withdrawalForms[stake.id]?.walletAddress || ''}
                                  onChange={(e) => updateWithdrawalForm(stake.id, 'walletAddress', e.target.value)}
                                  className={cn(
                                    "w-full px-4 py-2 rounded-lg bg-surface-card border transition-colors",
                                    "focus:outline-none focus:border-emerald-500 text-white",
                                    "border-gray-700/30"
                                  )}
                                  placeholder="Enter your wallet address"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                  Notes (Optional)
                                </label>
                                <textarea
                                  value={withdrawalForms[stake.id]?.notes || ''}
                                  onChange={(e) => updateWithdrawalForm(stake.id, 'notes', e.target.value)}
                                  className={cn(
                                    "w-full px-4 py-2 rounded-lg bg-surface-card border transition-colors resize-none",
                                    "focus:outline-none focus:border-emerald-500 text-white",
                                    "border-gray-700/30"
                                  )}
                                  placeholder="Add any notes about this withdrawal"
                                  rows={3}
                                />
                              </div>
                              <button
                                onClick={() => handleWithdrawalRequestForStake(stake)}
                                disabled={withdrawalRequestLoadingByStake[stake.id] || !withdrawalForms[stake.id]?.amount || !withdrawalForms[stake.id]?.walletAddress}
                                className={cn(
                                  "w-full px-6 py-3 rounded-lg font-medium transition-all duration-200",
                                  hasWithdrawalAvailable 
                                    ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg hover:shadow-emerald-500/25"
                                    : "bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/30",
                                  "disabled:opacity-50 disabled:cursor-not-allowed"
                                )}
                              >
                                {withdrawalRequestLoadingByStake[stake.id] ? 'Submitting...' : 
                                 hasWithdrawalAvailable ? 'Request Withdrawal' : 'Submit Future Request'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
