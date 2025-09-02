import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
import { ObjectUploader } from "@/components/ObjectUploader";
import { insertProviderApplicationSchema } from "@shared/schema";
import { z } from "zod";
import type { UploadResult } from "@uppy/core";
import { 
  Shield, 
  Star, 
  Phone, 
  Mail, 
  MapPin, 
  Building, 
  Users, 
  FileText,
  CheckCircle,
  Settings,
  Camera,
  User
} from "lucide-react";

const joinFormSchema = insertProviderApplicationSchema.extend({
  termsAccepted: z.boolean().refine(val => val === true, {
    message: "You must accept the terms and conditions"
  }),
  privacyAccepted: z.boolean().refine(val => val === true, {
    message: "You must accept the privacy policy"
  })
});

type JoinFormData = z.infer<typeof joinFormSchema>;

const serviceOptions = [
  { value: "cctv", label: "CCTV Installation" },
  { value: "alarms", label: "Alarm Systems" },
  { value: "access", label: "Access Control" },
  { value: "network", label: "Network Infrastructure" },
  { value: "wifi", label: "Wi-Fi Solutions" },
  { value: "ndi", label: "NDI Networks" }
];

const provinceOptions = [
  { value: "gauteng", label: "Gauteng" },
  { value: "western-cape", label: "Western Cape" },
  { value: "kwazulu-natal", label: "KwaZulu-Natal" },
  { value: "eastern-cape", label: "Eastern Cape" },
  { value: "free-state", label: "Free State" },
  { value: "limpopo", label: "Limpopo" },
  { value: "mpumalanga", label: "Mpumalanga" },
  { value: "north-west", label: "North West" },
  { value: "northern-cape", label: "Northern Cape" }
];

export default function Join() {
  const { toast } = useToast();
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [profileImageUrl, setProfileImageUrl] = useState<string>("");

  const form = useForm<JoinFormData>({
    resolver: zodResolver(joinFormSchema),
    defaultValues: {
      businessName: "",
      contactName: "",
      email: "",
      phone: "",
      location: "",
      province: "",
      services: [],
      yearsExperience: 0,
      businessLicense: "",
      insurance: "",
      previousWork: "",
      website: "",
      termsAccepted: false,
      privacyAccepted: false
    }
  });

  const submitMutation = useMutation({
    mutationFn: async (data: Omit<JoinFormData, 'termsAccepted' | 'privacyAccepted'>) => {
      const response = await fetch("/api/provider-applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Unknown error" }));
        throw new Error(errorData.message || "Failed to submit application");
      }
      
      return await response.json();
    },
    onSuccess: () => {
      setIsSubmitted(true);
      toast({
        title: "Application Submitted",
        description: "Your provider application has been submitted successfully. We'll review it within 2-3 business days.",
      });
    },
    onError: (error) => {
      console.error("Application submission error:", error);
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your application. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    document.title = "Join as Provider - WorxNet";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", "Apply to become a verified technical service provider on WorxNet. Join South Africa's most trusted network of CCTV, security, and networking professionals.");
    }
  }, []);

  const handleServiceToggle = (serviceValue: string, checked: boolean) => {
    if (checked) {
      const newServices = [...selectedServices, serviceValue];
      setSelectedServices(newServices);
      form.setValue("services", newServices);
    } else {
      const newServices = selectedServices.filter(s => s !== serviceValue);
      setSelectedServices(newServices);
      form.setValue("services", newServices);
    }
  };

  const handleGetUploadParameters = async () => {
    const response = await fetch("/api/public/objects/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      throw new Error("Failed to get upload URL");
    }
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleImageUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadURL = result.successful[0].uploadURL;
      if (uploadURL) {
        setProfileImageUrl(uploadURL);
        form.setValue("profileImage", uploadURL);
        toast({
          title: "Image Uploaded",
          description: "Your profile picture has been uploaded successfully",
        });
      }
    }
  };

  const onSubmit = (data: JoinFormData) => {
    const { termsAccepted, privacyAccepted, ...applicationData } = data;
    applicationData.services = selectedServices;
    if (profileImageUrl) {
      applicationData.profileImage = profileImageUrl;
    }
    submitMutation.mutate(applicationData);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center min-h-[80vh] px-4">
          <Card className="w-full max-w-2xl text-center">
            <CardHeader>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-2xl">Application Submitted Successfully!</CardTitle>
              <CardDescription className="text-lg">
                Thank you for applying to join WorxNet as a verified service provider.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  We've received your application and will review it within 2-3 business days. 
                  Our verification team will contact you if any additional information is needed.
                </p>
                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">What happens next?</h4>
                  <ul className="text-sm text-left space-y-1">
                    <li>• Background and credential verification</li>
                    <li>• Business license and insurance review</li>
                    <li>• Reference and previous work checks</li>
                    <li>• Final approval and profile setup</li>
                  </ul>
                </div>
                <Button 
                  onClick={() => window.location.href = "/"} 
                  className="w-full"
                  data-testid="return-home-button"
                >
                  Return to Home
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Join WorxNet as a Service Provider</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Become part of South Africa's most trusted network of verified technical service providers. 
            Grow your business with qualified leads and build customer trust.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="text-center p-4">
            <Shield className="w-8 h-8 text-primary mx-auto mb-2" />
            <h3 className="font-semibold mb-1">Verification Process</h3>
            <p className="text-sm text-muted-foreground">Background checks and credential verification</p>
          </div>
          <div className="text-center p-4">
            <Users className="w-8 h-8 text-primary mx-auto mb-2" />
            <h3 className="font-semibold mb-1">Quality Leads</h3>
            <p className="text-sm text-muted-foreground">Connect with customers actively seeking your services</p>
          </div>
          <div className="text-center p-4">
            <Star className="w-8 h-8 text-primary mx-auto mb-2" />
            <h3 className="font-semibold mb-1">Build Trust</h3>
            <p className="text-sm text-muted-foreground">Verified badge and customer reviews boost credibility</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Provider Application</CardTitle>
            <CardDescription>
              Complete this form to apply as a verified service provider on WorxNet
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Business Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <Building className="w-5 h-5 mr-2" />
                  Business Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="businessName">Business Name *</Label>
                    <Input
                      id="businessName"
                      {...form.register("businessName")}
                      placeholder="Your Company Name"
                      data-testid="business-name-input"
                    />
                    {form.formState.errors.businessName && (
                      <p className="text-sm text-red-600 mt-1">{form.formState.errors.businessName.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="contactName">Contact Person *</Label>
                    <Input
                      id="contactName"
                      {...form.register("contactName")}
                      placeholder="Your Full Name"
                      data-testid="contact-name-input"
                    />
                    {form.formState.errors.contactName && (
                      <p className="text-sm text-red-600 mt-1">{form.formState.errors.contactName.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Business Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      {...form.register("email")}
                      placeholder="business@example.co.za"
                      data-testid="email-input"
                    />
                    {form.formState.errors.email && (
                      <p className="text-sm text-red-600 mt-1">{form.formState.errors.email.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      {...form.register("phone")}
                      placeholder="+27 11 123 4567"
                      data-testid="phone-input"
                    />
                    {form.formState.errors.phone && (
                      <p className="text-sm text-red-600 mt-1">{form.formState.errors.phone.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="location">City/Area *</Label>
                    <Input
                      id="location"
                      {...form.register("location")}
                      placeholder="Johannesburg, Sandton"
                      data-testid="location-input"
                    />
                    {form.formState.errors.location && (
                      <p className="text-sm text-red-600 mt-1">{form.formState.errors.location.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="province">Province *</Label>
                    <Select onValueChange={(value) => form.setValue("province", value)}>
                      <SelectTrigger data-testid="province-select">
                        <SelectValue placeholder="Select province" />
                      </SelectTrigger>
                      <SelectContent>
                        {provinceOptions.map((province) => (
                          <SelectItem key={province.value} value={province.value}>
                            {province.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.province && (
                      <p className="text-sm text-red-600 mt-1">{form.formState.errors.province.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="physicalAddress">Physical Address *</Label>
                  <Textarea
                    id="physicalAddress"
                    {...form.register("physicalAddress")}
                    placeholder="Street address, building name, suburb, postal code"
                    className="min-h-[80px]"
                    data-testid="physical-address-input"
                  />
                  {form.formState.errors.physicalAddress && (
                    <p className="text-sm text-red-600 mt-1">{form.formState.errors.physicalAddress.message}</p>
                  )}
                </div>
              </div>

              {/* Services */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <Settings className="w-5 h-5 mr-2" />
                  Services Offered *
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {serviceOptions.map((service) => (
                    <div key={service.value} className="flex items-center space-x-2">
                      <Checkbox
                        id={service.value}
                        checked={selectedServices.includes(service.value)}
                        onCheckedChange={(checked) => 
                          handleServiceToggle(service.value, checked as boolean)
                        }
                        data-testid={`service-${service.value}-checkbox`}
                      />
                      <Label htmlFor={service.value} className="text-sm font-normal">
                        {service.label}
                      </Label>
                    </div>
                  ))}
                </div>
                {selectedServices.length === 0 && form.formState.errors.services && (
                  <p className="text-sm text-red-600">Please select at least one service</p>
                )}
              </div>

              {/* Experience */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  Experience & Credentials
                </h3>
                
                <div>
                  <Label htmlFor="yearsExperience">Years of Experience *</Label>
                  <Input
                    id="yearsExperience"
                    type="number"
                    min="0"
                    {...form.register("yearsExperience", { valueAsNumber: true })}
                    placeholder="5"
                    data-testid="years-experience-input"
                  />
                  {form.formState.errors.yearsExperience && (
                    <p className="text-sm text-red-600 mt-1">{form.formState.errors.yearsExperience.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="businessLicense">Business License Number</Label>
                    <Input
                      id="businessLicense"
                      {...form.register("businessLicense")}
                      placeholder="Optional"
                      data-testid="business-license-input"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="profileImage">Profile Picture</Label>
                    <div className="flex flex-col items-center space-y-4 p-6 border-2 border-dashed border-muted-foreground/25 rounded-lg bg-muted/10">
                      <div className="relative">
                        {profileImageUrl ? (
                          <img
                            src={profileImageUrl}
                            alt="Profile Preview"
                            className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                            data-testid="profile-image-preview"
                          />
                        ) : (
                          <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center border-4 border-white shadow-lg">
                            <User className="w-12 h-12 text-muted-foreground" />
                          </div>
                        )}
                        <div className="absolute bottom-0 right-0">
                          <ObjectUploader
                            maxNumberOfFiles={1}
                            maxFileSize={5242880} // 5MB
                            onGetUploadParameters={handleGetUploadParameters}
                            onComplete={handleImageUploadComplete}
                            buttonClassName="rounded-full p-2 bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg"
                          >
                            <Camera className="w-4 h-4" />
                          </ObjectUploader>
                        </div>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">
                          Upload a professional profile photo
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Max file size: 5MB • Formats: JPG, PNG, GIF
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="website">Website (Optional)</Label>
                  <Input
                    id="website"
                    {...form.register("website")}
                    placeholder="https://yourwebsite.co.za"
                    data-testid="website-input"
                  />
                </div>

                <div>
                  <Label htmlFor="previousWork">Previous Work & References</Label>
                  <Textarea
                    id="previousWork"
                    {...form.register("previousWork")}
                    placeholder="Describe your previous projects, notable clients, or provide references..."
                    className="min-h-[120px]"
                    data-testid="previous-work-textarea"
                  />
                </div>
              </div>

              {/* Terms and Conditions */}
              <div className="space-y-4 border-t pt-6">
                <h3 className="text-lg font-semibold">Terms & Conditions</h3>
                
                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <Checkbox
                      id="termsAccepted"
                      checked={form.watch("termsAccepted")}
                      onCheckedChange={(checked) => form.setValue("termsAccepted", checked as boolean)}
                      data-testid="terms-checkbox"
                    />
                    <Label htmlFor="termsAccepted" className="text-sm leading-relaxed">
                      I agree to the <a href="/terms" className="text-primary hover:underline">Terms and Conditions</a> and 
                      understand that my application will be subject to verification.
                    </Label>
                  </div>
                  {form.formState.errors.termsAccepted && (
                    <p className="text-sm text-red-600 ml-6">{form.formState.errors.termsAccepted.message}</p>
                  )}
                  
                  <div className="flex items-start space-x-2">
                    <Checkbox
                      id="privacyAccepted"
                      checked={form.watch("privacyAccepted")}
                      onCheckedChange={(checked) => form.setValue("privacyAccepted", checked as boolean)}
                      data-testid="privacy-checkbox"
                    />
                    <Label htmlFor="privacyAccepted" className="text-sm leading-relaxed">
                      I agree to the <a href="/privacy" className="text-primary hover:underline">Privacy Policy</a> and 
                      consent to background checks and verification processes.
                    </Label>
                  </div>
                  {form.formState.errors.privacyAccepted && (
                    <p className="text-sm text-red-600 ml-6">{form.formState.errors.privacyAccepted.message}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4 pt-6">
                <Button 
                  type="submit" 
                  disabled={submitMutation.isPending}
                  className="flex-1"
                  data-testid="submit-application-button"
                >
                  {submitMutation.isPending ? "Submitting..." : "Submit Application"}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => window.history.back()}
                  className="flex-1"
                  data-testid="cancel-application-button"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      
      <Footer />
    </div>
  );
}