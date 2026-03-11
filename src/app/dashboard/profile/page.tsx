"use client"

import ShareModal from "@/components/ui/ShareModal"
import { CopyInput } from "@/components/ui/copy-input"
import { sortAddress } from "@/utils"
import { zeroAddress } from "viem";
import Image from "next/image";
import { Copy, Users, Gift, User, Mail, Shield } from "lucide-react"
import { toast } from "sonner"
import { useAccount } from "wagmi"
import { useEffect, useState } from "react"
import { useReferrer } from "@/hooks/useReferrer"
import { useReadContracts } from "wagmi"
import { contractConfig } from "@/constants/contract"
import { Address, formatEther } from "viem"
import { useAppKitNetwork } from "@reown/appkit/react"
import copy from "clipboard-copy"
import { cn } from "@/lib"
import { useAuth } from "@/context/AuthContext"
import { useMyPackage } from "@/hooks/useBackendDashboard"

export default function ProfilePage() {
  const [url, setUrl] = useState("");
  const [url1, setUrl1] = useState("");
  const { address } = useAccount()
  const { chainId } = useAppKitNetwork()
  const { referrer } = useReferrer();
  const { user } = useAuth();
  const { data: pkgData } = useMyPackage();

  const handleCopy = (item: string | undefined) => {
    copy(item ?? "");
    toast.success("Address copied to clipboard!");
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      setUrl(`${window.location.host}/?ref=${sortAddress(address || "")}`);
      setUrl1(`${window.location.host}/?ref=${address}`);
    }
  }, [address]);

  const statsResult = useReadContracts({
    contracts: [
      { ...contractConfig, functionName: "getReferralRewards", args: [address as Address], chainId: chainId ? Number(chainId) : 97 },
      { ...contractConfig, functionName: "getReferralsCount", args: [address as Address], chainId: chainId ? Number(chainId) : 97 },
    ],
  });

  const referralRewards = statsResult.data?.[0]?.result
    ? Number(formatEther(BigInt(statsResult.data[0].result as bigint))).toFixed(2)
    : "0.00";
  const referralCount = statsResult.data?.[1]?.result
    ? Number(statsResult.data[1].result)
    : 0;

  const hasReferrer = referrer && referrer !== zeroAddress;

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl md:text-4xl text-white font-bold">Profile</h1>
        <p className="text-gray-400 mt-1 text-sm">Your account details and referral hub.</p>
      </div>

      {/* Backend user info card */}
      {user && (
        <div className="mb-6 rounded-xl border border-emerald-500/20 bg-surface-card p-5">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2"><Shield size={16} className="text-emerald-400" />Account Info</h2>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-3">
              <User size={16} className="text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Full Name</p>
                <p className="text-white">
                  {[user.firstName, user.lastName].filter(Boolean).join(' ') || user.email}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail size={16} className="text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p className="text-white">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Users size={16} className="text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs text-gray-400">Referral Code</p>
                <p className="text-emerald-400 font-mono font-semibold">{user.referralCode}</p>
              </div>
            </div>
          </div>
          {pkgData?.data?.user?.package && (
            <div className="mt-4 pt-4 border-t border-emerald-500/20 flex items-center gap-3">
              <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400 capitalize font-medium">
                {(pkgData.data.user as { package: string }).package} Package
              </div>
              <span className="text-xs text-gray-400">
                ${((pkgData.data.user as unknown as { totalInvestment?: number }).totalInvestment ?? 0).toLocaleString()} invested
              </span>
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
            <p className="text-xl font-bold text-white">{referralRewards} Coin</p>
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

          {/* Referred by */}
          <div>
            <p className="text-xs text-gray-400 mb-2">Referred by</p>
            {hasReferrer ? (
              <div className="flex items-center gap-2">
                <span className="text-white font-mono text-sm">{sortAddress(referrer)}</span>
                <button onClick={() => handleCopy(referrer)} className="text-gray-400 hover:text-white transition-colors">
                  <Copy size={14} />
                </button>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">You were not referred by anyone.</p>
            )}
          </div>

          {/* Referral link */}
          <div>
            <p className="text-xs text-gray-400 mb-2">Your referral link</p>
            <CopyInput value={url1 || url} />
            <div className="mt-2">
              <ShareModal referLink={url1} />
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
