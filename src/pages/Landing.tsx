import { Link } from "react-router-dom";
import PublicNavbar from "@/components/PublicNavbar";
import PublicFooter from "@/components/PublicFooter";
import HeroSection from "@/components/landing/HeroSection";
import RecentScansFeed from "@/components/landing/RecentScansFeed";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import RecentScansTabs from "@/components/landing/RecentScansTabs";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import PricingSection from "@/components/landing/PricingSection";
import SportsPricingSection from "@/components/landing/SportsPricingSection";
import FinalCtaSection from "@/components/landing/FinalCtaSection";

const Landing = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicNavbar />
      <HeroSection />
      <RecentScansFeed />
      <HowItWorksSection />
      <FeaturesSection />
      <RecentScansTabs />
      <TestimonialsSection />
      <PricingSection />
      <SportsPricingSection />
      <FinalCtaSection />
      <PublicFooter />
    </div>
  );
};

export default Landing;
