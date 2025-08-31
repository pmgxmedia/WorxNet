import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
import { z } from "zod";
import { 
  Shield, 
  Users, 
  FileText, 
  BarChart3,
  Eye,
  Check,
  X,
  LogOut,
  UserCheck,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Building
} from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required")
});

type LoginFormData = z.infer<typeof loginSchema>;

interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

interface ProviderApplication {
  id: string;
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  location: string;
  province: string;
  services: string[];
  yearsExperience: number;
  businessLicense?: string;
  insurance?: string;
  previousWork?: string;
  website?: string;
  status: "pending" | "approved" | "rejected";
  adminNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

interface Stats {
  totalProviders: number;
  verifiedProviders: number;
  premiumProviders: number;
  totalEnquiries: number;
  newEnquiries: number;
  assignedEnquiries: number;
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
}

export default function Admin() {
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<ProviderApplication | null>(null);

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  // Check authentication status
  const { data: authData, isLoading: authLoading } = useQuery({
    queryKey: ["/api/admin/me"],
    enabled: !isAuthenticated,
    retry: false,
  });

  // Get platform statistics
  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["/api/admin/stats"],
    enabled: isAuthenticated,
  });

  // Get provider applications
  const { data: applications, isLoading: applicationsLoading } = useQuery<ProviderApplication[]>({
    queryKey: ["/api/admin/applications"],
    enabled: isAuthenticated,
  });

  useEffect(() => {
    document.title = "Admin Dashboard - WorxNet";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", "WorxNet admin dashboard for managing service provider applications and platform statistics.");
    }
  }, []);

  useEffect(() => {
    if (authData && !authLoading) {
      setIsAuthenticated(true);
      setAdminUser(authData as AdminUser);
    }
  }, [authData, authLoading]);

  const loginMutation = useMutation({
    mutationFn: async (data: LoginFormData) => {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Login failed" }));
        throw new Error(errorData.message || "Login failed");
      }

      return await response.json();
    },
    onSuccess: (data) => {
      setIsAuthenticated(true);
      setAdminUser(data.user);
      toast({
        title: "Login Successful",
        description: "Welcome to the admin dashboard.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin"] });
    },
    onError: (error) => {
      toast({
        title: "Login Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "include",
      });
      
      if (!response.ok) {
        throw new Error("Logout failed");
      }
      
      return response.json();
    },
    onSuccess: () => {
      setIsAuthenticated(false);
      setAdminUser(null);
      queryClient.clear();
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
    },
  });

  const updateApplicationMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: string; notes?: string }) => {
      const response = await fetch(`/api/admin/applications/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ status, adminNotes: notes }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Update failed" }));
        throw new Error(errorData.message || "Failed to update application");
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/applications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setSelectedApplication(null);
      toast({
        title: "Application Updated",
        description: "The application status has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onLogin = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary">Pending</Badge>;
      case "approved":
        return <Badge variant="default" className="bg-green-600">Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-ZA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Login form
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center min-h-[80vh] px-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-6 h-6 text-primary-foreground" />
              </div>
              <CardTitle>Admin Login</CardTitle>
              <CardDescription>
                Access the WorxNet administration panel
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    {...loginForm.register("email")}
                    placeholder="admin@worxnet.co.za"
                    data-testid="admin-email-input"
                  />
                  {loginForm.formState.errors.email && (
                    <p className="text-sm text-red-600 mt-1">{loginForm.formState.errors.email.message}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    {...loginForm.register("password")}
                    placeholder="Enter your password"
                    data-testid="admin-password-input"
                  />
                  {loginForm.formState.errors.password && (
                    <p className="text-sm text-red-600 mt-1">{loginForm.formState.errors.password.message}</p>
                  )}
                </div>

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={loginMutation.isPending}
                  data-testid="admin-login-button"
                >
                  {loginMutation.isPending ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  // Admin dashboard
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Admin Header */}
      <div className="bg-card border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Admin Dashboard</h1>
              <p className="text-muted-foreground">
                Welcome back, {adminUser?.firstName} {adminUser?.lastName}
              </p>
            </div>
            <Button 
              variant="outline" 
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              data-testid="admin-logout-button"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview" data-testid="overview-tab">Overview</TabsTrigger>
            <TabsTrigger value="applications" data-testid="applications-tab">Applications</TabsTrigger>
            <TabsTrigger value="providers" data-testid="providers-tab">Providers</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalApplications || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats?.pendingApplications || 0} pending review
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Providers</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalProviders || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats?.verifiedProviders || 0} verified
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Enquiries</CardTitle>
                  <Mail className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalEnquiries || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats?.newEnquiries || 0} new today
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Premium Providers</CardTitle>
                  <UserCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.premiumProviders || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    Active subscriptions
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Applications Tab */}
          <TabsContent value="applications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Provider Applications</CardTitle>
                <CardDescription>
                  Review and manage provider applications to join the platform
                </CardDescription>
              </CardHeader>
              <CardContent>
                {applicationsLoading ? (
                  <div className="text-center py-8">Loading applications...</div>
                ) : applications && applications.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Business Name</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Services</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Submitted</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {applications.map((application) => (
                        <TableRow key={application.id}>
                          <TableCell className="font-medium">
                            {application.businessName}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{application.contactName}</div>
                              <div className="text-muted-foreground">{application.email}</div>
                            </div>
                          </TableCell>
                          <TableCell>{application.location}, {application.province}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {application.services.slice(0, 2).map((service) => (
                                <Badge key={service} variant="outline" className="text-xs">
                                  {service.toUpperCase()}
                                </Badge>
                              ))}
                              {application.services.length > 2 && (
                                <Badge variant="outline" className="text-xs">
                                  +{application.services.length - 2}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{getStatusBadge(application.status)}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(application.createdAt)}
                          </TableCell>
                          <TableCell>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setSelectedApplication(application)}
                              data-testid={`view-application-${application.id}`}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No applications found
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Providers Tab */}
          <TabsContent value="providers" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Active Providers</CardTitle>
                <CardDescription>
                  Manage existing service providers on the platform
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  Provider management coming soon
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Application Detail Modal */}
      {selectedApplication && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{selectedApplication.businessName}</CardTitle>
                  <CardDescription>
                    Application submitted {formatDate(selectedApplication.createdAt)}
                  </CardDescription>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setSelectedApplication(null)}
                  data-testid="close-application-modal"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Business Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Contact Person</Label>
                  <p className="text-sm">{selectedApplication.contactName}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Email</Label>
                  <p className="text-sm">{selectedApplication.email}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Phone</Label>
                  <p className="text-sm">{selectedApplication.phone}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Years of Experience</Label>
                  <p className="text-sm">{selectedApplication.yearsExperience} years</p>
                </div>
              </div>

              {/* Services */}
              <div>
                <Label className="text-sm font-medium">Services Offered</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedApplication.services.map((service) => (
                    <Badge key={service} variant="outline">
                      {service.toUpperCase()}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Credentials */}
              {(selectedApplication.businessLicense || selectedApplication.insurance) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedApplication.businessLicense && (
                    <div>
                      <Label className="text-sm font-medium">Business License</Label>
                      <p className="text-sm">{selectedApplication.businessLicense}</p>
                    </div>
                  )}
                  {selectedApplication.insurance && (
                    <div>
                      <Label className="text-sm font-medium">Insurance</Label>
                      <p className="text-sm">{selectedApplication.insurance}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Previous Work */}
              {selectedApplication.previousWork && (
                <div>
                  <Label className="text-sm font-medium">Previous Work & References</Label>
                  <p className="text-sm mt-1">{selectedApplication.previousWork}</p>
                </div>
              )}

              {/* Website */}
              {selectedApplication.website && (
                <div>
                  <Label className="text-sm font-medium">Website</Label>
                  <p className="text-sm">
                    <a 
                      href={selectedApplication.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {selectedApplication.website}
                    </a>
                  </p>
                </div>
              )}

              {/* Admin Notes */}
              <div>
                <Label htmlFor="adminNotes" className="text-sm font-medium">Admin Notes</Label>
                <Textarea
                  id="adminNotes"
                  placeholder="Add notes about this application..."
                  className="mt-1"
                  defaultValue={selectedApplication.adminNotes || ""}
                  data-testid="admin-notes-textarea"
                />
              </div>

              {/* Status */}
              <div className="flex items-center gap-2">
                <Label className="text-sm font-medium">Current Status:</Label>
                {getStatusBadge(selectedApplication.status)}
              </div>

              {/* Actions */}
              {selectedApplication.status === "pending" && (
                <div className="flex gap-2 pt-4 border-t">
                  <Button
                    onClick={() => {
                      const notes = (document.getElementById("adminNotes") as HTMLTextAreaElement)?.value;
                      updateApplicationMutation.mutate({
                        id: selectedApplication.id,
                        status: "approved",
                        notes
                      });
                    }}
                    disabled={updateApplicationMutation.isPending}
                    data-testid="approve-application-button"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Approve
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      const notes = (document.getElementById("adminNotes") as HTMLTextAreaElement)?.value;
                      updateApplicationMutation.mutate({
                        id: selectedApplication.id,
                        status: "rejected",
                        notes
                      });
                    }}
                    disabled={updateApplicationMutation.isPending}
                    data-testid="reject-application-button"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Reject
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
      
      <Footer />
    </div>
  );
}