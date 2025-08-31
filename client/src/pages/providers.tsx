import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import SearchFilters from "@/components/search-filters";
import ProviderCard from "@/components/provider-card";
import ProviderModal from "@/components/provider-modal";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { mockProviders } from "@/lib/mock-data";
import { ServiceProvider } from "@shared/schema";

export default function Providers() {
  const [selectedProvider, setSelectedProvider] = useState<ServiceProvider | null>(null);
  const [filters, setFilters] = useState({
    serviceType: "all",
    location: "all",
    rating: "all",
    verification: "all",
    search: "",
  });
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.title = "Find Verified Service Providers - TechTrust SA";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", "Browse verified technical service providers in South Africa. Find specialists for CCTV, alarms, access control, networking, and more.");
    }
  }, []);

  const { data: providers, isLoading } = useQuery({
    queryKey: ['/api/providers', filters, page],
    queryFn: async () => {
      // For now, return mock data filtered locally
      let filtered = mockProviders;
      
      if (filters.serviceType && filters.serviceType !== "all") {
        filtered = filtered.filter(provider => 
          provider.services.some(service => 
            service.toLowerCase().includes(filters.serviceType.toLowerCase())
          )
        );
      }
      
      if (filters.location && filters.location !== "all") {
        filtered = filtered.filter(provider => 
          provider.location.toLowerCase().includes(filters.location.toLowerCase())
        );
      }
      
      if (filters.rating && filters.rating !== "all") {
        const minRating = parseInt(filters.rating);
        filtered = filtered.filter(provider => 
          parseFloat(provider.rating) >= minRating
        );
      }
      
      if (filters.verification === "verified") {
        filtered = filtered.filter(provider => provider.isVerified);
      }
      
      if (filters.verification === "premium") {
        filtered = filtered.filter(provider => provider.isPremium);
      }
      
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        filtered = filtered.filter(provider => 
          provider.name.toLowerCase().includes(searchTerm) ||
          provider.description.toLowerCase().includes(searchTerm) ||
          provider.location.toLowerCase().includes(searchTerm) ||
          provider.services.some(service => service.toLowerCase().includes(searchTerm))
        );
      }
      
      return filtered;
    },
  });

  const handleFilterChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleLoadMore = () => {
    setPage(prev => prev + 1);
  };

  const filteredCount = providers?.length || 0;
  const totalCount = mockProviders.length;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Verified Service Providers</h1>
              <p className="text-muted-foreground">All providers are background-checked and verified</p>
            </div>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <span className="text-sm text-muted-foreground" data-testid="provider-count">
                Showing {filteredCount} of {totalCount} providers
              </span>
            </div>
          </div>

          <SearchFilters filters={filters} onFiltersChange={handleFilterChange} />

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="bg-card rounded-xl border border-border overflow-hidden">
                  <Skeleton className="w-full h-48" />
                  <div className="p-6">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2 mb-4" />
                    <Skeleton className="h-16 w-full mb-4" />
                    <div className="flex space-x-2 mb-4">
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-6 w-18" />
                    </div>
                    <div className="flex justify-between items-center">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : providers && providers.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="providers-grid">
                {providers.map((provider) => (
                  <ProviderCard
                    key={provider.id}
                    provider={provider}
                    onClick={() => setSelectedProvider(provider)}
                  />
                ))}
              </div>

              {filteredCount < totalCount && (
                <div className="text-center mt-12">
                  <Button onClick={handleLoadMore} data-testid="load-more-button">
                    Load More Providers
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12" data-testid="no-providers-message">
              <p className="text-xl text-muted-foreground mb-4">No providers found</p>
              <p className="text-muted-foreground">
                Try adjusting your filters or search terms to find providers in your area.
              </p>
            </div>
          )}
        </div>
      </main>
      <Footer />

      {selectedProvider && (
        <ProviderModal
          provider={selectedProvider}
          onClose={() => setSelectedProvider(null)}
        />
      )}
    </div>
  );
}
