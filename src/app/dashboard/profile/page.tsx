"use client"

import ShareModal from "@/components/ui/ShareModal"
import { CopyInput } from "@/components/ui/copy-input"
import { sortAddress } from "@/utils"
import Image from "next/image";
import { Copy, Users, Gift, User, Mail, Shield, Calendar, Star, TrendingUp, DollarSign, BadgeCheck, Link2 } from "lucide-react"
import { toast } from "sonner"
import { useAccount } from "wagmi"
import { useEffect, useState } from "react"
import { useQuery } from '@tanstack/react-query'
import { mlmService } from '@/services/mlm.service'
import { walletService } from '@/services/wallet.service'
import copy from "clipboard-copy"
import { useAuth } from "@/context/AuthContext"
import { useMyPackage } from "@/hooks/useBackendDashboard"
import type { UserProfile, AuthUser } from "@/types/backend"
import { authService } from "@/services/auth.service"
import { format } from "date-fns"

// Type guard function
function isUserProfile(user: UserProfile | AuthUser | null): user is UserProfile {
  return user !== null && typeof user === 'object' && '_id' in user
}

export default function ProfilePage() {
  const [url, setUrl] = useState("");
  const [url1, setUrl1] = useState("");
  const { address } = useAccount()
  const { user } = useAuth();
  const { data: pkgData } = useMyPackage();

  // Full profile with sponsorId
  const { data: meRes } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => authService.getMe(),
    enabled: !!user,
    staleTime: 60_000,
  });
  const profile: UserProfile | null = (meRes?.data as UserProfile) ?? null;

  // Fetch referral data from backend
  const { data: directReferralsData } = useQuery({
    queryKey: ['mlm', 'direct-referrals'],
    queryFn: () => mlmService.getDirectReferrals(),
    enabled: !!user,
    staleTime: 60_000,
  });

  const { data: walletData } = useQuery({
    queryKey: ['wallet', 'balance'],
    queryFn: () => walletService.getBalance(),
    enabled: !!user,
    staleTime: 30_000,
  });

  const handleCopy = (item: string | undefined) => {
    copy(item ?? "");
    toast.success("Address copied to clipboard!");
  };

  useEffect(() => {
    if (typeof window !== "undefined" && user?.referralCode) {
      const referralUrl = `${window.location.host}/signup?ref=${user.referralCode}`;
      setUrl(referralUrl);
      setUrl1(referralUrl);
    }
  }, [user]);

  // Get referral data from backend
  const referralCount = directReferralsData?.data?.directReferrals?.length || 0;
  const referralRewards = walletData?.data?.totalEarnings || 0;


  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl md:text-4xl text-white font-bold">Profile</h1>
        <p className="text-gray-400 mt-1 text-sm">Your account details and referral hub.</p>
      </div>

      {/* Account Info card */}
      {user && (
        <div className="mb-6 rounded-xl border border-emerald-500/20 bg-surface-card p-5">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <Shield size={16} className="text-emerald-400" />Account Info
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            {/* Name */}
            <div className="flex items-center gap-3">
              <User size={16} className="text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Full Name</p>
                <p className="text-white">{[user.firstName, user.lastName].filter(Boolean).join(' ') || '—'}</p>
              </div>
            </div>
            {/* Email */}
            <div className="flex items-center gap-3">
              <Mail size={16} className="text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p className="text-white">{user.email}</p>
              </div>
            </div>
            {/* Role */}
            <div className="flex items-center gap-3">
              <Star size={16} className="text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Role</p>
                <p className="text-white capitalize">{user.role}</p>
              </div>
            </div>
            {/* Referral Code */}
            <div className="flex items-center gap-3">
              <Users size={16} className="text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Referral Code</p>
                <p className="text-emerald-400 font-mono font-semibold">{user.referralCode}</p>
              </div>
            </div>
            {/* Email Verified */}
            <div className="flex items-center gap-3">
              <BadgeCheck size={16} className="text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Email Verified</p>
                <p className={`font-medium ${user.isEmailVerified ? 'text-emerald-400' : 'text-yellow-400'}`}>
                  {user.isEmailVerified ? 'Verified' : 'Not Verified'}
                </p>
              </div>
            </div>

            {/* Member Since */}
            {profile?.createdAt && (
              <div className="flex items-center gap-3">
                <Calendar size={16} className="text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Member Since</p>
                  <p className="text-white">{format(new Date(profile.createdAt), 'MMM d, yyyy')}</p>
                </div>
              </div>
            )}
            {/* Sponsor */}
            {profile?.sponsorId ? (
              <div className="flex items-center gap-3">
                <Link2 size={16} className="text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Sponsor</p>
                  <p className="text-white text-sm">{profile.sponsorId.email}</p>
                  <p className="text-emerald-400 font-mono text-xs">{profile.sponsorId.referralCode}</p>
                </div>
              </div>
            ):(
              <div className="flex items-center gap-3">
                <Link2 size={16} className="text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Sponsor</p>
                  <p className="text-white text-sm">No sponsor</p>
                </div>
              </div>
            )}
            {/* Total Earnings */}
            {walletData?.data && (
              <div className="flex items-center gap-3">
                <TrendingUp size={16} className="text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Total Earnings</p>
                  <p className="text-white">${(walletData.data.totalEarnings ?? 0).toFixed(2)}</p>
                </div>
              </div>
            )}
            {/* Withdrawable */}
            {walletData?.data && (
              <div className="flex items-center gap-3">
                <DollarSign size={16} className="text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Withdrawable</p>
                  <p className="text-white">${(walletData.data.withdrawableBalance ?? 0).toFixed(2)}</p>
                </div>
              </div>
            )}
          </div>

          {/* Package row */}
          {pkgData?.data?.user?.package && (
            <div className="mt-4 pt-4 border-t border-emerald-500/20 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400 capitalize font-medium">
                {pkgData.data.user.package} Package
              </span>
               {pkgData.data.user.packageStatus && (
                <span className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${
                  pkgData.data.user.packageStatus === 'active'
                    ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-400'
                    : 'border-yellow-400/30 bg-yellow-400/10 text-yellow-400'
                }`}>
                  {pkgData.data.user.packageStatus}
                </span>
              )}
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-gray-300">
                ${(pkgData.data.user.totalInvestment ?? 0).toLocaleString()} invested
              </span>
             
              {pkgData.data.user.monthlyCap > 0 && (
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-gray-300">
                  ${pkgData.data.user.monthlyCap.toLocaleString()} / monthly cap
                </span>
              )}
              {pkgData.data.investments?.count > 0 && (
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-gray-300">
                  {pkgData.data.investments.count} investment{pkgData.data.investments.count !== 1 ? 's' : ''}
                </span>
              )}
            
            </div>
          )}
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="rounded-card border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Users size={18} />
          </div>
          <div>
            <p className="text-xs text-gray-400">Total Referrals</p>
            <p className="text-xl font-bold text-white">{referralCount}</p>
          </div>
        </div>
        <div className="rounded-card border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-badge bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Gift size={18} />
          </div>
          <div>
            <p className="text-xs text-gray-400">Referral Rewards</p>
            <p className="text-xl font-bold text-white">${referralRewards.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left — identity + referral link */}
        <div className="rounded-card border border-emerald-500/30 bg-surface-card p-6 flex flex-col gap-6">

          {/* Wallet identity */}
          <div className="flex items-center gap-4">
            <User size={24} className="text-emerald-400" />
            <div>
              <p className="text-xs text-gray-400 mb-1">Connected wallet</p>
              <div className="flex items-center gap-2">
                <span className="text-white font-mono text-sm">{address ? sortAddress(address) : "—"}</span>
                {address && (
                  <button onClick={() => handleCopy(address)} className="text-gray-400 hover:text-white transition-colors">
                    <Copy size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>

          
        

          {/* Package Status */}
          <div>
            <p className="text-xs text-gray-400 mb-2">Package Status</p>
            {pkgData?.data?.user?.package ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400 capitalize font-medium">
                    {pkgData.data.user.package} Package
                  </div>
                </div>

              </div>
            ) : (
              <p className="text-gray-500 text-sm">No active package</p>
            )}
          </div>

          {/* Referral link */}
          <div>
            <p className="text-xs text-gray-400 mb-2">Your referral link</p>
            <div className="flex">
              <CopyInput value={url1 || url} />
              <div className="">
                <ShareModal referLink={url1} />
              </div>
            </div>
          </div>
        </div>

        {/* Right — coin image */}
        <div className="hidden md:flex items-center justify-center rounded-card border border-emerald-500/30 bg-surface-card">
          <Image src="/images/home/logo.png" width={280} height={280} alt="Physio coin" className="drop-shadow-2xl" />
        </div>
      </div>
    </>
  )
}
