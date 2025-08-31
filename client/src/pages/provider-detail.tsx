import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Star, MapPin, Phone, Mail, Globe, Shield, Clock, Check } from "lucide-react";
import { mockProviders } from "@/lib/mock-data";
import { ServiceProvider } from "@shared/schema";

export default function ProviderDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();

  const { data: provider, isLoading, error } = useQuery({
    queryKey: ['/api/providers', id],
    queryFn: async (): Promise<ServiceProvider> => {
      // For now, find provider in mock data
      const foundProvider = mockProviders.find(p => p.id === id);
      if (!foundProvider) {
        throw new Error('Provider not found');
      }
      return foundProvider;
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (provider) {
      document.title = `${provider.name} - Verified Technical Service Provider | TechTrust SA`;
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute("content", `${provider.description} Located in ${provider.location}. Rating: ${provider.rating}/5 from ${provider.reviewCount} reviews.`);
      }
    }
  }, [provider]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="py-16 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse">
              <div className="h-64 bg-muted rounded-xl mb-8"></div>
              <div className="h-8 bg-muted rounded w-1/2 mb-4"></div>
              <div className="h-4 bg-muted rounded w-1/3 mb-8"></div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="h-32 bg-muted rounded"></div>
                <div className="h-32 bg-muted rounded"></div>
                <div className="h-32 bg-muted rounded"></div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="py-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-2xl font-bold mb-4">Provider Not Found</h1>
            <p className="text-muted-foreground mb-8">
              The service provider you're looking for doesn't exist or has been removed.
            </p>
            <Button onClick={() => setLocation('/providers')}>
              Browse All Providers
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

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

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="py-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Provider Header */}
          <div className="bg-card rounded-2xl overflow-hidden mb-8">
            <div className="relative h-64 bg-gradient-to-r from-primary to-primary/80">
              <div className="absolute inset-0 bg-black/20"></div>
              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex items-center justify-between text-white">
                  <div>
                    <h1 className="text-3xl font-bold mb-2" data-testid="provider-name">{provider.name}</h1>
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span>{provider.location}, {provider.province}</span>
                      </div>
                      <div className="flex items-center">
                        <Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{provider.rating}</span>
                        <span className="ml-1 opacity-80">({provider.reviewCount} reviews)</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {provider.isVerified && (
                      <Badge className="verification-badge text-white">
                        <Shield className="w-3 h-3 mr-1" />
                        {provider.isPremium ? 'Premium' : 'Verified'}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <p className="text-lg text-muted-foreground mb-6" data-testid="provider-description">
                    {provider.description}
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mb-6">
                    {provider.services.map((service, index) => (
                      <Badge key={index} variant="secondary" className="service-chip text-accent-foreground">
                        {service}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-center mb-4">
                        <div className="text-2xl font-bold text-primary mb-1">
                          From R{provider.startingPrice.toLocaleString()}
                        </div>
                        <div className="text-sm text-muted-foreground">Starting price</div>
                      </div>
                      
                      <div className="space-y-2">
                        <Button onClick={handleContact} className="w-full" data-testid="contact-button">
                          <Phone className="w-4 h-4 mr-2" />
                          Call Provider
                        </Button>
                        <Button variant="outline" onClick={handleEmail} className="w-full" data-testid="email-button">
                          <Mail className="w-4 h-4 mr-2" />
                          Send Email
                        </Button>
                        {provider.website && (
                          <Button variant="outline" onClick={handleWebsite} className="w-full" data-testid="website-button">
                            <Globe className="w-4 h-4 mr-2" />
                            Visit Website
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-3 flex items-center">
                        <Clock className="w-4 h-4 mr-2" />
                        Business Hours
                      </h3>
                      <div className="space-y-1 text-sm">
                        {Object.entries(provider.businessHours).map(([day, hours]) => (
                          <div key={day} className="flex justify-between">
                            <span className="capitalize">{day}:</span>
                            <span className="text-muted-foreground">{hours}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>

          {/* Provider Details Tabs */}
          <Tabs defaultValue="services" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="services" data-testid="services-tab">Services</TabsTrigger>
              <TabsTrigger value="reviews" data-testid="reviews-tab">Reviews</TabsTrigger>
              <TabsTrigger value="contact" data-testid="contact-tab">Contact</TabsTrigger>
              <TabsTrigger value="coverage" data-testid="coverage-tab">Coverage</TabsTrigger>
            </TabsList>
            
            <TabsContent value="services" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Services Offered</h3>
                    <div className="space-y-2">
                      {provider.services.map((service, index) => (
                        <div key={index} className="flex items-center">
                          <Check className="w-4 h-4 text-accent mr-2" />
                          <span>{service}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Specialties</h3>
                    <div className="space-y-2">
                      {provider.specialties.map((specialty, index) => (
                        <div key={index} className="flex items-center">
                          <Check className="w-4 h-4 text-accent mr-2" />
                          <span>{specialty}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card className="mt-6">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Experience</h3>
                  <p className="text-muted-foreground">
                    {provider.yearsExperience} years of professional experience in technical services and installations.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="reviews" className="mt-6">
              <Card>
                <CardContent className="p-6">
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
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="contact" className="mt-6">
              <Card>
                <CardContent className="p-6">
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
                            <a href={provider.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                              {provider.website}
                            </a>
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
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="coverage" className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Service Coverage Areas</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {provider.coverageAreas.map((area, index) => (
                      <div key={index} className="flex items-center p-3 bg-muted/30 rounded-lg">
                        <MapPin className="w-4 h-4 mr-2 text-accent" />
                        <span>{area}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
