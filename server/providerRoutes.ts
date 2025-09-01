import type { Express } from "express";
import { storage } from "./storage";
import { ProviderAuthService, requireProviderAuth, type AuthenticatedProviderRequest } from "./providerAuth";
import { providerEnquiryResponseSchema } from "@shared/schema";
import { ObjectStorageService } from "./objectStorage";

export function registerProviderRoutes(app: Express) {
  // Provider login
  app.post("/api/provider/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const result = await ProviderAuthService.loginProvider(email, password);
      
      if (!result) {
        return res.status(401).json({ message: "Invalid credentials or provider not approved" });
      }

      res.json(result);
    } catch (error) {
      console.error("Provider login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Provider profile
  app.get("/api/provider/me", requireProviderAuth, async (req: AuthenticatedProviderRequest, res) => {
    try {
      res.json(req.provider);
    } catch (error) {
      console.error("Error fetching provider profile:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get provider's assigned enquiries
  app.get("/api/provider/enquiries", requireProviderAuth, async (req: AuthenticatedProviderRequest, res) => {
    try {
      const providerId = req.provider!.id;
      const enquiries = await storage.getProviderEnquiries(providerId);
      res.json(enquiries);
    } catch (error) {
      console.error("Error fetching provider enquiries:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update enquiry response
  app.put("/api/provider/enquiries/:enquiryId/response", requireProviderAuth, async (req: AuthenticatedProviderRequest, res) => {
    try {
      const { enquiryId } = req.params;
      const providerId = req.provider!.id;
      
      // Validate request body
      const validation = providerEnquiryResponseSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          message: "Invalid request data",
          errors: validation.error.errors 
        });
      }

      const { providerResponse, providerNotes, status } = validation.data;

      const updatedEnquiry = await storage.updateProviderEnquiryResponse(
        enquiryId,
        providerId,
        providerResponse,
        providerNotes,
        status
      );

      res.json(updatedEnquiry);
    } catch (error) {
      console.error("Error updating enquiry response:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get specific enquiry details
  app.get("/api/provider/enquiries/:enquiryId", requireProviderAuth, async (req: AuthenticatedProviderRequest, res) => {
    try {
      const { enquiryId } = req.params;
      const providerId = req.provider!.id;
      
      const enquiry = await storage.getEnquiryById(enquiryId);
      
      if (!enquiry) {
        return res.status(404).json({ message: "Enquiry not found" });
      }

      // Check if this enquiry is assigned to the current provider
      if (enquiry.assignedProviderId !== providerId) {
        return res.status(403).json({ message: "Access denied. This enquiry is not assigned to you." });
      }

      res.json(enquiry);
    } catch (error) {
      console.error("Error fetching enquiry details:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get upload URL for provider profile image
  app.post("/api/objects/upload", requireProviderAuth, async (req: AuthenticatedProviderRequest, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update provider profile image
  app.put("/api/provider/profile-image", requireProviderAuth, async (req: AuthenticatedProviderRequest, res) => {
    try {
      const { profileImageURL } = req.body;
      const providerId = req.provider!.id;

      if (!profileImageURL) {
        return res.status(400).json({ message: "profileImageURL is required" });
      }

      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(
        profileImageURL,
        {
          owner: providerId,
          visibility: "public", // Profile images should be public
        }
      );

      // Update provider's profile image in database
      const updatedProvider = await storage.updateProviderProfileImage(providerId, objectPath);

      res.json({
        message: "Profile image updated successfully",
        objectPath: objectPath,
        provider: updatedProvider
      });
    } catch (error) {
      console.error("Error updating profile image:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update provider profile
  app.put("/api/provider/profile", requireProviderAuth, async (req: AuthenticatedProviderRequest, res) => {
    try {
      const providerId = req.provider!.id;
      const updates = req.body;

      // Remove fields that shouldn't be updated by provider
      delete updates.id;
      delete updates.isVerified;
      delete updates.isPremium;
      delete updates.isApproved;
      delete updates.rating;
      delete updates.reviewCount;
      delete updates.createdAt;

      const updatedProvider = await storage.updateProvider(providerId, updates);
      
      res.json({
        message: "Profile updated successfully",
        provider: updatedProvider
      });
    } catch (error) {
      console.error("Error updating provider profile:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
}