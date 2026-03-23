'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, ArrowLeftRight, Users, CheckCircle2, XCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import { binaryService } from '@/services/binary.service';
import type {
  DirectReferralWithPosition,
  CurrentPlacement,
  GetDirectReferralsResponse,
  UpdatePlacementPayload,
  UpdatePlacementResponse,
} from '@/types/backend';

export const ReferralPositionManager: React.FC = () => {
  const [referrals, setReferrals] = useState<DirectReferralWithPosition[]>([]);
  const [currentPlacement, setCurrentPlacement] = useState<CurrentPlacement>({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isApiAvailable, setIsApiAvailable] = useState(true);

  useEffect(() => {
    fetchReferralData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchReferralData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response: GetDirectReferralsResponse = await binaryService.getDirectReferralsWithPositions();
      
      if (response.success) {
        setReferrals(response.data.referrals);
        setCurrentPlacement(response.data.currentPlacement);
        setIsApiAvailable(true);
      } else {
        setError('API Error: Failed to fetch referral data');
      }
    } catch (err: unknown) {
      console.error('Error fetching referral data:', err);
      const error = err as Error & { response?: { data?: { message?: string } } };
      const errorMessage = error?.response?.data?.message || error?.message || 'Error loading referral data';
      
      // Check if it's a 404 error (API not implemented)
      if (error?.message?.includes('404') || errorMessage.includes('404')) {
        setIsApiAvailable(false);
        // Load mock data for demonstration
        loadMockData();
      } else {
        setError(`Network Error: ${errorMessage}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadMockData = () => {
    const mockReferrals: DirectReferralWithPosition[] = [
      {
        id: 'demo-user-1',
        name: 'John Doe',
        email: 'john@example.com',
        currentPosition: 'left',
        parentId: 'current-user',
        isDirectChild: true,
        investmentAmount: 0, // No business volume - can be moved
      },
      {
        id: 'demo-user-2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        currentPosition: 'right',
        parentId: 'current-user',
        isDirectChild: true,
        investmentAmount: 0, // No business volume - can be moved
      },
    ];

    const mockPlacement: CurrentPlacement = {
      left: { id: 'demo-user-1', name: 'John Doe' },
      right: { id: 'demo-user-2', name: 'Jane Smith' },
    };

    setReferrals(mockReferrals);
    setCurrentPlacement(mockPlacement);
    setError('⚠️ Backend APIs not implemented yet. Showing demo data.');
  };

  const updatePosition = async (referralId: string, newPosition: 'left' | 'right') => {
    // If API is not available, show mock update
    if (!isApiAvailable) {
      setUpdating(referralId);
      setError(null);
      setSuccess(null);
      
      // Simulate API call
      setTimeout(() => {
        const referral = referrals.find(r => r.id === referralId);
        if (referral) {
          const oldPosition = referral.currentPosition;
          
          // Update local state
          setReferrals(prev => prev.map(r => 
            r.id === referralId 
              ? { ...r, currentPosition: newPosition }
              : r
          ));
          
          // Update placement
          setCurrentPlacement(prev => ({
            ...prev,
            [newPosition]: { id: referralId, name: referral.name },
            [oldPosition]: prev[oldPosition]?.id === referralId ? undefined : prev[oldPosition],
          }));
          
          setSuccess(`Demo: Successfully moved ${referral.name} from ${oldPosition} to ${newPosition}`);
        }
        setUpdating(null);
      }, 1000);
      
      return;
    }

    try {
      setUpdating(referralId);
      setError(null);
      setSuccess(null);

      const payload: UpdatePlacementPayload = {
        referralId,
        position: newPosition,
      };

      const response: UpdatePlacementResponse = await binaryService.updateReferralPlacement(payload);
      
      if (response.success) {
        setSuccess(`Successfully moved ${response.data.referralId} from ${response.data.oldPosition} to ${response.data.newPosition}`);
        // Refresh data to show updated positions
        await fetchReferralData();
      } else {
        setError('Failed to update referral position');
      }
    } catch (err: unknown) {
      console.error('Error updating position:', err);
      const error = err as Error & { response?: { data?: { message?: string } } };
      const errorMessage = error?.response?.data?.message || error?.message || 'Error updating referral position';
      
      // Handle specific business rule errors
      if (errorMessage.includes('downline') || errorMessage.includes('business volume')) {
        setError(`⚠️ Business Rule Violation: This user has existing downline or business volume and cannot be moved. This protects the integrity of the binary tree structure.`);
      } else {
        setError(`Network Error: ${errorMessage}`);
      }
    } finally {
      setUpdating(null);
    }
  };

  const getPositionIcon = (position: 'left' | 'right') => {
    return position === 'left' ? <ArrowLeft size={16} /> : <ArrowRight size={16} />;
  };

  const getPositionBg = (_position: 'left' | 'right') => {
    return 'bg-white/[0.02] border border-emerald-500/10';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="animate-spin text-emerald-400" size={28} />
      </div>
    );
  }

  console.log("Manage positions of your direct referrals", referrals);
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-card border border-emerald-500/20 bg-surface-card p-5">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <div className="h-10 w-10 rounded-badge bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
            <ArrowLeftRight size={18} />
          </div>
          Referral Position Management
        </h2>
        <p className="mt-2 text-sm text-white/50">Manage your direct referrals&apos; positions in binary tree</p>
      </div>
      
      {/* Current Placement Display */}
      <div className="rounded-card border border-emerald-500/20 bg-surface-card p-6">
        <h3 className="text-lg font-semibold text-white/90 mb-6 flex items-center gap-3">
          <div className="h-8 w-8 rounded-badge bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
            <Users size={16} />
          </div>
          Current Tree Structure
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="relative group">
            <div className={`p-4 rounded-lg border-2 transition-all ${getPositionBg('left')} hover:scale-[1.02]`}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="text-lg"><ArrowLeft size={18} className="text-emerald-400" /></span>
                  Left Position
                </span>
              </div>
              {currentPlacement.left ? (
                <div>
                  <p className="font-medium text-white">{referrals.filter(r => r.currentPosition === 'left').length} Members</p>
                </div>
              ) : (
                <p className="text-sm text-white/50 italic">Empty Position</p>
              )}
            </div>
            <div className="absolute inset-0 rounded-lg bg-gradient-to-t from-transparent via-sky-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          
          <div className="relative group">
            <div className={`p-4 rounded-lg border-2 transition-all ${getPositionBg('right')} hover:scale-[1.02]`}>
              <div className="flex items-center gap-2 mb-3">
              
                <span className="text-emerald-400 font-semibold">Right Position</span>
                  <ArrowRight size={18} className="text-emerald-400" />
              </div>
              {currentPlacement.right ? (
                <div>
                  <p className="font-medium text-white">{referrals.filter(r => r.currentPosition === 'right').length} Members</p>
                </div>
              ) : (
                <p className="text-sm text-white/50 italic">Empty Position</p>
              )}
            </div>
            <div className="absolute inset-0 rounded-lg bg-gradient-to-t from-transparent via-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="rounded-card border border-red-500/20 bg-red-500/[0.02] p-4">
          <div className="flex items-start gap-3">
            <div className="shrink-0 w-7 h-7 rounded-badge bg-red-500/15 text-red-400 flex items-center justify-center">
              <XCircle size={14} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-red-400">Error</p>
              <p className="text-sm mt-1 text-red-300">{error}</p>
            </div>
          </div>
        </div>
      )}
      
      {success && (
        <div className="rounded-card border border-emerald-500/20 bg-emerald-500/[0.02] p-4">
          <div className="flex items-start gap-3">
            <div className="shrink-0 w-7 h-7 rounded-badge bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 size={14} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-emerald-400">Success</p>
              <p className="text-sm mt-1 text-emerald-300">{success}</p>
            </div>
          </div>
        </div>
      )}

      {/* Referrals List */}
      <div className="rounded-card border border-emerald-500/20 bg-surface-card overflow-hidden">
        <div className="px-5 py-4 border-b border-emerald-500/20">
          <h3 className="text-lg font-semibold text-white/90 flex items-center gap-3">
            <div className="h-8 w-8 rounded-badge bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <Users size={16} />
            </div>
            Direct Referrals
          </h3>
          <p className="text-sm text-white/50 mt-1">Manage positions of your direct referrals</p>
        </div>
        
        <div className="p-5">
          {referrals.length === 0 ? (
            <div className="text-center text-white/50 py-8">
              <div className="w-12 h-12 rounded-badge bg-gray-500/10 text-white/50 flex items-center justify-center mx-auto mb-3">
                <Users size={20} />
              </div>
              <p className="text-sm">No direct referrals found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {referrals.map((referral) => (
                <div
                  key={referral.id}
                  className="relative group rounded-lg border border-emerald-500/10 bg-white/[0.02] hover:bg-white/[0.04] transition-all p-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3">
                        <h4 className="font-semibold text-white truncate">{referral.name}</h4>
                        <span className={`px-2.5 py-1 rounded text-xs font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex`}>
                          {getPositionIcon(referral.currentPosition)} {referral.currentPosition.toUpperCase()}
                        </span>
                        {referral.isDirectChild && (
                          <span className="px-2.5 py-1 rounded text-xs font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            Direct Child
                          </span>
                        )}
                        {referral.investmentAmount > 0 && (
                          <span className="px-2.5 py-1 rounded text-xs font-medium bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            Has Business
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-white/40 space-y-1.5">
                        <p className="truncate">{referral.email}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                          <span className="font-mono text-white/50">ID: {referral.id}</span>
                          <span className="text-white/50">Parent: {referral.parentId}</span>
                          <span className="text-emerald-400 font-medium bg-emerald-500/10 px-2 py-1 rounded">${referral.investmentAmount.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2.5 shrink-0">
                      {updating === referral.id ? (
                        <div className="h-9 w-9 rounded-badge bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                          <Loader2 className="animate-spin" size={16} />
                        </div>
                      ) : (
                        <>
                          <button
                              onClick={() => updatePosition(referral.id, 'left')}
                              disabled={referral.currentPosition === 'left'}
                              className={`relative px-4 py-2 rounded-lg text-xs font-medium transition-all overflow-hidden ${
                                referral.currentPosition === 'left'
                                  ? 'bg-gray-500/20 text-gray-500 cursor-not-allowed border border-gray-500/20'
                                  : 'bg-sky-500/20 text-sky-400 hover:bg-sky-500/30 border border-sky-500/30'
                              }`}
                            >
                              <span className="relative z-10">Move Left</span>
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-sky-500/10 to-transparent opacity-0 hover:opacity-100 transition-opacity" />
                            </button>
                            <button
                              onClick={() => updatePosition(referral.id, 'right')}
                              disabled={referral.currentPosition === 'right'}
                              className={`relative px-4 py-2 rounded-lg text-xs font-medium transition-all overflow-hidden ${
                                referral.currentPosition === 'right'
                                  ? 'bg-gray-500/20 text-gray-500 cursor-not-allowed border border-gray-500/20'
                                  : 'bg-violet-500/20 text-violet-400 hover:bg-violet-500/30 border border-violet-500/30'
                              }`}
                            >
                              <span className="relative z-10">Move Right</span>
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-violet-500/10 to-transparent opacity-0 hover:opacity-100 transition-opacity" />
                            </button>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="absolute inset-0 rounded-lg bg-gradient-to-t from-transparent via-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
