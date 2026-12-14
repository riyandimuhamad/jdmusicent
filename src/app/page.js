import HeroSection from "@/components/landing/HeroSection";
import AboutSection from "@/components/landing/AboutSection";
import PackagesSection from "@/components/landing/PackagesSection";
import InvitationSection from "@/components/landing/InvitationSection";
import ProcessSection from "@/components/landing/ProcessSection";
import TeamSection from "@/components/landing/TeamSection";
import PortfolioSection from "@/components/landing/PortfolioSection";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import ClosingCTA from "@/components/landing/ClosingCTA";

export default function Home() {
  return (
    <div className="flex w-full flex-col">
      <HeroSection />
      <AboutSection />
      <PackagesSection />
      <InvitationSection />
      <ProcessSection />
      <TeamSection />
      <PortfolioSection />
      <TestimonialsSection />
      <ClosingCTA />
    </div>
  );
}
