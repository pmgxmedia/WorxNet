import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getNearestLocations, type Location } from "@/lib/south-african-locations";

interface SearchFiltersProps {
  filters: {
    serviceType: string;
    location: string;
    rating: string;
    verification: string;
    search: string;
  };
  userLocation?: { lat: number; lng: number } | null;
  onFiltersChange: (filters: any) => void;
}

export default function SearchFilters({ filters, userLocation, onFiltersChange }: SearchFiltersProps) {
  const handleFilterChange = (key: string, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  };

  // Get nearby locations if user location is available
  const nearbyLocations = userLocation 
    ? getNearestLocations(userLocation.lat, userLocation.lng, 12)
    : [];

  // Fallback locations if no user location
  const defaultLocations = [
    { name: "Johannesburg", province: "Gauteng" },
    { name: "Cape Town", province: "Western Cape" },
    { name: "Durban", province: "KwaZulu-Natal" },
    { name: "Pretoria", province: "Gauteng" },
    { name: "Port Elizabeth", province: "Eastern Cape" },
    { name: "Bloemfontein", province: "Free State" },
  ];

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label htmlFor="service-type" className="block text-sm font-medium mb-2">
              Service Type
            </Label>
            <Select
              value={filters.serviceType}
              onValueChange={(value) => handleFilterChange('serviceType', value)}
            >
              <SelectTrigger data-testid="filter-service-type">
                <SelectValue placeholder="All Services" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Services</SelectItem>
                <SelectItem value="cctv">CCTV & Security</SelectItem>
                <SelectItem value="alarms">Alarm Systems</SelectItem>
                <SelectItem value="access">Access Control</SelectItem>
                <SelectItem value="network">Networking</SelectItem>
                <SelectItem value="wifi">Wi-Fi Solutions</SelectItem>
                <SelectItem value="ndi">NDI Networks</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="location" className="block text-sm font-medium mb-2">
              Location {nearbyLocations.length > 0 && <span className="text-xs text-muted-foreground">(nearest to you)</span>}
            </Label>
            <Select
              value={filters.location}
              onValueChange={(value) => handleFilterChange('location', value)}
            >
              <SelectTrigger data-testid="filter-location">
                <SelectValue placeholder="All Locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {nearbyLocations.length > 0 ? (
                  <>
                    {nearbyLocations.map((location, index) => (
                      <SelectItem 
                        key={index} 
                        value={location.name.toLowerCase().replace(/\s+/g, '-')}
                      >
                        {location.name}, {location.province}
                      </SelectItem>
                    ))}
                  </>
                ) : (
                  <>
                    {defaultLocations.map((location, index) => (
                      <SelectItem 
                        key={index} 
                        value={location.name.toLowerCase().replace(/\s+/g, '-')}
                      >
                        {location.name}, {location.province}
                      </SelectItem>
                    ))}
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="rating" className="block text-sm font-medium mb-2">
              Rating
            </Label>
            <Select
              value={filters.rating}
              onValueChange={(value) => handleFilterChange('rating', value)}
            >
              <SelectTrigger data-testid="filter-rating">
                <SelectValue placeholder="All Ratings" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Ratings</SelectItem>
                <SelectItem value="5">5 Stars</SelectItem>
                <SelectItem value="4">4+ Stars</SelectItem>
                <SelectItem value="3">3+ Stars</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="verification" className="block text-sm font-medium mb-2">
              Verification
            </Label>
            <Select
              value={filters.verification}
              onValueChange={(value) => handleFilterChange('verification', value)}
            >
              <SelectTrigger data-testid="filter-verification">
                <SelectValue placeholder="All Providers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Providers</SelectItem>
                <SelectItem value="verified">Verified Only</SelectItem>
                <SelectItem value="premium">Premium Verified</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
