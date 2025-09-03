import type { Express } from "express";
import { storage } from "./storage";
import { AdminAuthService, requireAdminAuth, requireSuperAdmin, AuthenticatedRequest } from "./adminAuth";
import { z } from "zod";
import { 
  insertAdminUserSchema, 
  insertCustomerEnquirySchema, 
  insertProviderApplicationSchema,
  insertServiceProviderSchema,
  insertFlashAdSchema
} from "@shared/schema";
import { ObjectStorageService } from "./objectStorage";

export function registerAdminRoutes(app: Express) {
  // Admin Authentication Routes
  app.post("/api/admin/login", async (req, res) => {
    try {
      console.log("[DEPLOYED] Admin login attempt - body:", JSON.stringify(req.body));
      const { email, password } = req.body;
      
      if (!email || !password) {
        console.log("[DEPLOYED] Missing credentials - email:", !!email, "password:", !!password);
        return res.status(400).json({ message: "Email and password are required" });
      }

      console.log("[DEPLOYED] Attempting login for email:", email);
      const result = await AdminAuthService.loginAdmin(email, password);
      if (!result) {
        console.log("[DEPLOYED] Login failed - invalid credentials for:", email);
        return res.status(401).json({ message: "Invalid credentials" });
      }

      console.log("[DEPLOYED] Login successful for:", email);
      res.json(result);
    } catch (error) {
      console.error("[DEPLOYED] Admin login error:", error);
      console.error("[DEPLOYED] Error stack:", error instanceof Error ? error.stack : "Unknown error");
      res.status(500).json({ message: "Login failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.get("/api/admin/me", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      console.log("[DEPLOYED] Admin me request - user:", req.admin ? "authenticated" : "not authenticated");
      res.json(req.admin);
    } catch (error) {
      console.error("[DEPLOYED] Get admin user error:", error);
      console.error("[DEPLOYED] Error stack:", error instanceof Error ? error.stack : "Unknown error");
      res.status(500).json({ message: "Failed to get user info", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  app.post("/api/admin/logout", async (req, res) => {
    try {
      res.json({ message: "Logged out successfully" });
    } catch (error) {
      console.error("Admin logout error:", error);
      res.status(500).json({ message: "Logout failed" });
    }
  });

  // Emergency admin creation route for production deployment - GET version
  app.get("/api/admin/create-emergency", async (req, res) => {
    try {
      console.log("[DEPLOYED] Emergency admin creation attempt");
      
      // Check if admin already exists
      const existingAdmin = await storage.getAdminByEmail("admin@worxnet.co.za");
      if (existingAdmin) {
        console.log("[DEPLOYED] Admin already exists");
        return res.json({ message: "Admin user already exists", exists: true });
      }

      console.log("[DEPLOYED] Creating admin user...");
      const adminUser = await storage.createAdminUser({
        email: "admin@worxnet.co.za",
        password: "admin@1234",
        name: "System Administrator",
        role: "super_admin",
        isActive: true
      });

      console.log("[DEPLOYED] Admin user created successfully:", adminUser.email);
      res.json({ 
        message: "Admin user created successfully", 
        email: adminUser.email,
        created: true 
      });
    } catch (error) {
      console.error("[DEPLOYED] Emergency admin creation error:", error);
      console.error("[DEPLOYED] Error stack:", error instanceof Error ? error.stack : "Unknown error");
      res.status(500).json({ 
        message: "Failed to create admin user", 
        error: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // Simple initialization route for production
  app.get("/api/admin/init", async (req, res) => {
    try {
      console.log("[DEPLOYED] Admin initialization check");
      
      // Check if admin already exists
      const existingAdmin = await storage.getAdminByEmail("admin@worxnet.co.za");
      if (existingAdmin) {
        console.log("[DEPLOYED] Admin already exists");
        return res.json({ 
          status: "ok", 
          message: "Admin user already exists", 
          adminExists: true,
          email: existingAdmin.email
        });
      }

      console.log("[DEPLOYED] Creating admin user...");
      const adminUser = await storage.createAdminUser({
        email: "admin@worxnet.co.za",
        password: "admin@1234",
        name: "System Administrator",
        role: "super_admin",
        isActive: true
      });

      console.log("[DEPLOYED] Admin user created successfully:", adminUser.email);
      res.json({ 
        status: "created",
        message: "Admin user created successfully", 
        email: adminUser.email,
        adminExists: true
      });
    } catch (error) {
      console.error("[DEPLOYED] Admin initialization error:", error);
      res.status(500).json({ 
        status: "error",
        message: "Failed to initialize admin user", 
        error: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // Password Reset Routes
  app.post("/api/admin/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      const result = await AdminAuthService.requestPasswordReset(email);
      
      // Always return success for security (don't reveal if email exists)
      res.json({ 
        message: "If an account with that email exists, a password reset link has been generated.",
        resetToken: result.resetToken // In production, this would be sent via email
      });
    } catch (error) {
      console.error("Password reset request error:", error);
      res.status(500).json({ message: "Failed to process password reset request" });
    }
  });

  app.post("/api/admin/reset-password", async (req, res) => {
    try {
      const { resetToken, newPassword } = req.body;
      
      if (!resetToken || !newPassword) {
        return res.status(400).json({ message: "Reset token and new password are required" });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters long" });
      }

      const result = await AdminAuthService.resetPassword(resetToken, newPassword);
      
      if (!result.success) {
        return res.status(400).json({ message: result.message });
      }

      res.json({ message: result.message });
    } catch (error) {
      console.error("Password reset error:", error);
      res.status(500).json({ message: "Failed to reset password" });
    }
  });

  app.post("/api/admin/validate-reset-token", async (req, res) => {
    try {
      const { resetToken } = req.body;
      
      if (!resetToken) {
        return res.status(400).json({ message: "Reset token is required" });
      }

      const result = await AdminAuthService.validateResetToken(resetToken);
      
      if (!result.valid) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }

      res.json({ valid: true, email: result.email });
    } catch (error) {
      console.error("Token validation error:", error);
      res.status(500).json({ message: "Failed to validate reset token" });
    }
  });

  app.post("/api/admin/create", requireAdminAuth, requireSuperAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const adminData = insertAdminUserSchema.parse(req.body);
      const newAdmin = await storage.createAdminUser(adminData);
      
      // Remove password from response
      const { password: _, ...adminWithoutPassword } = newAdmin;
      res.status(201).json(adminWithoutPassword);
    } catch (error) {
      console.error("Create admin error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create admin user" });
    }
  });

  // Provider Management Routes
  app.get("/api/admin/providers", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { serviceType, location, rating, verification, search } = req.query;
      
      const providers = await storage.getProviders({
        serviceType: serviceType as string,
        location: location as string,
        rating: rating ? parseInt(rating as string) : undefined,
        verification: verification as string,
        search: search as string,
        adminView: true, // Show all providers in admin view
      });
      
      res.json(providers);
    } catch (error) {
      console.error("Get providers error:", error);
      res.status(500).json({ message: "Failed to fetch providers" });
    }
  });

  app.get("/api/admin/providers/:id", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const provider = await storage.getProviderById(id);
      
      if (!provider) {
        return res.status(404).json({ message: "Provider not found" });
      }
      
      res.json(provider);
    } catch (error) {
      console.error("Get provider error:", error);
      res.status(500).json({ message: "Failed to fetch provider" });
    }
  });

  app.post("/api/admin/providers", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const providerData = insertServiceProviderSchema.parse(req.body);
      const newProvider = await storage.createProvider(providerData);
      res.status(201).json(newProvider);
    } catch (error) {
      console.error("Create provider error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create provider" });
    }
  });

  app.put("/api/admin/providers/:id", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updatedProvider = await storage.updateProvider(id, updates);
      res.json(updatedProvider);
    } catch (error) {
      console.error("Update provider error:", error);
      res.status(500).json({ message: "Failed to update provider" });
    }
  });

  app.delete("/api/admin/providers/:id", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteProvider(id);
      
      if (!success) {
        return res.status(404).json({ message: "Provider not found" });
      }
      
      res.json({ message: "Provider deleted successfully" });
    } catch (error) {
      console.error("Delete provider error:", error);
      res.status(500).json({ message: "Failed to delete provider" });
    }
  });

  app.put("/api/admin/providers/:id/verify", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const { isVerified, isPremium } = req.body;
      
      const updatedProvider = await storage.updateProvider(id, { 
        isVerified: isVerified ?? true,
        isPremium: isPremium ?? false
      });
      
      res.json(updatedProvider);
    } catch (error) {
      console.error("Verify provider error:", error);
      res.status(500).json({ message: "Failed to update provider verification" });
    }
  });

  app.put("/api/admin/providers/:id/approve", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const { isApproved } = req.body;
      
      const updatedProvider = await storage.updateProvider(id, { 
        isApproved: isApproved ?? true
      });
      
      res.json(updatedProvider);
    } catch (error) {
      console.error("Approve provider error:", error);
      res.status(500).json({ message: "Failed to update provider approval status" });
    }
  });

  // Customer Enquiry Management Routes
  app.get("/api/admin/enquiries", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { status, urgency } = req.query;
      
      const enquiries = await storage.getEnquiries({
        status: status as string,
        urgency: urgency as string,
      });
      
      res.json(enquiries);
    } catch (error) {
      console.error("Get enquiries error:", error);
      res.status(500).json({ message: "Failed to fetch enquiries" });
    }
  });

  app.get("/api/admin/enquiries/:id", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const enquiry = await storage.getEnquiryById(id);
      
      if (!enquiry) {
        return res.status(404).json({ message: "Enquiry not found" });
      }
      
      res.json(enquiry);
    } catch (error) {
      console.error("Get enquiry error:", error);
      res.status(500).json({ message: "Failed to fetch enquiry" });
    }
  });

  app.put("/api/admin/enquiries/:id", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updatedEnquiry = await storage.updateEnquiry(id, updates);
      res.json(updatedEnquiry);
    } catch (error) {
      console.error("Update enquiry error:", error);
      res.status(500).json({ message: "Failed to update enquiry" });
    }
  });

  app.post("/api/admin/enquiries/:id/assign", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const { providerId, adminNotes } = req.body;
      
      if (!providerId) {
        return res.status(400).json({ message: "Provider ID is required" });
      }
      
      const updatedEnquiry = await storage.assignEnquiryToProvider(id, providerId, adminNotes);
      res.json(updatedEnquiry);
    } catch (error) {
      console.error("Assign enquiry error:", error);
      res.status(500).json({ message: "Failed to assign enquiry" });
    }
  });

  app.delete("/api/admin/enquiries/:id", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteEnquiry(id);
      
      if (!success) {
        return res.status(404).json({ message: "Enquiry not found" });
      }
      
      res.json({ message: "Enquiry deleted successfully" });
    } catch (error) {
      console.error("Delete enquiry error:", error);
      res.status(500).json({ message: "Failed to delete enquiry" });
    }
  });

  // Provider Application Management Routes
  app.get("/api/admin/applications", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { status } = req.query;
      const applications = await storage.getProviderApplications(status as string);
      res.json(applications);
    } catch (error) {
      console.error("Get applications error:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.get("/api/admin/applications/:id", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const application = await storage.getProviderApplicationById(id);
      
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }
      
      res.json(application);
    } catch (error) {
      console.error("Get application error:", error);
      res.status(500).json({ message: "Failed to fetch application" });
    }
  });

  app.put("/api/admin/applications/:id/review", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const { status, adminNotes } = req.body;
      
      if (!status || !["approved", "rejected", "pending"].includes(status)) {
        return res.status(400).json({ message: "Valid status is required (approved, rejected, pending)" });
      }
      
      const updatedApplication = await storage.reviewProviderApplication(
        id, 
        status, 
        req.admin!.id, 
        adminNotes
      );
      
      res.json(updatedApplication);
    } catch (error) {
      console.error("Review application error:", error);
      res.status(500).json({ message: "Failed to review application" });
    }
  });

  app.post("/api/admin/applications/:id/approve", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      
      const newProvider = await storage.approveProviderApplication(id, req.admin!.id);
      res.status(201).json(newProvider);
    } catch (error) {
      console.error("Approve application error:", error);
      res.status(500).json({ message: "Failed to approve application" });
    }
  });

  // Public enquiry submission (for customers)
  app.post("/api/enquiries", async (req, res) => {
    try {
      const enquiryData = insertCustomerEnquirySchema.parse(req.body);
      const newEnquiry = await storage.createEnquiry(enquiryData);
      res.status(201).json(newEnquiry);
    } catch (error) {
      console.error("Create enquiry error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to submit enquiry" });
    }
  });

  // Public provider application submission
  app.post("/api/provider-applications", async (req, res) => {
    try {
      const applicationData = insertProviderApplicationSchema.parse(req.body);
      
      // Validate email uniqueness
      const isEmailUnique = await storage.checkEmailUniqueness(applicationData.email);
      if (!isEmailUnique) {
        return res.status(400).json({ 
          message: "Email address is already registered", 
          field: "email" 
        });
      }

      // Validate phone uniqueness
      const isPhoneUnique = await storage.checkPhoneUniqueness(applicationData.phone);
      if (!isPhoneUnique) {
        return res.status(400).json({ 
          message: "Phone number is already registered", 
          field: "phone" 
        });
      }

      const newApplication = await storage.createProviderApplication(applicationData);
      res.status(201).json(newApplication);
    } catch (error) {
      console.error("Create application error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to submit application" });
    }
  });

  // Admin Dashboard Statistics
  app.get("/api/admin/stats", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const [providers, enquiries, applications] = await Promise.all([
        storage.getProviders(),
        storage.getEnquiries(),
        storage.getProviderApplications()
      ]);

      const stats = {
        totalProviders: providers.length,
        verifiedProviders: providers.filter(p => p.isVerified).length,
        premiumProviders: providers.filter(p => p.isPremium).length,
        totalEnquiries: enquiries.length,
        newEnquiries: enquiries.filter(e => e.status === 'new').length,
        assignedEnquiries: enquiries.filter(e => e.status === 'assigned').length,
        totalApplications: applications.length,
        pendingApplications: applications.filter(a => a.status === 'pending').length,
        approvedApplications: applications.filter(a => a.status === 'approved').length,
        rejectedApplications: applications.filter(a => a.status === 'rejected').length,
      };

      res.json(stats);
    } catch (error) {
      console.error("Get stats error:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Flash Ads Management Routes
  app.get("/api/admin/flash-ads", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const flashAds = await storage.getAllFlashAds();
      res.json(flashAds);
    } catch (error) {
      console.error("Get flash ads error:", error);
      res.status(500).json({ message: "Failed to fetch flash ads" });
    }
  });

  app.get("/api/admin/flash-ads/:id", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const flashAd = await storage.getFlashAdById(id);
      
      if (!flashAd) {
        return res.status(404).json({ message: "Flash ad not found" });
      }
      
      res.json(flashAd);
    } catch (error) {
      console.error("Get flash ad error:", error);
      res.status(500).json({ message: "Failed to fetch flash ad" });
    }
  });

  app.post("/api/admin/flash-ads", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const flashAdData = insertFlashAdSchema.parse({
        ...req.body,
        createdBy: req.admin?.id
      });
      const newFlashAd = await storage.createFlashAd(flashAdData);
      res.status(201).json(newFlashAd);
    } catch (error) {
      console.error("Create flash ad error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create flash ad" });
    }
  });

  app.put("/api/admin/flash-ads/:id", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const updates = insertFlashAdSchema.partial().parse(req.body);
      const updatedFlashAd = await storage.updateFlashAd(id, updates);
      res.json(updatedFlashAd);
    } catch (error) {
      console.error("Update flash ad error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update flash ad" });
    }
  });

  app.delete("/api/admin/flash-ads/:id", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteFlashAd(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Flash ad not found" });
      }
      
      res.json({ message: "Flash ad deleted successfully" });
    } catch (error) {
      console.error("Delete flash ad error:", error);
      res.status(500).json({ message: "Failed to delete flash ad" });
    }
  });

  // Admin Image Upload Routes
  app.post("/api/admin/objects/upload", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Admin image upload URL error:", error);
      res.status(500).json({ message: "Failed to get upload URL" });
    }
  });

  // Flash Ad Image Upload Routes
  app.post("/api/admin/flash-ads/upload", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Flash ad image upload URL error:", error);
      res.status(500).json({ message: "Failed to get upload URL" });
    }
  });

  // Process uploaded profile image
  app.post("/api/admin/process-image", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { uploadURL } = req.body;

      if (!uploadURL) {
        return res.status(400).json({ message: "Upload URL is required" });
      }

      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        uploadURL,
        {
          owner: req.admin?.id!,
          visibility: "public", // Profile images should be public
        },
      );

      res.json({ objectPath });
    } catch (error) {
      console.error("Image processing error:", error);
      res.status(500).json({ message: "Failed to process image" });
    }
  });

  app.put("/api/admin/flash-ads/:id/image", requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const { imageURL } = req.body;

      if (!imageURL) {
        return res.status(400).json({ message: "Image URL is required" });
      }

      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        imageURL,
        {
          owner: req.admin?.id!,
          visibility: "public", // Flash ad images are public
        },
      );

      // Update the flash ad with the image path
      const updatedFlashAd = await storage.updateFlashAd(id, { imageUrl: objectPath });
      res.json(updatedFlashAd);
    } catch (error) {
      console.error("Flash ad image update error:", error);
      res.status(500).json({ message: "Failed to update flash ad image" });
    }
  });
}