import ReferralCard from "@/components/dashboard/ReferralCard";

import BackendReferralSection from "@/components/dashboard/BackendReferralSection";

export default function ReferralPage() {
  return (
    <>
      <ReferralCard type="image" />
    
      {/* Backend MLM levels & direct referrals */}
      <BackendReferralSection />
    </>
  );
}
