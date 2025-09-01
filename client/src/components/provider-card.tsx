import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, ArrowRight, Shield } from "lucide-react";
import { ServiceProvider } from "@shared/schema";

interface ProviderCardProps {
  provider: ServiceProvider;
  onClick: () => void;
}

export default function ProviderCard({ provider, onClick }: ProviderCardProps) {
  const renderStars = (rating: string) => {
    const numRating = parseFloat(rating);
    const fullStars = Math.floor(numRating);
    const hasHalfStar = numRating % 1 !== 0;
    
    return (
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={`w-3 h-3 ${
              index < fullStars
                ? "text-yellow-500 fill-yellow-500"
                : index === fullStars && hasHalfStar
                ? "text-yellow-500 fill-yellow-500/50"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <Card 
      className="card-hover cursor-pointer group overflow-hidden"
      onClick={onClick}
      data-testid={`provider-card-${provider.id}`}
    >
      <CardContent className="p-6">
        <div className="flex gap-4 mb-4">
          <div className="flex-shrink-0">
            <img 
              src={
                provider.profileImage 
                  ? provider.profileImage.startsWith('/objects/')
                    ? provider.profileImage
                    : provider.profileImage.startsWith('http')
                    ? provider.profileImage
                    : `/public-objects/${provider.profileImage}`
                  : `https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=170&h=170`
              } 
              alt={`${provider.name} profile`} 
              className="w-[170px] h-[170px] object-cover rounded-full"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = `https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=170&h=170`;
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                {provider.isVerified && (
                  <Badge className="verification-badge text-white mb-2">
                    <Shield className="w-3 h-3 mr-1" />
                    {provider.isPremium ? 'Premium' : 'Verified'}
                  </Badge>
                )}
                <h3 className="text-lg font-semibold mb-1 line-clamp-1" data-testid="provider-name">
                  {provider.name}
                </h3>
                <p className="text-sm text-muted-foreground flex items-center" data-testid="provider-location">
                  <MapPin className="w-3 h-3 mr-1" />
                  {provider.location}, {provider.province}
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center text-yellow-500 mb-1">
                  <span className="text-sm font-medium mr-1" data-testid="provider-rating">
                    {provider.rating}
                  </span>
                  {renderStars(provider.rating)}
                </div>
                <p className="text-xs text-muted-foreground" data-testid="provider-reviews">
                  {provider.reviewCount} reviews
                </p>
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground mb-4 line-clamp-2" data-testid="provider-description">
              {provider.description}
            </p>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {provider.services.slice(0, 3).map((service, index) => (
                <Badge 
                  key={index}
                  variant="secondary" 
                  className="service-chip text-accent-foreground text-xs"
                >
                  {service}
                </Badge>
              ))}
              {provider.services.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{provider.services.length - 3} more
                </Badge>
              )}
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-primary font-medium" data-testid="provider-price">
                From R{provider.startingPrice.toLocaleString()}
              </span>
              <div className="flex items-center text-primary hover:text-accent transition-colors text-sm font-medium group-hover:translate-x-1 transform transition-transform">
                View Details
                <ArrowRight className="w-4 h-4 ml-1" />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
