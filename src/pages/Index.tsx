import { Link } from "react-router-dom";
import SeoHead from "@/components/SeoHead";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import HeroSection from "@/components/landing/HeroSection";
import RecentScansTabs from "@/components/landing/RecentScansTabs";
import FeaturesSection from "@/components/landing/FeaturesSection";
import IntegrationsGrid from "@/components/landing/IntegrationsGrid";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import FinalCtaSection from "@/components/landing/FinalCtaSection";

const Index = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SeoHead
        title="PlayMoreTCG — The Professional Multi-Game TCG Engine"
        description="The ultimate player companion. Professional scanner, strategic deck builder, and exclusive TCG marketplace. Scan Pokémon, MTG, and Yu-Gi-Oh! cards instantly."
        ogUrl="https://playmoretcg.com/"
      />
      <PublicNavbar />

      <main className="flex-1">
        <HeroSection />
        
        <div className="bg-background relative">
          <div className="absolute inset-0 bg-primary/2 h-full w-full pointer-events-none" />
          <RecentScansTabs />
        </div>

        <FeaturesSection />
        <IntegrationsGrid />
        <HowItWorksSection />
        <TestimonialsSection />
        <FinalCtaSection />
      </main>

      <PublicFooter />
    </div>
  );
};

export default Index;
