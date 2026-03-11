"use client"
import React, { useEffect, useState } from 'react'
import { Card } from "@/components/ui/card";
import ShareModal from '../ui/ShareModal';
import { Copy, Gift, Icon } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { walletService } from '@/services/wallet.service';
import { mlmService } from '@/services/mlm.service';
import { useAuth } from '@/context/AuthContext';
import Image from "next/image";

export default function ReferralCard({ type }: { type?: string }) {
  const { isAuthenticated, user } = useAuth();
  const [url, setUrl] = useState("");
  const [url1, setUrl1] = useState("");

  // Fetch wallet balance for referral earnings
  const { data: walletData } = useQuery({
    queryKey: ['wallet', 'balance'],
    queryFn: () => walletService.getBalance(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  // Fetch direct referrals for referral count
  const { data: directReferralsData } = useQuery({
    queryKey: ['mlm', 'direct-referrals'],
    queryFn: () => mlmService.getDirectReferrals(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const copyToClipboard = () => {
    navigator.clipboard.writeText(url1).then(() => {
      toast.success("Copied")
    });
  };

  useEffect(() => {
    if (typeof window !== "undefined" && user?.referralCode) {
      setUrl(`${window.location.host}/signup?ref=${user.referralCode}`);
      setUrl1(`${window.location.host}/signup?ref=${user.referralCode}`);
    }
  }, [user]);

  // Get referral count from backend
  const referralCount = directReferralsData?.data?.directReferrals?.length || 0;
  
  // Get referral earnings from backend (total earnings includes referral earnings)
  const referralEarnings = walletData?.data?.totalEarnings || 0;

  return (
    <div>
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2">

          <div>
            <div className="flex w-full items-center">
              <div
               
                className="p-[1px] rounded-[8px]  h-[100%] bg-gradient-to-br from-transparent via-emerald-500/80 to-transparent "
              >
                <div className="bg-[#000000] rounded-[8px] h-[60px] w-[60px] flex justify-center items-center">
                  <Gift size={40} />
                </div>
              </div>
              <div className="pl-3">
                <h3 className="text-[20px] font-[400]">Your referrals</h3>
                <p className="text-[20px] font-[700]">{referralCount}</p>
              </div>
            </div>

            <div className="flex w-full items-center mt-8">
              <div
                
                className="p-[1px] rounded-[8px]  h-[100%] bg-gradient-to-br from-transparent via-emerald-500/80 to-transparent "
              >
                <div className="bg-[#000000] rounded-[8px] h-[60px] w-[60px] flex justify-center items-center">
                  <Image src="/images/home/logo.png" width={44} height={44} alt="Coin" />
                </div>
              </div>
              <div className="pl-3">
                <h3 className="text-[20px] font-[400]">Your referral earnings</h3>
                <p className="text-[20px] font-[700]">${referralEarnings.toFixed(2)}</p>
              </div>
            </div>

            <div className="mt-16 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent">
              <div
               
                className="p-[1px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent"
              >
                <div
                
                  className=" flex justify-between items-center"
                >
                  <p className="text-[14px] flex items-center md:text-[18px] font-[400] text-white">
                    {url} &nbsp; <Copy onClick={copyToClipboard} color="#fff" style={{ cursor: "pointer" }} />
                  </p>
                  <ShareModal referLink={url1} />
                </div>
              </div>
            </div>
          </div>

          {type === "image" && (
            <div className="w-full flex justify-center items-center">
              <Image src="/images/home/logo.png" width={300} height={300} alt="Coin" />
            </div>
          )}

        </div>

      </Card>
    </div>
  )
}
