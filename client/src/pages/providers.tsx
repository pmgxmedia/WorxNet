import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import SearchFilters from "@/components/search-filters";
import ProviderCard from "@/components/provider-card";
import ProviderModal from "@/components/provider-modal";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Find Verified Service Providers - TechTrust SA";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", "Browse verified technical service providers in South Africa. Find specialists for CCTV, alarms, access control, networking, and more.");
    }
  }, []);

  // Get user location on component mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLocationError(null);
        },
        (error) => {
          console.warn("Geolocation error:", error.message);
          setLocationError("Unable to detect location. Providers will be shown in default order.");
        },
        {
          timeout: 10000,
          enableHighAccuracy: false,
        }
      );
    } else {
      setLocationError("Geolocation not supported. Providers will be shown in default order.");
    }
  }, []);

  const { data: providers, isLoading, error, isFetching } = useQuery({
    queryKey: ['/api/providers', filters, userLocation?.lat && userLocation?.lng ? `${userLocation.lat},${userLocation.lng}` : 'no-location'],
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      
      if (filters.serviceType && filters.serviceType !== "all") {
        searchParams.append('serviceType', filters.serviceType);
      }
      
      if (filters.location && filters.location !== "all") {
        searchParams.append('location', filters.location);
      }
      
      if (filters.rating && filters.rating !== "all") {
        searchParams.append('rating', filters.rating);
      }
      
      if (filters.verification && filters.verification !== "all") {
        searchParams.append('verification', filters.verification);
      }
      
      if (filters.search && filters.search.trim()) {
        searchParams.append('search', filters.search.trim());
      }

      // Add user location for distance-based sorting
      if (userLocation?.lat && userLocation?.lng) {
        searchParams.append('userLat', userLocation.lat.toString());
        searchParams.append('userLng', userLocation.lng.toString());
      }
      
      const url = `/api/providers${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch providers');
      }
      
      return await response.json();
    },
    staleTime: 2 * 60 * 1000, // 2 minutes for provider data
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
    placeholderData: (previousData) => previousData, // Keep showing previous data while new data loads
  });

  const handleFilterChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleLoadMore = () => {
    setPage(prev => prev + 1);
  };

  const filteredCount = providers?.length || 0;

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
                Showing {filteredCount} provider{filteredCount !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          <SearchFilters 
            filters={filters} 
            userLocation={userLocation}
            onFiltersChange={handleFilterChange} 
          />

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
          ) : error ? (
            <div className="text-center py-12" data-testid="error-message">
              <p className="text-xl text-red-600 mb-4">Error loading providers</p>
              <p className="text-muted-foreground">
                {error instanceof Error ? error.message : 'An unknown error occurred'}
              </p>
            </div>
          ) : providers && providers.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="providers-grid">
                {providers.map((provider: ServiceProvider) => (
                  <ProviderCard
                    key={provider.id}
                    provider={provider}
                    onClick={() => setSelectedProvider(provider)}
                  />
                ))}
              </div>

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
