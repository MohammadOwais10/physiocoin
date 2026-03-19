import { HeroSection } from "@/components/marketing/hero-section";

import VisionMission from "@/components/marketing/vision-mission";
import RoadmapSection from "@/components/marketing/roadmap";
import TokenomicsLazy from "@/components/marketing/TokenomicsLazy";
import WhyPhysio from "@/components/marketing/why-physio";
import Products from "@/components/marketing/products";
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
            <WhyPhysio id="why-physio" />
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

      {/* Why Physio + Products */}
      <section className="relative w-full bg-gradient-to-r from-black via-green-900/50 to-black">
        <div className="relative container">
        
          <Products id="products" />
          <FAQSection />
        </div>
      </section>
    </PageWrapper>
  );
}
