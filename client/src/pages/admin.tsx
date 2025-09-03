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
import { ObjectUploader } from "@/components/ObjectUploader";
import FlashAdsManager from "@/components/flash-ads-manager";
import type { UploadResult } from "@uppy/core";
import { insertProviderApplicationSchema, insertServiceProviderSchema } from "@shared/schema";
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
  Building,
  Plus,
  Edit,
  Trash2,
  UserX,
  UserCheck2,
  CheckCircle,
  XCircle,
  RefreshCw
} from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required")
});

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address")
});

const resetPasswordSchema = z.object({
  newPassword: z.string().min(6, "Password must be at least 6 characters long"),
  confirmPassword: z.string().min(6, "Please confirm your password")
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
});

type LoginFormData = z.infer<typeof loginSchema>;
type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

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

interface ServiceProvider {
  id: string;
  name: string;
  description: string;
  location: string;
  province: string;
  services: string[];
  profileImage?: string;
  rating: string;
  reviewCount: number;
  isVerified: boolean;
  isPremium: boolean;
  isApproved: boolean;
  startingPrice: number;
  phone: string;
  email: string;
  website?: string;
  coverageAreas: string[];
  specialties: string[];
  yearsExperience: number;
  businessHours: {
    monday: string;
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
    saturday: string;
    sunday: string;
  };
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
  const [selectedProvider, setSelectedProvider] = useState<ServiceProvider | null>(null);
  const [showAddProvider, setShowAddProvider] = useState(false);
  const [uploadedImageURL, setUploadedImageURL] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'login' | 'forgot-password' | 'reset-password'>('login');
  const [resetToken, setResetToken] = useState('');

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  const forgotPasswordForm = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: ""
    }
  });

  const resetPasswordForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: ""
    }
  });

  // Check authentication status
  const { data: authData, isLoading: authLoading } = useQuery({
    queryKey: ["/api/admin/me"],
    enabled: !isAuthenticated,
    retry: false,
  });

  useEffect(() => {
    if (authData && !authLoading) {
      setIsAuthenticated(true);
      setAdminUser(authData as AdminUser);
    }
  }, [authData, authLoading]);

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

  // Get providers
  const { data: providers, isLoading: providersLoading } = useQuery<ServiceProvider[]>({
    queryKey: ["/api/admin/providers"],
    enabled: isAuthenticated,
  });

  useEffect(() => {
    document.title = "Admin Dashboard - WorxNet";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", "WorxNet admin dashboard for managing service provider applications and platform statistics.");
    }
  }, []);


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
      setAdminUser(data.admin);
      // Store the JWT token for authenticated requests
      localStorage.setItem("adminToken", data.token);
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
      // Clear the JWT token
      localStorage.removeItem("adminToken");
      queryClient.clear();
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: async (data: ForgotPasswordFormData) => {
      const response = await fetch("/api/admin/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Password reset failed" }));
        throw new Error(errorData.message || "Password reset failed");
      }

      return await response.json();
    },
    onSuccess: (data) => {
      if (data.resetToken) {
        setResetToken(data.resetToken);
        setCurrentView('reset-password');
      }
      toast({
        title: "Reset Link Generated",
        description: data.message,
      });
    },
    onError: (error) => {
      toast({
        title: "Reset Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (data: ResetPasswordFormData) => {
      const response = await fetch("/api/admin/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resetToken,
          newPassword: data.newPassword,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Password reset failed" }));
        throw new Error(errorData.message || "Password reset failed");
      }

      return await response.json();
    },
    onSuccess: (data) => {
      setCurrentView('login');
      setResetToken('');
      resetPasswordForm.reset();
      toast({
        title: "Password Reset Successful",
        description: data.message,
      });
    },
    onError: (error) => {
      toast({
        title: "Reset Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateApplicationMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: string; notes?: string }) => {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      
      const token = localStorage.getItem("adminToken");
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      // Use the correct endpoint for updating application status
      const response = await fetch(`/api/admin/applications/${id}/review`, {
        method: "PUT",
        headers,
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

  const approveApplicationMutation = useMutation({
    mutationFn: async (id: string) => {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      
      const token = localStorage.getItem("adminToken");
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch(`/api/admin/applications/${id}/approve`, {
        method: "POST",
        headers,
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Approval failed" }));
        throw new Error(errorData.message || "Failed to approve application");
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/applications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/providers"] });
      setSelectedApplication(null);
      toast({
        title: "Application Approved",
        description: "The application has been approved and a new provider has been created.",
      });
    },
    onError: (error) => {
      toast({
        title: "Approval Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createProviderMutation = useMutation({
    mutationFn: async (data: any) => {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      
      const token = localStorage.getItem("adminToken");
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch("/api/admin/providers", {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Creation failed" }));
        throw new Error(errorData.message || "Failed to create provider");
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/providers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setShowAddProvider(false);
      toast({
        title: "Provider Created",
        description: "The provider has been created successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteProviderMutation = useMutation({
    mutationFn: async (id: string) => {
      const headers: Record<string, string> = {};
      
      const token = localStorage.getItem("adminToken");
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch(`/api/admin/providers/${id}`, {
        method: "DELETE",
        headers,
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Deletion failed" }));
        throw new Error(errorData.message || "Failed to delete provider");
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/providers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Provider Deleted",
        description: "The provider has been deleted successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Deletion Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateProviderMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      
      const token = localStorage.getItem("adminToken");
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch(`/api/admin/providers/${id}`, {
        method: "PUT",
        headers,
        credentials: "include",
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Update failed" }));
        throw new Error(errorData.message || "Failed to update provider");
      }

      return await response.json();
    },
    onSuccess: () => {
      // Force refetch of all related queries
      queryClient.invalidateQueries({ queryKey: ["/api/admin/providers"], refetchType: "active" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"], refetchType: "active" });
      queryClient.refetchQueries({ queryKey: ["/api/admin/providers"] });
      toast({
        title: "Provider Updated",
        description: "The provider has been updated successfully.",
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

  const onForgotPassword = (data: ForgotPasswordFormData) => {
    forgotPasswordMutation.mutate(data);
  };

  const onResetPassword = (data: ResetPasswordFormData) => {
    resetPasswordMutation.mutate(data);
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
              <CardTitle>
                {currentView === 'login' && 'Admin Login'}
                {currentView === 'forgot-password' && 'Reset Password'}
                {currentView === 'reset-password' && 'Set New Password'}
              </CardTitle>
              <CardDescription>
                {currentView === 'login' && 'Access the WorxNet administration panel'}
                {currentView === 'forgot-password' && 'Enter your email to receive a password reset link'}
                {currentView === 'reset-password' && 'Enter your new password'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {currentView === 'login' && (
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

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setCurrentView('forgot-password')}
                      className="text-sm text-primary hover:underline"
                      data-testid="forgot-password-link"
                    >
                      Forgot your password?
                    </button>
                  </div>
                </form>
              )}

              {currentView === 'forgot-password' && (
                <form onSubmit={forgotPasswordForm.handleSubmit(onForgotPassword)} className="space-y-4">
                  <div>
                    <Label htmlFor="forgot-email">Email</Label>
                    <Input
                      id="forgot-email"
                      type="email"
                      {...forgotPasswordForm.register("email")}
                      placeholder="admin@worxnet.co.za"
                      data-testid="forgot-password-email-input"
                    />
                    {forgotPasswordForm.formState.errors.email && (
                      <p className="text-sm text-red-600 mt-1">{forgotPasswordForm.formState.errors.email.message}</p>
                    )}
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={forgotPasswordMutation.isPending}
                    data-testid="forgot-password-submit-button"
                  >
                    {forgotPasswordMutation.isPending ? "Sending..." : "Send Reset Link"}
                  </Button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setCurrentView('login')}
                      className="text-sm text-primary hover:underline"
                      data-testid="back-to-login-link"
                    >
                      Back to Login
                    </button>
                  </div>
                </form>
              )}

              {currentView === 'reset-password' && (
                <form onSubmit={resetPasswordForm.handleSubmit(onResetPassword)} className="space-y-4">
                  <div>
                    <Label htmlFor="new-password">New Password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      {...resetPasswordForm.register("newPassword")}
                      placeholder="Enter new password"
                      data-testid="new-password-input"
                    />
                    {resetPasswordForm.formState.errors.newPassword && (
                      <p className="text-sm text-red-600 mt-1">{resetPasswordForm.formState.errors.newPassword.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      {...resetPasswordForm.register("confirmPassword")}
                      placeholder="Confirm new password"
                      data-testid="confirm-password-input"
                    />
                    {resetPasswordForm.formState.errors.confirmPassword && (
                      <p className="text-sm text-red-600 mt-1">{resetPasswordForm.formState.errors.confirmPassword.message}</p>
                    )}
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={resetPasswordMutation.isPending}
                    data-testid="reset-password-submit-button"
                  >
                    {resetPasswordMutation.isPending ? "Resetting..." : "Reset Password"}
                  </Button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setCurrentView('login')}
                      className="text-sm text-primary hover:underline"
                      data-testid="back-to-login-from-reset-link"
                    >
                      Back to Login
                    </button>
                  </div>
                </form>
              )}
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
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="overview-tab">Overview</TabsTrigger>
            <TabsTrigger value="applications" data-testid="applications-tab">Applications</TabsTrigger>
            <TabsTrigger value="providers" data-testid="providers-tab">Providers</TabsTrigger>
            <TabsTrigger value="flash-ads" data-testid="flash-ads-tab">Flash Ads</TabsTrigger>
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
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Active Providers</CardTitle>
                    <CardDescription>
                      Manage existing service providers on the platform
                    </CardDescription>
                  </div>
                  <Button 
                    onClick={() => setShowAddProvider(true)}
                    data-testid="add-provider-button"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Provider
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {providersLoading ? (
                  <div className="text-center py-8">Loading providers...</div>
                ) : providers && providers.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Business Name</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Services</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {providers.map((provider) => (
                        <TableRow key={provider.id}>
                          <TableCell className="font-medium">
                            {provider.name}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{provider.name}</div>
                              <div className="text-muted-foreground">{provider.email}</div>
                            </div>
                          </TableCell>
                          <TableCell>{provider.location}, {provider.province}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {provider.services.slice(0, 2).map((service) => (
                                <Badge key={service} variant="outline" className="text-xs">
                                  {service.toUpperCase()}
                                </Badge>
                              ))}
                              {provider.services.length > 2 && (
                                <Badge variant="outline" className="text-xs">
                                  +{provider.services.length - 2}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {provider.isApproved && (
                                <Badge variant="default" className="bg-blue-600">
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Approved
                                </Badge>
                              )}
                              {provider.isVerified && (
                                <Badge variant="default" className="bg-green-600">
                                  <UserCheck2 className="w-3 h-3 mr-1" />
                                  Verified
                                </Badge>
                              )}
                              {provider.isPremium && (
                                <Badge variant="secondary">Premium</Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="text-sm">{parseFloat(provider.rating).toFixed(1)}</span>
                              <span className="text-xs text-muted-foreground ml-1">★</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setSelectedProvider(provider)}
                                data-testid={`view-provider-${provider.id}`}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                disabled={updateProviderMutation.isPending}
                                onClick={() => {
                                  updateProviderMutation.mutate({
                                    id: provider.id,
                                    updates: { isApproved: !provider.isApproved }
                                  });
                                }}
                                data-testid={`toggle-approval-${provider.id}`}
                                title={provider.isApproved ? "Remove Public Approval" : "Approve for Public Listing"}
                              >
                                {provider.isApproved ? (
                                  <XCircle className="w-4 h-4" />
                                ) : (
                                  <CheckCircle className="w-4 h-4" />
                                )}
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                disabled={updateProviderMutation.isPending}
                                onClick={() => {
                                  updateProviderMutation.mutate({
                                    id: provider.id,
                                    updates: { isVerified: !provider.isVerified }
                                  });
                                }}
                                data-testid={`toggle-verification-${provider.id}`}
                              >
                                {provider.isVerified ? (
                                  <UserX className="w-4 h-4" />
                                ) : (
                                  <UserCheck2 className="w-4 h-4" />
                                )}
                              </Button>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                onClick={() => {
                                  if (window.confirm("Are you sure you want to delete this provider?")) {
                                    deleteProviderMutation.mutate(provider.id);
                                  }
                                }}
                                data-testid={`delete-provider-${provider.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No providers found
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Flash Ads Tab */}
          <TabsContent value="flash-ads" className="space-y-6">
            <FlashAdsManager />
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
              <div className="flex gap-2 pt-4 border-t">
                {selectedApplication.status === "pending" && (
                  <>
                    <Button
                      onClick={() => {
                        approveApplicationMutation.mutate(selectedApplication.id);
                      }}
                      disabled={approveApplicationMutation.isPending}
                      data-testid="approve-application-button"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      {approveApplicationMutation.isPending ? "Approving..." : "Approve"}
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
                      {updateApplicationMutation.isPending ? "Rejecting..." : "Reject"}
                    </Button>
                  </>
                )}
                
                {selectedApplication.status === "approved" && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      const notes = (document.getElementById("adminNotes") as HTMLTextAreaElement)?.value;
                      updateApplicationMutation.mutate({
                        id: selectedApplication.id,
                        status: "pending",
                        notes: notes || "Reset to pending for review"
                      });
                    }}
                    disabled={updateApplicationMutation.isPending}
                    data-testid="reset-to-pending-button"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reset to Pending
                  </Button>
                )}
                
                {selectedApplication.status === "rejected" && (
                  <>
                    <Button
                      onClick={() => {
                        approveApplicationMutation.mutate(selectedApplication.id);
                      }}
                      disabled={approveApplicationMutation.isPending}
                      data-testid="approve-rejected-application-button"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      {approveApplicationMutation.isPending ? "Approving..." : "Approve"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const notes = (document.getElementById("adminNotes") as HTMLTextAreaElement)?.value;
                        updateApplicationMutation.mutate({
                          id: selectedApplication.id,
                          status: "pending",
                          notes: notes || "Reset to pending for review"
                        });
                      }}
                      disabled={updateApplicationMutation.isPending}
                      data-testid="reset-rejected-to-pending-button"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Reset to Pending
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Add Provider Modal */}
      {showAddProvider && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Add New Provider</CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowAddProvider(false)}
                  data-testid="close-add-provider-modal"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                const data = {
                  name: formData.get('businessName'),
                  description: formData.get('description'),
                  location: formData.get('location'),
                  province: formData.get('province'),
                  services: formData.get('services')?.toString().split(',').map(s => s.trim()) || [],
                  profileImage: uploadedImageURL,
                  isVerified: formData.get('isVerified') === 'on',
                  isPremium: formData.get('isPremium') === 'on',
                  startingPrice: parseInt(formData.get('startingPrice') as string) || 1500,
                  phone: formData.get('phone'),
                  email: formData.get('email'),
                  website: formData.get('website') || null,
                  coverageAreas: formData.get('coverageAreas')?.toString().split(',').map(s => s.trim()) || [formData.get('location')],
                  specialties: formData.get('services')?.toString().split(',').map(s => s.trim()) || [],
                  yearsExperience: parseInt(formData.get('yearsExperience') as string) || 0,
                  businessHours: {
                    monday: "8:00 AM - 5:00 PM",
                    tuesday: "8:00 AM - 5:00 PM", 
                    wednesday: "8:00 AM - 5:00 PM",
                    thursday: "8:00 AM - 5:00 PM",
                    friday: "8:00 AM - 5:00 PM",
                    saturday: "9:00 AM - 1:00 PM",
                    sunday: "Closed"
                  }
                };
                // Reset image state
                setUploadedImageURL(null);
                createProviderMutation.mutate(data);
              }} className="space-y-4">
                {/* Profile Image Upload */}
                <div className="mb-4">
                  <Label>Profile Image</Label>
                  <div className="mt-2">
                    <ObjectUploader
                      maxNumberOfFiles={1}
                      maxFileSize={5242880}
                      onGetUploadParameters={async () => {
                        const headers: Record<string, string> = {
                          "Content-Type": "application/json",
                        };
                        
                        const token = localStorage.getItem("adminToken");
                        if (token) {
                          headers["Authorization"] = `Bearer ${token}`;
                        }

                        const response = await fetch('/api/admin/objects/upload', {
                          method: 'POST',
                          headers,
                          credentials: 'include',
                        });
                        const { uploadURL } = await response.json();
                        return {
                          method: 'PUT' as const,
                          url: uploadURL,
                        };
                      }}
                      onComplete={async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
                        if (result.successful && result.successful.length > 0) {
                          const uploadedFile = result.successful[0];
                          const uploadURL = uploadedFile.uploadURL as string;
                          
                          try {
                            // Process the uploaded image to set proper ACL and get object path
                            const headers: Record<string, string> = {
                              "Content-Type": "application/json",
                            };
                            
                            const token = localStorage.getItem("adminToken");
                            if (token) {
                              headers["Authorization"] = `Bearer ${token}`;
                            }

                            const processResponse = await fetch('/api/admin/process-image', {
                              method: 'POST',
                              headers,
                              credentials: 'include',
                              body: JSON.stringify({ uploadURL }),
                            });
                            
                            if (processResponse.ok) {
                              const { objectPath } = await processResponse.json();
                              setUploadedImageURL(objectPath);
                              toast({
                                title: "Image Uploaded",
                                description: "Profile image uploaded successfully.",
                              });
                            } else {
                              throw new Error('Failed to process image');
                            }
                          } catch (error) {
                            console.error('Error processing image:', error);
                            toast({
                              title: "Upload Error",
                              description: "Failed to process uploaded image.",
                              variant: "destructive",
                            });
                          }
                        }
                      }}
                      buttonClassName="w-full"
                    >
                      📁 Upload Profile Image
                    </ObjectUploader>
                    {uploadedImageURL && (
                      <p className="text-sm text-green-600 mt-2">✅ Image uploaded successfully!</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="businessName">Business Name *</Label>
                    <Input name="businessName" required data-testid="provider-business-name-input" />
                  </div>
                  <div>
                    <Label htmlFor="contactName">Contact Name *</Label>
                    <Input name="contactName" required data-testid="provider-contact-name-input" />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input name="email" type="email" required data-testid="provider-email-input" />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone *</Label>
                    <Input name="phone" required data-testid="provider-phone-input" />
                  </div>
                  <div>
                    <Label htmlFor="location">Location *</Label>
                    <Input name="location" required data-testid="provider-location-input" />
                  </div>
                  <div>
                    <Label htmlFor="province">Province *</Label>
                    <Input name="province" required data-testid="provider-province-input" />
                  </div>
                  <div>
                    <Label htmlFor="website">Website</Label>
                    <Input name="website" type="url" data-testid="provider-website-input" />
                  </div>
                  <div>
                    <Label htmlFor="yearsExperience">Years Experience *</Label>
                    <Input name="yearsExperience" type="number" min="0" required data-testid="provider-experience-input" />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description *</Label>
                  <Textarea name="description" required data-testid="provider-description-textarea" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="services">Services (comma-separated) *</Label>
                    <Input name="services" placeholder="cctv,alarms,access" required data-testid="provider-services-input" />
                  </div>
                  <div>
                    <Label htmlFor="coverageAreas">Coverage Areas (comma-separated)</Label>
                    <Input name="coverageAreas" placeholder="Johannesburg,Pretoria" data-testid="provider-coverage-input" />
                  </div>
                  <div>
                    <Label htmlFor="rating">Initial Rating</Label>
                    <Input name="rating" type="number" min="0" max="5" step="0.1" defaultValue="0" data-testid="provider-rating-input" />
                  </div>
                  <div>
                    <Label htmlFor="completedJobs">Completed Jobs</Label>
                    <Input name="completedJobs" type="number" min="0" defaultValue="0" data-testid="provider-jobs-input" />
                  </div>
                  <div>
                    <Label htmlFor="responseTime">Response Time</Label>
                    <Input name="responseTime" placeholder="2-4 hours" data-testid="provider-response-input" />
                  </div>
                  <div>
                    <Label htmlFor="teamSize">Team Size</Label>
                    <Input name="teamSize" type="number" min="1" defaultValue="1" data-testid="provider-team-input" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="insurance">Insurance Policy</Label>
                    <Input name="insurance" data-testid="provider-insurance-input" />
                  </div>
                  <div>
                    <Label htmlFor="businessLicense">Business License</Label>
                    <Input name="businessLicense" data-testid="provider-license-input" />
                  </div>
                  <div>
                    <Label htmlFor="startingPrice">Starting Price (R) *</Label>
                    <Input name="startingPrice" type="number" min="0" defaultValue="1500" required data-testid="provider-starting-price-input" />
                  </div>
                  <div>
                    <Label htmlFor="establishedYear">Established Year</Label>
                    <Input name="establishedYear" type="number" min="1900" max={new Date().getFullYear()} data-testid="provider-established-input" />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" name="isVerified" data-testid="provider-verified-checkbox" />
                    <span>Verified</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" name="isPremium" data-testid="provider-premium-checkbox" />
                    <span>Premium</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" name="emergencyService" data-testid="provider-emergency-checkbox" />
                    <span>Emergency Service</span>
                  </label>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button 
                    type="submit" 
                    disabled={createProviderMutation.isPending}
                    data-testid="create-provider-button"
                  >
                    {createProviderMutation.isPending ? "Creating..." : "Create Provider"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => setShowAddProvider(false)}
                    data-testid="cancel-create-provider-button"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Provider Detail Modal */}
      {selectedProvider && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{selectedProvider.name}</CardTitle>
                  <CardDescription>
                    Provider Details
                  </CardDescription>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setSelectedProvider(null)}
                  data-testid="close-provider-modal"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Business Name</Label>
                  <p className="text-sm">{selectedProvider.name}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Email</Label>
                  <p className="text-sm">{selectedProvider.email}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Phone</Label>
                  <p className="text-sm">{selectedProvider.phone}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Location</Label>
                  <p className="text-sm">{selectedProvider.location}, {selectedProvider.province}</p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Description</Label>
                <p className="text-sm mt-1">{selectedProvider.description}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-sm font-medium">Rating</Label>
                  <p className="text-sm">{parseFloat(selectedProvider.rating).toFixed(1)} ★</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Review Count</Label>
                  <p className="text-sm">{selectedProvider.reviewCount}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Years Experience</Label>
                  <p className="text-sm">{selectedProvider.yearsExperience}</p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Services</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedProvider.services.map((service) => (
                    <Badge key={service} variant="outline">
                      {service.toUpperCase()}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={() => {
                    updateProviderMutation.mutate({
                      id: selectedProvider.id,
                      updates: { isApproved: !selectedProvider.isApproved }
                    });
                    setSelectedProvider({
                      ...selectedProvider,
                      isApproved: !selectedProvider.isApproved
                    });
                  }}
                  variant={selectedProvider.isApproved ? "destructive" : "default"}
                  data-testid="toggle-provider-approval"
                >
                  {selectedProvider.isApproved ? (
                    <>
                      <XCircle className="w-4 h-4 mr-2" />
                      Remove Approval
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Approve for Public
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => {
                    updateProviderMutation.mutate({
                      id: selectedProvider.id,
                      updates: { isVerified: !selectedProvider.isVerified }
                    });
                    setSelectedProvider({
                      ...selectedProvider,
                      isVerified: !selectedProvider.isVerified
                    });
                  }}
                  variant={selectedProvider.isVerified ? "destructive" : "default"}
                  data-testid="toggle-provider-verification"
                >
                  {selectedProvider.isVerified ? (
                    <>
                      <UserX className="w-4 h-4 mr-2" />
                      Remove Verification
                    </>
                  ) : (
                    <>
                      <UserCheck2 className="w-4 h-4 mr-2" />
                      Verify Provider
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => {
                    if (window.confirm("Are you sure you want to delete this provider?")) {
                      deleteProviderMutation.mutate(selectedProvider.id);
                      setSelectedProvider(null);
                    }
                  }}
                  variant="destructive"
                  data-testid="delete-provider-from-modal"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Provider
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      
      <Footer />
    </div>
  );
}