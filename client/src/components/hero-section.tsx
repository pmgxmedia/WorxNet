import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function HeroSection() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setLocation(`/providers?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      setLocation('/providers');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <section className="hero-gradient text-primary-foreground py-20 px-4">
      <div className="max-w-7xl mx-auto text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Find <span className="text-accent">Verified</span> Technical Experts You Can Trust
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-primary-foreground/90 leading-relaxed">
            End the worry of hiring unverified technicians. Access South Africa's most trusted network of certified CCTV, security, and networking specialists.
          </p>
          
          {/* Search Bar */}
          <div className="search-bar max-w-2xl mx-auto p-6 rounded-2xl mb-12">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Search by service or location..."
                  className="pl-10 pr-4 py-3 bg-input border border-border"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={handleKeyPress}
                  data-testid="hero-search-input"
                />
              </div>
              <Button 
                onClick={handleSearch}
                className="bg-primary text-primary-foreground px-8 py-3 hover:opacity-90"
                data-testid="hero-search-button"
              >
                Find Experts
              </Button>
            </div>
          </div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center" data-testid="stat-verified-providers">
              <div className="text-3xl font-bold text-accent mb-2">500+</div>
              <div className="text-primary-foreground/80">Verified Providers</div>
            </div>
            <div className="text-center" data-testid="stat-completed-jobs">
              <div className="text-3xl font-bold text-accent mb-2">15,000+</div>
              <div className="text-primary-foreground/80">Jobs Completed</div>
            </div>
            <div className="text-center" data-testid="stat-average-rating">
              <div className="text-3xl font-bold text-accent mb-2">4.8/5</div>
              <div className="text-primary-foreground/80">Average Rating</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
