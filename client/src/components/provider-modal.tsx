import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, MapPin, Phone, Mail, Globe, Shield, X, Check, Clock } from "lucide-react";
import { ServiceProvider } from "@shared/schema";

interface ProviderModalProps {
  provider: ServiceProvider;
  onClose: () => void;
}

export default function ProviderModal({ provider, onClose }: ProviderModalProps) {
  const handleContact = () => {
    window.open(`tel:${provider.phone}`, '_self');
  };

  const handleEmail = () => {
    window.open(`mailto:${provider.email}`, '_self');
  };

  const handleWebsite = () => {
    if (provider.website) {
      window.open(provider.website, '_blank');
    }
  };

  const renderStars = (rating: string) => {
    const numRating = parseFloat(rating);
    const fullStars = Math.floor(numRating);
    
    return (
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={`w-4 h-4 ${
              index < fullStars
                ? "text-yellow-500 fill-yellow-500"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="provider-modal">
        <DialogHeader>
          <DialogTitle className="sr-only">Provider Details</DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 z-10"
            onClick={onClose}
            data-testid="close-modal-button"
          >
            <X className="w-4 h-4" />
          </Button>
        </DialogHeader>

        <div className="p-6">
          {/* Provider Header */}
          <div className="flex flex-col md:flex-row gap-6 mb-8">
            <div className="flex-1">
              <img
                src={provider.profileImage || `https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300`}
                alt="Provider office"
                className="w-full h-64 object-cover rounded-xl"
              />
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold mb-2" data-testid="modal-provider-name">
                    {provider.name}
                  </h2>
                  <p className="text-muted-foreground flex items-center mb-2">
                    <MapPin className="w-4 h-4 mr-2" />
                    {provider.location}, {provider.province}
                  </p>
                  <div className="flex items-center mb-4">
                    {renderStars(provider.rating)}
                    <span className="font-medium mr-2 ml-2">{provider.rating}</span>
                    <span className="text-muted-foreground">({provider.reviewCount} reviews)</span>
                  </div>
                </div>
                {provider.isVerified && (
                  <Badge className="verification-badge text-white">
                    <Shield className="w-3 h-3 mr-1" />
                    {provider.isPremium ? 'Premium' : 'Verified'}
                  </Badge>
                )}
              </div>

              <p className="text-muted-foreground mb-6">
                {provider.description}
              </p>

              <div className="flex flex-wrap gap-2 mb-6">
                {provider.services.map((service, index) => (
                  <Badge key={index} variant="secondary" className="service-chip text-accent-foreground">
                    {service}
                  </Badge>
                ))}
              </div>

              <div className="flex space-x-4">
                <Button onClick={handleContact} className="flex-1" data-testid="modal-contact-button">
                  <Phone className="w-4 h-4 mr-2" />
                  Contact Provider
                </Button>
                <Button variant="outline" onClick={handleEmail} className="flex-1" data-testid="modal-email-button">
                  <Mail className="w-4 h-4 mr-2" />
                  Send Email
                </Button>
              </div>
            </div>
          </div>

          {/* Provider Details Tabs */}
          <Tabs defaultValue="services" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="services">Services</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
              <TabsTrigger value="contact">Contact</TabsTrigger>
              <TabsTrigger value="coverage">Coverage</TabsTrigger>
            </TabsList>

            <TabsContent value="services" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Services Offered</h3>
                  <div className="space-y-2">
                    {provider.services.map((service, index) => (
                      <div key={index} className="flex items-center">
                        <Check className="w-4 h-4 text-accent mr-2" />
                        <span>{service}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Specialties</h3>
                  <div className="space-y-2">
                    {provider.specialties.map((specialty, index) => (
                      <div key={index} className="flex items-center">
                        <Check className="w-4 h-4 text-accent mr-2" />
                        <span>{specialty}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pricing Information */}
              <div className="mt-8 p-6 bg-muted/30 rounded-xl">
                <h3 className="text-lg font-semibold mb-4">Starting Price</h3>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-1">
                    R{provider.startingPrice.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Base service installation
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-4 text-center">
                  *Prices may vary based on specific requirements. Free consultation and quotes available.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-6">
              <div className="text-center py-8">
                <Star className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  {provider.rating}/5 Rating
                </h3>
                <p className="text-muted-foreground">
                  Based on {provider.reviewCount} customer reviews
                </p>
                <p className="text-sm text-muted-foreground mt-4">
                  Detailed reviews will be available soon
                </p>
              </div>
            </TabsContent>

            <TabsContent value="contact" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <Phone className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span>{provider.phone}</span>
                    </div>
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span>{provider.email}</span>
                    </div>
                    {provider.website && (
                      <div className="flex items-center">
                        <Globe className="w-4 h-4 mr-3 text-muted-foreground" />
                        <Button variant="link" onClick={handleWebsite} className="p-0 h-auto">
                          {provider.website}
                        </Button>
                      </div>
                    )}
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-3 text-muted-foreground" />
                      <span>{provider.location}, {provider.province}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Business Hours</h3>
                  <div className="space-y-2">
                    {Object.entries(provider.businessHours).map(([day, hours]) => (
                      <div key={day} className="flex justify-between">
                        <span className="capitalize font-medium">{day}:</span>
                        <span className="text-muted-foreground">{hours}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="coverage" className="mt-6">
              <h3 className="text-lg font-semibold mb-4">Service Coverage Areas</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {provider.coverageAreas.map((area, index) => (
                  <div key={index} className="flex items-center p-3 bg-muted/30 rounded-lg">
                    <MapPin className="w-4 h-4 mr-2 text-accent" />
                    <span>{area}</span>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
