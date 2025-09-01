import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { registerAdminRoutes } from "./adminRoutes";
import { z } from "zod";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all service providers with optional filtering
  app.get("/api/providers", async (req, res) => {
    try {
      const { serviceType, location, rating, verification, search, userLat, userLng } = req.query;
      
      const providers = await storage.getProviders({
        serviceType: serviceType as string,
        location: location as string,
        rating: rating ? parseInt(rating as string) : undefined,
        verification: verification as string,
        search: search as string,
        userLat: userLat ? parseFloat(userLat as string) : undefined,
        userLng: userLng ? parseFloat(userLng as string) : undefined,
      });
      
      res.json(providers);
    } catch (error) {
      console.error("Error fetching providers:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get specific provider by ID
  app.get("/api/providers/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const provider = await storage.getProviderById(id);
      
      if (!provider) {
        return res.status(404).json({ message: "Provider not found" });
      }
      
      res.json(provider);
    } catch (error) {
      console.error("Error fetching provider:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get service categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getServiceCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Create new service provider (for future use)
  app.post("/api/providers", async (req, res) => {
    try {
      const providerData = req.body;
      const newProvider = await storage.createProvider(providerData);
      res.status(201).json(newProvider);
    } catch (error) {
      console.error("Error creating provider:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Public platform statistics (for frontend display)
  app.get("/api/stats", async (req, res) => {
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
      console.error("Error fetching public stats:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Get service category statistics with real provider counts
  app.get("/api/service-stats", async (req, res) => {
    try {
      const allProviders = await storage.getProviders(); // Only approved providers for public stats
      
      const serviceStats = {
        cctv: 0,
        alarms: 0,
        access: 0,
        network: 0,
        wifi: 0,
        ndi: 0
      };

      // Count providers for each service type
      allProviders.forEach(provider => {
        if (provider.services && Array.isArray(provider.services)) {
          provider.services.forEach(service => {
            const serviceId = service.toLowerCase();
            if (serviceId.includes('cctv') || serviceId.includes('camera')) {
              serviceStats.cctv++;
            }
            if (serviceId.includes('alarm') || serviceId.includes('security')) {
              serviceStats.alarms++;
            }
            if (serviceId.includes('access') || serviceId.includes('control')) {
              serviceStats.access++;
            }
            if (serviceId.includes('network') || serviceId.includes('infrastructure')) {
              serviceStats.network++;
            }
            if (serviceId.includes('wifi') || serviceId.includes('wireless') || serviceId.includes('internet')) {
              serviceStats.wifi++;
            }
            if (serviceId.includes('ndi') || serviceId.includes('broadcast')) {
              serviceStats.ndi++;
            }
          });
        }
      });
      
      res.json(serviceStats);
    } catch (error) {
      console.error("Service stats error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Object storage endpoints for file uploads
  app.post("/api/objects/upload", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Serve uploaded objects
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Update provider image
  app.put("/api/providers/:id/image", async (req, res) => {
    try {
      const { id } = req.params;
      const { imageURL } = req.body;
      
      let objectPath = null;
      
      if (imageURL && imageURL.trim() !== "") {
        const objectStorageService = new ObjectStorageService();
        objectPath = objectStorageService.normalizeObjectEntityPath(imageURL);
      }
      
      // Update provider with image path (or null to clear)
      await storage.updateProvider(id, { profileImage: objectPath });
      
      res.json({ objectPath });
    } catch (error) {
      console.error("Error updating provider image:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Customer enquiry endpoints
  app.post("/api/enquiries", async (req, res) => {
    try {
      const enquiryData = req.body;
      const newEnquiry = await storage.createEnquiry(enquiryData);
      res.status(201).json(newEnquiry);
    } catch (error) {
      console.error("Error creating enquiry:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Flash ads endpoints (public read access)
  app.get("/api/flash-ads", async (req, res) => {
    try {
      const flashAds = await storage.getActiveFlashAds();
      res.json(flashAds);
    } catch (error) {
      console.error("Error fetching flash ads:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Register admin routes
  registerAdminRoutes(app);

  // Register provider routes
  const { registerProviderRoutes } = await import("./providerRoutes");
  registerProviderRoutes(app);

  // Public upload endpoint for provider applications (no auth required)
  app.post("/api/public/objects/upload", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
