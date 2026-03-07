import { HeroSection } from "@/components/marketing/hero-section";

import VisionMission from "@/components/marketing/vision-mission";
import RoadmapSection from "@/components/marketing/roadmap";
import TokenomicsLazy from "@/components/marketing/TokenomicsLazy";
import IncomePlans from "@/components/marketing/income-plans";
import InvestmentPackages from "@/components/marketing/investment-packages";
import Products from "@/components/marketing/products";
import Team from "@/components/marketing/team";
import { FAQSection } from "@/components/marketing/faq";
import { FeaturedInSection } from "@/components/marketing/featured-in";
import { PageWrapper } from "@/components/layout/page-wrapper";
import AboutSection from "@/components/marketing/aboutsection";

export default function HomePage() {
  return (
    <PageWrapper>
      {/* Hero Section */}
      <HeroSection />

      {/* About Section */}
      <section className="relative w-full bg-gradient-to-r from-black via-green-900/50 to-black">
        <div className="relative container">
          <AboutSection id="about" />
          <InvestmentPackages id="investment-packages" />
          <VisionMission id="vision" />
          <FeaturedInSection id="features" />
        </div>
      </section>

      {/* Tokenomics Section */}
      <section className="relative w-full bg-gradient-to-r from-black via-green-900/50 to-black">
     
        <div className="relative container">
          <RoadmapSection id="roadmap" />
          <TokenomicsLazy id="tokenomics" />
        </div>
      </section>

      {/* Final Sections */}
      <section className="relative w-full bg-gradient-to-r from-black via-green-900/50 to-black">
        <div className="relative container">
          <IncomePlans id="income" />
          <Products id="products" />
          <Team id="team" />
          <FAQSection />
        </div>
      </section>
    </PageWrapper>
  );
}
