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
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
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
  AlertCircle
} from "lucide-react";

interface DashboardProvider {
  id: string;
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  location: string;
  services: string[];
  isVerified: boolean;
  isPremium: boolean;
  rating: number;
  status: string;
}

interface Enquiry {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceType: string;
  location: string;
  urgency: string;
  description: string;
  status: string;
  createdAt: string;
}

export default function Dashboard() {
  const { toast } = useToast();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ email: "", password: "" });

  useEffect(() => {
    document.title = "Provider Dashboard - WorxNet";
  }, []);

  // Mock login check - in real implementation, this would check actual auth
  const checkAuth = () => {
    const token = localStorage.getItem("providerToken");
    return !!token;
  };

  useEffect(() => {
    setIsLoggedIn(checkAuth());
  }, []);

  const handleLogin = () => {
    // Mock login - in real implementation, this would call the auth API
    if (loginData.email && loginData.password) {
      localStorage.setItem("providerToken", "mock-token");
      setIsLoggedIn(true);
      toast({
        title: "Login Successful",
        description: "Welcome to your provider dashboard",
      });
    } else {
      toast({
        title: "Login Failed",
        description: "Please enter both email and password",
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("providerToken");
    setIsLoggedIn(false);
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out",
    });
  };

  // Mock data for demonstration
  const mockProvider: DashboardProvider = {
    id: "1",
    businessName: "SecureTech Solutions",
    contactName: "John Smith",
    email: "john@securetech.co.za",
    phone: "+27 11 123 4567",
    location: "Johannesburg, Gauteng",
    services: ["CCTV Installation", "Alarm Systems", "Access Control"],
    isVerified: true,
    isPremium: true,
    rating: 4.8,
    status: "active"
  };

  const mockEnquiries: Enquiry[] = [
    {
      id: "1",
      customerName: "Sarah Johnson",
      customerEmail: "sarah@email.com",
      customerPhone: "+27 82 123 4567",
      serviceType: "CCTV Installation",
      location: "Sandton, Johannesburg",
      urgency: "high",
      description: "Need 8-camera CCTV system for retail store",
      status: "new",
      createdAt: "2025-08-31T10:30:00Z"
    },
    {
      id: "2", 
      customerName: "Mike Williams",
      customerEmail: "mike@company.co.za",
      customerPhone: "+27 83 456 7890",
      serviceType: "Alarm Systems",
      location: "Cape Town, Western Cape",
      urgency: "medium",
      description: "Upgrade existing alarm system with smart features",
      status: "assigned",
      createdAt: "2025-08-30T14:15:00Z"
    }
  ];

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
              <div className="space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={loginData.email}
                    onChange={(e) => setLoginData({...loginData, email: e.target.value})}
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
                    data-testid="login-password-input"
                  />
                </div>
                <Button 
                  onClick={handleLogin} 
                  className="w-full"
                  data-testid="login-submit-button"
                >
                  Login to Dashboard
                </Button>
                <div className="text-center text-sm text-muted-foreground">
                  Don't have an account? <a href="/join" className="text-primary hover:underline">Apply to join</a>
                </div>
              </div>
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
                  <div className="text-2xl font-bold">{mockEnquiries.filter(e => e.status === 'new').length}</div>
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
                  <div className="text-2xl font-bold">{mockProvider.rating}/5</div>
                  <p className="text-xs text-muted-foreground">
                    Based on 28 reviews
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
                    {mockProvider.isVerified && <Badge className="bg-green-100 text-green-800">Verified</Badge>}
                    {mockProvider.isPremium && <Badge className="bg-purple-100 text-purple-800">Premium</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Active provider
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
                  {mockEnquiries.slice(0, 3).map((enquiry) => (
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
                      <Button size="sm" data-testid={`view-enquiry-${enquiry.id}`}>View Details</Button>
                    </div>
                  ))}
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
                  {mockEnquiries.map((enquiry) => (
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
                            <Button size="sm" data-testid={`respond-enquiry-${enquiry.id}`}>
                              Respond
                            </Button>
                            <Button size="sm" variant="outline" data-testid={`mark-completed-enquiry-${enquiry.id}`}>
                              Mark Completed
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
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
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="businessName">Business Name</Label>
                    <Input 
                      id="businessName" 
                      defaultValue={mockProvider.businessName}
                      data-testid="business-name-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contactName">Contact Name</Label>
                    <Input 
                      id="contactName" 
                      defaultValue={mockProvider.contactName}
                      data-testid="contact-name-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      defaultValue={mockProvider.email}
                      data-testid="email-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input 
                      id="phone" 
                      defaultValue={mockProvider.phone}
                      data-testid="phone-input"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="location">Service Location</Label>
                  <Input 
                    id="location" 
                    defaultValue={mockProvider.location}
                    data-testid="location-input"
                  />
                </div>

                <div>
                  <Label htmlFor="services">Services Offered</Label>
                  <Select>
                    <SelectTrigger data-testid="services-select">
                      <SelectValue placeholder="Select services" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cctv">CCTV Installation</SelectItem>
                      <SelectItem value="alarms">Alarm Systems</SelectItem>
                      <SelectItem value="access">Access Control</SelectItem>
                      <SelectItem value="network">Network Infrastructure</SelectItem>
                      <SelectItem value="wifi">Wi-Fi Solutions</SelectItem>
                      <SelectItem value="ndi">NDI Networks</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">Business Description</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Describe your business and expertise"
                    className="min-h-[100px]"
                    data-testid="description-textarea"
                  />
                </div>

                <div className="flex space-x-2">
                  <Button data-testid="save-profile-button">Save Changes</Button>
                  <Button variant="outline" data-testid="cancel-profile-button">Cancel</Button>
                </div>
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
      <Footer />
    </div>
  );
}