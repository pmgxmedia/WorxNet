import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { Star, MapPin, Phone, Mail, Globe, Shield, X, Check, Clock, MessageCircle } from "lucide-react";
import { ServiceProvider } from "@shared/schema";

interface ProviderModalProps {
  provider: ServiceProvider;
  onClose: () => void;
}

export default function ProviderModal({ provider, onClose }: ProviderModalProps) {
  const [serviceRequestForm, setServiceRequestForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    serviceType: '',
    location: '',
    description: '',
    budget: '',
    urgency: 'medium'
  });
  const { toast } = useToast();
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

  const createServiceRequestMutation = useMutation({
    mutationFn: async (requestData: any) => {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });
      if (!response.ok) {
        throw new Error('Failed to submit service request');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Service Request Submitted!",
        description: "Your request has been sent to our admin team. We'll contact you soon.",
      });
      setServiceRequestForm({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        serviceType: '',
        location: '',
        description: '',
        budget: '',
        urgency: 'medium'
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit service request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleServiceRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createServiceRequestMutation.mutate({
      ...serviceRequestForm,
      assignedProviderId: provider.id,
    });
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
                alt={`${provider.name} company profile`}
                className="w-full h-64 object-cover rounded-xl"
                data-testid="provider-profile-image"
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
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="services">Services</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
              <TabsTrigger value="contact">Contact</TabsTrigger>
              <TabsTrigger value="coverage">Coverage</TabsTrigger>
              <TabsTrigger value="request">
                <MessageCircle className="w-4 h-4 mr-2" />
                Request Service
              </TabsTrigger>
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

            <TabsContent value="request" className="mt-6">
              <div className="max-w-2xl">
                <h3 className="text-lg font-semibold mb-4">Request Service from {provider.name}</h3>
                <p className="text-muted-foreground mb-6">
                  Fill out the form below to request a service quote. Your request will be sent directly to our admin team who will coordinate with the provider.
                </p>

                <form onSubmit={handleServiceRequestSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="customerName">Your Name *</Label>
                      <Input
                        id="customerName"
                        value={serviceRequestForm.customerName}
                        onChange={(e) => setServiceRequestForm(prev => ({...prev, customerName: e.target.value}))}
                        required
                        data-testid="service-request-name-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="customerEmail">Email Address *</Label>
                      <Input
                        id="customerEmail"
                        type="email"
                        value={serviceRequestForm.customerEmail}
                        onChange={(e) => setServiceRequestForm(prev => ({...prev, customerEmail: e.target.value}))}
                        required
                        data-testid="service-request-email-input"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="customerPhone">Phone Number</Label>
                      <Input
                        id="customerPhone"
                        type="tel"
                        value={serviceRequestForm.customerPhone}
                        onChange={(e) => setServiceRequestForm(prev => ({...prev, customerPhone: e.target.value}))}
                        data-testid="service-request-phone-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="serviceType">Service Type *</Label>
                      <Select value={serviceRequestForm.serviceType} onValueChange={(value) => setServiceRequestForm(prev => ({...prev, serviceType: value}))}>
                        <SelectTrigger data-testid="service-request-type-select">
                          <SelectValue placeholder="Select service type" />
                        </SelectTrigger>
                        <SelectContent>
                          {provider.services.map((service) => (
                            <SelectItem key={service} value={service}>
                              {service}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="location">Service Location *</Label>
                      <Input
                        id="location"
                        value={serviceRequestForm.location}
                        onChange={(e) => setServiceRequestForm(prev => ({...prev, location: e.target.value}))}
                        placeholder="Where do you need the service?"
                        required
                        data-testid="service-request-location-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="budget">Budget Range</Label>
                      <Select value={serviceRequestForm.budget} onValueChange={(value) => setServiceRequestForm(prev => ({...prev, budget: value}))}>
                        <SelectTrigger data-testid="service-request-budget-select">
                          <SelectValue placeholder="Select budget range" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="under-1000">Under R1,000</SelectItem>
                          <SelectItem value="1000-5000">R1,000 - R5,000</SelectItem>
                          <SelectItem value="5000-10000">R5,000 - R10,000</SelectItem>
                          <SelectItem value="10000-25000">R10,000 - R25,000</SelectItem>
                          <SelectItem value="25000-plus">R25,000+</SelectItem>
                          <SelectItem value="flexible">Flexible</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="urgency">Urgency Level *</Label>
                    <Select value={serviceRequestForm.urgency} onValueChange={(value) => setServiceRequestForm(prev => ({...prev, urgency: value}))}>
                      <SelectTrigger data-testid="service-request-urgency-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low - Within 2 weeks</SelectItem>
                        <SelectItem value="medium">Medium - Within 1 week</SelectItem>
                        <SelectItem value="high">High - Within 3 days</SelectItem>
                        <SelectItem value="urgent">Urgent - ASAP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="description">Project Description *</Label>
                    <Textarea
                      id="description"
                      value={serviceRequestForm.description}
                      onChange={(e) => setServiceRequestForm(prev => ({...prev, description: e.target.value}))}
                      placeholder="Please describe your project requirements, timeline, and any specific details..."
                      rows={4}
                      required
                      data-testid="service-request-description-textarea"
                    />
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button 
                      type="submit" 
                      disabled={createServiceRequestMutation.isPending}
                      className="flex-1"
                      data-testid="submit-service-request-button"
                    >
                      {createServiceRequestMutation.isPending ? "Sending..." : "Send Request"}
                    </Button>
                    <Button 
                      type="button"
                      variant="outline" 
                      onClick={() => setServiceRequestForm({
                        customerName: '',
                        customerEmail: '',
                        customerPhone: '',
                        serviceType: '',
                        location: '',
                        description: '',
                        budget: '',
                        urgency: 'medium'
                      })}
                      data-testid="clear-service-request-button"
                    >
                      Clear Form
                    </Button>
                  </div>
                </form>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
