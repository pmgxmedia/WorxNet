import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
import { ObjectUploader } from "@/components/ObjectUploader";
import type { ServiceProvider, CustomerEnquiry } from "@shared/schema";
import type { UploadResult } from "@uppy/core";
import { 
  User, 
  Bell, 
  Settings, 
  Star, 
  Phone, 
  Mail, 
  MapPin, 
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  MessageSquare,
  Eye,
  X,
  Upload,
  Camera
} from "lucide-react";

interface ProviderLoginData {
  email: string;
  password: string;
}

interface EnquiryResponse {
  providerResponse: string;
  providerNotes?: string;
  status: "in_progress" | "completed" | "cancelled";
}

export default function Dashboard() {
  const { toast } = useToast();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState<ProviderLoginData>({ email: "", password: "" });
  const [selectedEnquiry, setSelectedEnquiry] = useState<CustomerEnquiry | null>(null);
  const [responseForm, setResponseForm] = useState<EnquiryResponse>({
    providerResponse: "",
    providerNotes: "",
    status: "in_progress"
  });
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    province: "",
    services: [] as string[],
    description: "",
  });

  useEffect(() => {
    document.title = "Provider Dashboard - WorxNet";
  }, []);

  // Check authentication status
  const checkAuth = () => {
    const token = localStorage.getItem("providerToken");
    return !!token;
  };

  useEffect(() => {
    setIsLoggedIn(checkAuth());
  }, []);

  // Provider profile query
  const { data: provider, isLoading: profileLoading } = useQuery<ServiceProvider>({
    queryKey: ["/api/provider/me"],
    enabled: isLoggedIn,
    retry: false,
  });

  // Update profile form when provider data is loaded
  useEffect(() => {
    if (provider) {
      setProfileForm({
        name: provider.name || "",
        email: provider.email || "",
        phone: provider.phone || "",
        location: provider.location || "",
        province: provider.province || "",
        services: provider.services || [],
        description: provider.description || "",
      });
    }
  }, [provider]);

  // Provider enquiries query
  const { data: enquiries, isLoading: enquiriesLoading, refetch: refetchEnquiries } = useQuery<CustomerEnquiry[]>({
    queryKey: ["/api/provider/enquiries"],
    enabled: isLoggedIn,
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async (data: ProviderLoginData) => {
      const response = await fetch("/api/provider/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Login failed" }));
        throw new Error(errorData.message || "Login failed");
      }
      return await response.json();
    },
    onSuccess: (data) => {
      localStorage.setItem("providerToken", data.token);
      setIsLoggedIn(true);
      toast({
        title: "Login Successful",
        description: "Welcome to your provider dashboard",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/provider"] });
    },
    onError: (error) => {
      toast({
        title: "Login Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Response mutation
  const responseMutation = useMutation({
    mutationFn: async ({ enquiryId, response }: { enquiryId: string; response: EnquiryResponse }) => {
      const token = localStorage.getItem("providerToken");
      const res = await fetch(`/api/provider/enquiries/${enquiryId}/response`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(response),
      });
      if (!res.ok) {
        throw new Error("Failed to submit response");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Response Submitted",
        description: "Your response has been sent to the customer",
      });
      setSelectedEnquiry(null);
      setResponseForm({ providerResponse: "", providerNotes: "", status: "in_progress" });
      refetchEnquiries();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit response. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Image upload mutation
  const imageUploadMutation = useMutation({
    mutationFn: async (imageUrl: string) => {
      const token = localStorage.getItem("providerToken");
      const res = await fetch("/api/provider/profile-image", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ profileImageURL: imageUrl }),
      });
      if (!res.ok) {
        throw new Error("Failed to update profile image");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Profile Image Updated",
        description: "Your profile image has been successfully updated",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/provider/me"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update profile image. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Profile update mutation
  const profileUpdateMutation = useMutation({
    mutationFn: async (profileData: any) => {
      const token = localStorage.getItem("providerToken");
      const res = await fetch("/api/provider/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      });
      if (!res.ok) {
        throw new Error("Failed to update profile");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Profile Updated",
        description: "Your business profile has been successfully updated",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/provider/me"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(loginData);
  };

  const handleLogout = () => {
    localStorage.removeItem("providerToken");
    setIsLoggedIn(false);
    queryClient.clear();
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out",
    });
  };

  const handleSubmitResponse = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedEnquiry) {
      responseMutation.mutate({
        enquiryId: selectedEnquiry.id,
        response: responseForm
      });
    }
  };

  const handleGetUploadParameters = async () => {
    const token = localStorage.getItem("providerToken");
    const response = await fetch("/api/objects/upload", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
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
        imageUploadMutation.mutate(uploadURL);
      }
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    profileUpdateMutation.mutate(profileForm);
  };

  const handleProfileInputChange = (field: string, value: string | string[]) => {
    setProfileForm(prev => ({
      ...prev,
      [field]: value
    }));
  };


  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center min-h-[80vh] px-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Provider Login</CardTitle>
              <CardDescription>
                Access your provider dashboard to manage your business profile and enquiries
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={loginData.email}
                    onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                    required
                    data-testid="login-email-input"
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                    required
                    data-testid="login-password-input"
                  />
                </div>
                <Button 
                  type="submit"
                  className="w-full"
                  disabled={loginMutation.isPending}
                  data-testid="login-submit-button"
                >
                  {loginMutation.isPending ? "Logging in..." : "Login to Dashboard"}
                </Button>
                <div className="text-center text-sm text-muted-foreground">
                  Don't have an account? <a href="/join" className="text-primary hover:underline">Apply to join</a>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new": return "bg-blue-100 text-blue-800";
      case "assigned": return "bg-yellow-100 text-yellow-800";
      case "completed": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "high": return "bg-red-100 text-red-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Provider Dashboard</h1>
            <p className="text-muted-foreground">Manage your business profile and customer enquiries</p>
          </div>
          <Button variant="outline" onClick={handleLogout} data-testid="logout-button">
            Logout
          </Button>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="enquiries">Enquiries</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">New Enquiries</CardTitle>
                  <Bell className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{enquiries?.filter(e => e.status === 'new' || e.status === 'assigned').length || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    +2 from last week
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Rating</CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{provider?.rating || '0.0'}/5</div>
                  <p className="text-xs text-muted-foreground">
                    Based on {provider?.reviewCount || 0} reviews
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Status</CardTitle>
                  <Shield className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    {provider?.isVerified && <Badge className="bg-green-100 text-green-800">Verified</Badge>}
                    {provider?.isPremium && <Badge className="bg-purple-100 text-purple-800">Premium</Badge>}
                    {provider?.isApproved && <Badge className="bg-blue-100 text-blue-800">Approved</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {provider?.isApproved ? 'Active provider' : 'Pending approval'}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Enquiries</CardTitle>
                <CardDescription>Latest customer enquiries for your services</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {enquiriesLoading ? (
                    <div className="text-center py-4">Loading enquiries...</div>
                  ) : enquiries && enquiries.length > 0 ? (
                    enquiries.slice(0, 3).map((enquiry: CustomerEnquiry) => (
                    <div key={enquiry.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`enquiry-${enquiry.id}`}>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-medium">{enquiry.customerName}</h4>
                          <Badge className={getUrgencyColor(enquiry.urgency)}>{enquiry.urgency}</Badge>
                          <Badge className={getStatusColor(enquiry.status)}>{enquiry.status}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{enquiry.serviceType} - {enquiry.location}</p>
                        <p className="text-sm mt-1">{enquiry.description}</p>
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => setSelectedEnquiry(enquiry)}
                        data-testid={`view-enquiry-${enquiry.id}`}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View Details
                      </Button>
                    </div>
                  ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No enquiries found
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="enquiries" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>All Enquiries</CardTitle>
                <CardDescription>Manage all customer enquiries for your services</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {enquiriesLoading ? (
                    <div className="text-center py-8">Loading enquiries...</div>
                  ) : enquiries && enquiries.length > 0 ? (
                    enquiries.map((enquiry: CustomerEnquiry) => (
                    <Card key={enquiry.id} data-testid={`enquiry-card-${enquiry.id}`}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <CardTitle className="text-lg">{enquiry.customerName}</CardTitle>
                            <Badge className={getUrgencyColor(enquiry.urgency)}>{enquiry.urgency}</Badge>
                            <Badge className={getStatusColor(enquiry.status)}>{enquiry.status}</Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(enquiry.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <CardDescription>{enquiry.serviceType} - {enquiry.location}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <p>{enquiry.description}</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div className="flex items-center space-x-2">
                              <Mail className="h-4 w-4" />
                              <span>{enquiry.customerEmail}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Phone className="h-4 w-4" />
                              <span>{enquiry.customerPhone}</span>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button 
                              size="sm" 
                              onClick={() => setSelectedEnquiry(enquiry)}
                              data-testid={`respond-enquiry-${enquiry.id}`}
                            >
                              <MessageSquare className="w-4 h-4 mr-1" />
                              Respond
                            </Button>
                            {enquiry.providerResponse && (
                              <Badge variant="outline">Responded</Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No enquiries found
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Business Profile</CardTitle>
                <CardDescription>Update your business information and services</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Profile Image Section */}
                <div className="flex flex-col items-center space-y-4 pb-6 border-b">
                  <div className="relative">
                    {provider?.profileImage ? (
                      <img
                        src={provider.profileImage.startsWith('/objects/') 
                          ? provider.profileImage 
                          : `/public-objects/${provider.profileImage}`}
                        alt="Profile"
                        className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                        data-testid="current-profile-image"
                      />
                    ) : (
                      <div className="w-32 h-32 rounded-full bg-muted flex items-center justify-center border-4 border-white shadow-lg">
                        <User className="w-16 h-16 text-muted-foreground" />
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
                      Upload a professional profile photo to help customers recognize your business
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Max file size: 5MB • Formats: JPG, PNG, GIF
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="businessName">Business Name</Label>
                      <Input 
                        id="businessName" 
                        value={profileForm.name}
                        onChange={(e) => handleProfileInputChange('name', e.target.value)}
                        data-testid="business-name-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contactName">Contact Name</Label>
                      <Input 
                        id="contactName" 
                        value={profileForm.name}
                        onChange={(e) => handleProfileInputChange('name', e.target.value)}
                        data-testid="contact-name-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input 
                        id="email" 
                        type="email" 
                        value={profileForm.email}
                        onChange={(e) => handleProfileInputChange('email', e.target.value)}
                        data-testid="email-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input 
                        id="phone" 
                        value={profileForm.phone}
                        onChange={(e) => handleProfileInputChange('phone', e.target.value)}
                        data-testid="phone-input"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="location">City/Area</Label>
                      <Input 
                        id="location" 
                        value={profileForm.location}
                        onChange={(e) => handleProfileInputChange('location', e.target.value)}
                        placeholder="e.g. Johannesburg, Sandton"
                        data-testid="location-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="province">Province</Label>
                      <Select 
                        value={profileForm.province}
                        onValueChange={(value) => handleProfileInputChange('province', value)}
                      >
                        <SelectTrigger data-testid="province-select">
                          <SelectValue placeholder="Select province" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="gauteng">Gauteng</SelectItem>
                          <SelectItem value="western-cape">Western Cape</SelectItem>
                          <SelectItem value="kwazulu-natal">KwaZulu-Natal</SelectItem>
                          <SelectItem value="eastern-cape">Eastern Cape</SelectItem>
                          <SelectItem value="free-state">Free State</SelectItem>
                          <SelectItem value="limpopo">Limpopo</SelectItem>
                          <SelectItem value="mpumalanga">Mpumalanga</SelectItem>
                          <SelectItem value="north-west">North West</SelectItem>
                          <SelectItem value="northern-cape">Northern Cape</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">Business Description</Label>
                    <Textarea 
                      id="description" 
                      value={profileForm.description}
                      onChange={(e) => handleProfileInputChange('description', e.target.value)}
                      placeholder="Describe your business and expertise"
                      className="min-h-[100px]"
                      data-testid="description-textarea"
                    />
                  </div>

                  <div className="flex space-x-2">
                    <Button 
                      type="submit" 
                      disabled={profileUpdateMutation.isPending}
                      data-testid="save-profile-button"
                    >
                      {profileUpdateMutation.isPending ? "Saving..." : "Save Changes"}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setProfileForm({
                        name: provider?.name || "",
                        email: provider?.email || "",
                        phone: provider?.phone || "",
                        location: provider?.location || "",
                        province: provider?.province || "",
                        services: provider?.services || [],
                        description: provider?.description || "",
                      })}
                      data-testid="cancel-profile-button"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
                <CardDescription>Manage your account preferences and notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input 
                    id="currentPassword" 
                    type="password"
                    data-testid="current-password-input"
                  />
                </div>
                <div>
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input 
                    id="newPassword" 
                    type="password"
                    data-testid="new-password-input"
                  />
                </div>
                <div>
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input 
                    id="confirmPassword" 
                    type="password"
                    data-testid="confirm-password-input"
                  />
                </div>
                <Button data-testid="change-password-button">Change Password</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Verification Status</CardTitle>
                <CardDescription>Your current verification and premium status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-5 w-5 text-green-600" />
                      <span>Background Verification</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Verified</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Star className="h-5 w-5 text-purple-600" />
                      <span>Premium Membership</span>
                    </div>
                    <Badge className="bg-purple-100 text-purple-800">Active</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Enquiry Response Modal */}
      {selectedEnquiry && (
        <Dialog open={true} onOpenChange={() => setSelectedEnquiry(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Respond to Enquiry</DialogTitle>
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4 z-10"
                onClick={() => setSelectedEnquiry(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            </DialogHeader>

            <div className="space-y-6">
              {/* Customer Details */}
              <div className="p-4 bg-muted/30 rounded-lg">
                <h3 className="font-semibold mb-3">Customer Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Name:</span> {selectedEnquiry.customerName}
                  </div>
                  <div>
                    <span className="font-medium">Email:</span> {selectedEnquiry.customerEmail}
                  </div>
                  <div>
                    <span className="font-medium">Phone:</span> {selectedEnquiry.customerPhone || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium">Service:</span> {selectedEnquiry.serviceType}
                  </div>
                  <div>
                    <span className="font-medium">Location:</span> {selectedEnquiry.location}
                  </div>
                  <div>
                    <span className="font-medium">Budget:</span> {selectedEnquiry.budget || 'Not specified'}
                  </div>
                  <div>
                    <span className="font-medium">Urgency:</span> 
                    <Badge className={getUrgencyColor(selectedEnquiry.urgency)} variant="outline">
                      {selectedEnquiry.urgency}
                    </Badge>
                  </div>
                  <div>
                    <span className="font-medium">Status:</span> 
                    <Badge className={getStatusColor(selectedEnquiry.status)} variant="outline">
                      {selectedEnquiry.status}
                    </Badge>
                  </div>
                </div>
                <div className="mt-4">
                  <span className="font-medium">Description:</span>
                  <p className="mt-1 text-sm">{selectedEnquiry.description}</p>
                </div>
                {selectedEnquiry.adminNotes && (
                  <div className="mt-4">
                    <span className="font-medium">Admin Notes:</span>
                    <p className="mt-1 text-sm">{selectedEnquiry.adminNotes}</p>
                  </div>
                )}
              </div>

              {/* Previous Response (if any) */}
              {selectedEnquiry.providerResponse && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold mb-2">Your Previous Response</h3>
                  <p className="text-sm mb-2">{selectedEnquiry.providerResponse}</p>
                  {selectedEnquiry.providerNotes && (
                    <div className="text-sm">
                      <span className="font-medium">Notes:</span> {selectedEnquiry.providerNotes}
                    </div>
                  )}
                  <div className="text-xs text-muted-foreground mt-2">
                    Responded on: {selectedEnquiry.respondedAt ? new Date(selectedEnquiry.respondedAt).toLocaleDateString() : 'Unknown'}
                  </div>
                </div>
              )}

              {/* Response Form */}
              <form onSubmit={handleSubmitResponse} className="space-y-4">
                <div>
                  <Label htmlFor="providerResponse">Your Response *</Label>
                  <Textarea
                    id="providerResponse"
                    value={responseForm.providerResponse}
                    onChange={(e) => setResponseForm(prev => ({...prev, providerResponse: e.target.value}))}
                    placeholder="Provide your response to the customer's enquiry..."
                    rows={4}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="providerNotes">Internal Notes (Optional)</Label>
                  <Textarea
                    id="providerNotes"
                    value={responseForm.providerNotes}
                    onChange={(e) => setResponseForm(prev => ({...prev, providerNotes: e.target.value}))}
                    placeholder="Add any internal notes for admin reference..."
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="status">Update Status</Label>
                  <Select 
                    value={responseForm.status} 
                    onValueChange={(value: "in_progress" | "completed" | "cancelled") => 
                      setResponseForm(prev => ({...prev, status: value}))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button 
                    type="submit" 
                    disabled={responseMutation.isPending}
                    className="flex-1"
                  >
                    {responseMutation.isPending ? "Sending..." : "Send Response"}
                  </Button>
                  <Button 
                    type="button"
                    variant="outline" 
                    onClick={() => setSelectedEnquiry(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          </DialogContent>
        </Dialog>
      )}

      <Footer />
    </div>
  );
}