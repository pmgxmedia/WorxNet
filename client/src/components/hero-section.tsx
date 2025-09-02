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
    <section className="text-primary-foreground py-20 px-4 pt-[7px] pb-[7px]" style={{backgroundColor: '#ede7c7'}}>
      <div className="max-w-7xl mx-auto text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold leading-tight mt-[8px] mb-[8px]" style={{color: '#00c2e0'}}>
            Find <span style={{color: '#5b0302'}}>Verified</span> Technical Experts You Can Trust
          </h1>
          <p className="text-xl md:text-2xl mb-8 leading-relaxed" style={{color: '#0c1c5a'}}>
            End the worry of hiring unverified technicians. Access South Africa's most trusted network of certified CCTV, security, and networking specialists.
          </p>
          
          {/* Search Bar */}
          <div className="search-bar max-w-2xl mx-auto p-6 rounded-2xl mb-12 pt-[0px] pb-[0px] bg-[#ffffff08] ml-[89px] mr-[89px] pl-[0px] pr-[0px]">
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

        </div>
      </div>
    </section>
  );
}
