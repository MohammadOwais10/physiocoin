"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Share2, Users } from "lucide-react";
import { ReferralTable } from "@/components/referral-table";
import ReferralCard from "@/components/dashboard/ReferralCard";
import RefTable from "./RefTable";

export default function ReferralPage() {

  return (
    <>
   
   <ReferralCard type="image" />

      <h2 className="mt-5 text-[25px] md:text-[40px] text-white font-[400]">Direct Referral</h2>

      <Card className="overflow-hidden">
        
       <RefTable />
      </Card>
    </>
  );
}
