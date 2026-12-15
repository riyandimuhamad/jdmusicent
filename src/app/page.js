import HeroSection from "@/components/landing/HeroSection";
import AboutSection from "@/components/landing/AboutSection";
import PackagesSection from "@/components/landing/PackagesSection";
import InvitationSection from "@/components/landing/InvitationSection";
import ProcessSection from "@/components/landing/ProcessSection";
import TeamSection from "@/components/landing/TeamSection";
import PortfolioSection from "@/components/landing/PortfolioSection";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import ClosingCTA from "@/components/landing/ClosingCTA";
import { normalizeSiteContent } from "@/data/site-content";
import { SITE_URL } from "@/lib/site";
import { db } from "@/server/db";
import { paymentSettings } from "@/server/payments";

export const dynamic = "force-dynamic";

export default async function Home() {
  let s = {};
  try {
    s = await db().getSettings();
  } catch {
    s = {};
  }
  const content = normalizeSiteContent(s.content);
  const dpPercent = paymentSettings(s).dpPercent;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EntertainmentBusiness",
    name: "JD Music Entertainment",
    url: SITE_URL,
    logo: `${SITE_URL}/logo-3d.png`,
    description:
      "Layanan live band musik untuk pernikahan, gala, dan acara korporat beserta pembuatan undangan digital pernikahan.",
    telephone: `+${content.contact.whatsapp.replace(/^\+/, "")}`,
    email: content.contact.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: content.about.city,
      addressRegion: "Jawa Barat",
      addressCountry: "ID",
    },
    areaServed: [content.about.city, "Jawa Barat", "Jabodetabek"],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "09:00",
      closes: "21:00",
    },
  };

  return (
    <div className="flex w-full flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeroSection facts={content.facts} city={content.about.city} />
      <AboutSection about={content.about} />
      <PackagesSection />
      <InvitationSection />
      <ProcessSection dpPercent={dpPercent} />
      <TeamSection team={content.team} />
      <PortfolioSection portfolio={content.portfolio} />
      <TestimonialsSection testimonials={content.testimonials} />
      <ClosingCTA whatsapp={content.contact.whatsapp} />
    </div>
  );
}
