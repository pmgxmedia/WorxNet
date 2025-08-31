import { useEffect } from "react";
import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import ServiceCategories from "@/components/service-categories";
import TrustSection from "@/components/trust-section";
import Footer from "@/components/footer";

export default function Home() {
  useEffect(() => {
    document.title = "TechTrust SA - Verified Technical Service Providers in South Africa";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", "Find verified and trusted technical service providers in South Africa for CCTV, alarms, access control, networking, and Wi-Fi solutions.");
    }
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>
        <HeroSection />
        <ServiceCategories />
        <TrustSection />
      </main>
      <Footer />
    </div>
  );
}
