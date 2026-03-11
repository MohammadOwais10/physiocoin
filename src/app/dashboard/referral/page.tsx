"use client";

import { Card } from "@/components/ui/card";
import ReferralCard from "@/components/dashboard/ReferralCard";
import RefTable from "./RefTable";
import BackendReferralSection from "@/components/dashboard/BackendReferralSection";

export default function ReferralPage() {
  return (
    <>
      <ReferralCard type="image" />

      <h2 className="mt-5 text-[25px] md:text-[40px] text-white font-[400]">Direct Referral</h2>

      <Card className="overflow-hidden">
        <RefTable />
      </Card>

      {/* Backend MLM levels & direct referrals */}
      <BackendReferralSection />
    </>
  );
}
