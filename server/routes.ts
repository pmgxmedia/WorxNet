import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { registerAdminRoutes } from "./adminRoutes";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all service providers with optional filtering
  app.get("/api/providers", async (req, res) => {
    try {
      const { serviceType, location, rating, verification, search } = req.query;
      
      const providers = await storage.getProviders({
        serviceType: serviceType as string,
        location: location as string,
        rating: rating ? parseInt(rating as string) : undefined,
        verification: verification as string,
        search: search as string,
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

  // Register admin routes
  registerAdminRoutes(app);

  const httpServer = createServer(app);
  return httpServer;
}
