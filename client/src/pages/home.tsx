import { useEffect } from "react";
import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import ServiceCategories from "@/components/service-categories";
import TrustSection from "@/components/trust-section";
import PlatformStatistics from "@/components/platform-statistics";
import Footer from "@/components/footer";

export default function Home() {
  useEffect(() => {
    document.title = "WorxNet - Verified Technical Service Providers in South Africa";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", "Find verified and trusted technical service providers in South Africa for CCTV, alarms, access control, networking, and Wi-Fi solutions.");
    }
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Emergency Admin Initialization - Remove after use */}
      <div className="bg-red-50 border-b border-red-200 py-3">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <button
            onClick={async () => {
              try {
                const response = await fetch('/api/admin/init');
                const data = await response.json();
                alert(JSON.stringify(data, null, 2));
                if (data.status === 'created' || data.adminExists) {
                  alert('Admin user ready! You can now log into /admin');
                }
              } catch (error) {
                alert('Error: ' + error);
              }
            }}
            className="bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700 text-sm font-medium"
          >
            🔧 Initialize Admin User (Production Fix)
          </button>
          <p className="text-red-700 text-xs mt-1">Click once to create admin user for production</p>
        </div>
      </div>
      
      <main>
        <HeroSection />
        <ServiceCategories />
        <TrustSection />
        <PlatformStatistics />
      </main>
      <Footer />
    </div>
  );
}
