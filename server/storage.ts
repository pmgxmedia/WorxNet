import { 
  ServiceProvider, 
  ServiceCategory, 
  InsertServiceProvider, 
  InsertServiceCategory,
  AdminUser,
  InsertAdminUser,
  CustomerEnquiry,
  InsertCustomerEnquiry,
  ProviderApplication,
  InsertProviderApplication,
  FlashAd,
  InsertFlashAd,
  serviceProviders,
  serviceCategories,
  adminUsers,
  customerEnquiries,
  providerApplications,
  flashAds
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, like, and, or } from "drizzle-orm";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";

// Helper function to calculate distance between two coordinates using Haversine formula
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in kilometers
}

export interface ProviderFilters {
  serviceType?: string;
  location?: string;
  rating?: number;
  verification?: string;
  search?: string;
  userLat?: number;
  userLng?: number;
  adminView?: boolean; // If true, show all providers; if false/undefined, only approved
}

export interface IStorage {
  // Provider operations
  getProviders(filters?: ProviderFilters): Promise<ServiceProvider[]>;
  getProviderById(id: string): Promise<ServiceProvider | undefined>;
  getProviderByEmail(email: string): Promise<ServiceProvider | undefined>;
  createProvider(provider: InsertServiceProvider): Promise<ServiceProvider>;
  updateProvider(id: string, updates: Partial<InsertServiceProvider>): Promise<ServiceProvider>;
  deleteProvider(id: string): Promise<boolean>;
  
  // Service category operations
  getServiceCategories(): Promise<ServiceCategory[]>;
  createServiceCategory(category: InsertServiceCategory): Promise<ServiceCategory>;
  
  // Admin operations
  createAdminUser(admin: InsertAdminUser): Promise<AdminUser>;
  getAdminByEmail(email: string): Promise<AdminUser | undefined>;
  updateAdminLastLogin(id: string): Promise<void>;
  updateAdminResetToken(id: string, resetToken: string, resetTokenExpiry: Date): Promise<void>;
  getAdminByResetToken(resetToken: string): Promise<AdminUser | undefined>;
  updateAdminPassword(id: string, hashedPassword: string): Promise<void>;
  clearAdminResetToken(id: string): Promise<void>;
  
  // Customer enquiry operations
  getEnquiries(filters?: { status?: string; urgency?: string }): Promise<CustomerEnquiry[]>;
  getEnquiryById(id: string): Promise<CustomerEnquiry | undefined>;
  createEnquiry(enquiry: InsertCustomerEnquiry): Promise<CustomerEnquiry>;
  updateEnquiry(id: string, updates: Partial<CustomerEnquiry>): Promise<CustomerEnquiry>;
  deleteEnquiry(id: string): Promise<boolean>;
  assignEnquiryToProvider(enquiryId: string, providerId: string, adminNotes?: string): Promise<CustomerEnquiry>;
  
  // Provider enquiry operations
  getProviderEnquiries(providerId: string): Promise<CustomerEnquiry[]>;
  updateProviderEnquiryResponse(enquiryId: string, providerId: string, response: string, notes?: string, status?: string): Promise<CustomerEnquiry>;
  updateProviderProfileImage(providerId: string, profileImagePath: string): Promise<ServiceProvider>;
  
  // Provider application operations
  getProviderApplications(status?: string): Promise<ProviderApplication[]>;
  getProviderApplicationById(id: string): Promise<ProviderApplication | undefined>;
  createProviderApplication(application: InsertProviderApplication): Promise<ProviderApplication>;
  reviewProviderApplication(id: string, status: string, adminId: string, adminNotes?: string): Promise<ProviderApplication>;
  approveProviderApplication(id: string, adminId: string): Promise<ServiceProvider>;
  
  // Flash ads operations
  getActiveFlashAds(): Promise<FlashAd[]>;
  getAllFlashAds(): Promise<FlashAd[]>;
  getFlashAdById(id: string): Promise<FlashAd | undefined>;
  createFlashAd(flashAd: InsertFlashAd): Promise<FlashAd>;
  updateFlashAd(id: string, updates: Partial<InsertFlashAd>): Promise<FlashAd>;
  deleteFlashAd(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Provider operations
  async getProviders(filters?: ProviderFilters): Promise<ServiceProvider[]> {
    let query = db.select().from(serviceProviders);
    
    const conditions = [];
    
    // For public views, only show approved providers (default behavior)
    if (!filters?.adminView) {
      conditions.push(eq(serviceProviders.isApproved, true));
    }
    
    if (filters) {
      
      if (filters.serviceType && filters.serviceType !== "all") {
        // Use JSON operations to search in services array
        conditions.push(like(serviceProviders.services, `%${filters.serviceType}%`));
      }

      if (filters.location && filters.location !== "all") {
        conditions.push(
          or(
            like(serviceProviders.location, `%${filters.location}%`),
            like(serviceProviders.province, `%${filters.location}%`)
          )
        );
      }

      if (filters.rating && typeof filters.rating === 'number') {
        const minRating = filters.rating;
        conditions.push(like(serviceProviders.rating, `${minRating}%`));
      }

      if (filters.verification === "verified") {
        conditions.push(eq(serviceProviders.isVerified, true));
      }

      if (filters.verification === "premium") {
        conditions.push(eq(serviceProviders.isPremium, true));
      }

      if (filters.search) {
        const searchTerm = `%${filters.search.toLowerCase()}%`;
        conditions.push(
          or(
            like(serviceProviders.name, searchTerm),
            like(serviceProviders.description, searchTerm),
            like(serviceProviders.location, searchTerm)
          )
        );
      }

      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as any;
      }
    }

    const results = await query.orderBy(desc(serviceProviders.createdAt));
    
    // If user location is provided, sort by distance (but keep all providers)
    if (filters?.userLat && filters?.userLng) {
      return results
        .map(provider => {
          // Calculate distance only for providers with coordinates
          if (provider.latitude && provider.longitude) {
            return {
              ...provider,
              distance: calculateDistance(
                filters.userLat!,
                filters.userLng!,
                parseFloat(provider.latitude!),
                parseFloat(provider.longitude!)
              )
            };
          } else {
            // Include providers without coordinates at the end
            return {
              ...provider,
              distance: Infinity // Put providers without coordinates at the end
            };
          }
        })
        .sort((a, b) => a.distance - b.distance); // Sort by distance (nearest first, then providers without coordinates)
    }
    
    return results;
  }

  async getProviderById(id: string): Promise<ServiceProvider | undefined> {
    const [provider] = await db.select().from(serviceProviders).where(eq(serviceProviders.id, id));
    return provider;
  }

  async getProviderByEmail(email: string): Promise<ServiceProvider | undefined> {
    const [provider] = await db.select().from(serviceProviders).where(eq(serviceProviders.email, email));
    return provider;
  }

  async getProviderByPhone(phone: string): Promise<ServiceProvider | undefined> {
    const [provider] = await db.select().from(serviceProviders).where(eq(serviceProviders.phone, phone));
    return provider;
  }

  async checkEmailUniqueness(email: string): Promise<boolean> {
    // Check in both existing providers and pending applications
    const existingProvider = await this.getProviderByEmail(email);
    if (existingProvider) return false;

    const [existingApplication] = await db
      .select()
      .from(providerApplications)
      .where(eq(providerApplications.email, email));
    
    return !existingApplication;
  }

  async checkPhoneUniqueness(phone: string): Promise<boolean> {
    // Check in both existing providers and pending applications
    const existingProvider = await this.getProviderByPhone(phone);
    if (existingProvider) return false;

    const [existingApplication] = await db
      .select()
      .from(providerApplications)
      .where(eq(providerApplications.phone, phone));
    
    return !existingApplication;
  }

  async createProvider(providerData: InsertServiceProvider): Promise<ServiceProvider> {
    // Ensure isApproved is set to true for all new providers
    const providerWithApproval = {
      ...providerData,
      isApproved: providerData.isApproved !== undefined ? providerData.isApproved : true
    };
    
    const [provider] = await db
      .insert(serviceProviders)
      .values(providerWithApproval as any)
      .returning();
    return provider;
  }

  async updateProvider(id: string, updates: Partial<ServiceProvider>): Promise<ServiceProvider> {
    const [provider] = await db
      .update(serviceProviders)
      .set(updates)
      .where(eq(serviceProviders.id, id))
      .returning();
    return provider;
  }

  async deleteProvider(id: string): Promise<boolean> {
    const result = await db.delete(serviceProviders).where(eq(serviceProviders.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Service category operations
  async getServiceCategories(): Promise<ServiceCategory[]> {
    return await db.select().from(serviceCategories).orderBy(asc(serviceCategories.name));
  }

  async createServiceCategory(categoryData: InsertServiceCategory): Promise<ServiceCategory> {
    const [category] = await db
      .insert(serviceCategories)
      .values(categoryData)
      .returning();
    return category;
  }

  // Admin operations
  async createAdminUser(adminData: InsertAdminUser): Promise<AdminUser> {
    const hashedPassword = await bcrypt.hash(adminData.password, 10);
    const [admin] = await db
      .insert(adminUsers)
      .values({
        ...adminData,
        password: hashedPassword,
      })
      .returning();
    return admin;
  }

  async getAdminByEmail(email: string): Promise<AdminUser | undefined> {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    return admin;
  }

  async updateAdminLastLogin(id: string): Promise<void> {
    await db
      .update(adminUsers)
      .set({ lastLogin: new Date() })
      .where(eq(adminUsers.id, id));
  }

  async updateAdminResetToken(id: string, resetToken: string, resetTokenExpiry: Date): Promise<void> {
    await db
      .update(adminUsers)
      .set({ 
        resetToken, 
        resetTokenExpiry,
        updatedAt: new Date()
      })
      .where(eq(adminUsers.id, id));
  }

  async getAdminByResetToken(resetToken: string): Promise<AdminUser | undefined> {
    const results = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.resetToken, resetToken))
      .limit(1);
    
    return results[0];
  }

  async updateAdminPassword(id: string, hashedPassword: string): Promise<void> {
    await db
      .update(adminUsers)
      .set({ 
        password: hashedPassword,
        updatedAt: new Date()
      })
      .where(eq(adminUsers.id, id));
  }

  async clearAdminResetToken(id: string): Promise<void> {
    await db
      .update(adminUsers)
      .set({ 
        resetToken: null,
        resetTokenExpiry: null,
        updatedAt: new Date()
      })
      .where(eq(adminUsers.id, id));
  }

  // Customer enquiry operations
  async getEnquiries(filters?: { status?: string; urgency?: string }): Promise<CustomerEnquiry[]> {
    let query = db.select().from(customerEnquiries);
    
    if (filters) {
      const conditions = [];
      
      if (filters.status) {
        conditions.push(eq(customerEnquiries.status, filters.status));
      }
      
      if (filters.urgency) {
        conditions.push(eq(customerEnquiries.urgency, filters.urgency));
      }
      
      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as any;
      }
    }

    return await query.orderBy(desc(customerEnquiries.createdAt));
  }

  async getEnquiryById(id: string): Promise<CustomerEnquiry | undefined> {
    const [enquiry] = await db.select().from(customerEnquiries).where(eq(customerEnquiries.id, id));
    return enquiry;
  }

  async createEnquiry(enquiryData: InsertCustomerEnquiry): Promise<CustomerEnquiry> {
    const [enquiry] = await db
      .insert(customerEnquiries)
      .values(enquiryData)
      .returning();
    return enquiry;
  }

  async updateEnquiry(id: string, updates: Partial<CustomerEnquiry>): Promise<CustomerEnquiry> {
    const [enquiry] = await db
      .update(customerEnquiries)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(customerEnquiries.id, id))
      .returning();
    return enquiry;
  }

  async deleteEnquiry(id: string): Promise<boolean> {
    const result = await db.delete(customerEnquiries).where(eq(customerEnquiries.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async assignEnquiryToProvider(enquiryId: string, providerId: string, adminNotes?: string): Promise<CustomerEnquiry> {
    const [enquiry] = await db
      .update(customerEnquiries)
      .set({
        assignedProviderId: providerId,
        status: "assigned",
        adminNotes,
        updatedAt: new Date(),
      })
      .where(eq(customerEnquiries.id, enquiryId))
      .returning();
    return enquiry;
  }

  // Provider enquiry operations
  async getProviderEnquiries(providerId: string): Promise<CustomerEnquiry[]> {
    return await db
      .select()
      .from(customerEnquiries)
      .where(eq(customerEnquiries.assignedProviderId, providerId))
      .orderBy(desc(customerEnquiries.createdAt));
  }

  async updateProviderEnquiryResponse(
    enquiryId: string, 
    providerId: string, 
    response: string, 
    notes?: string, 
    status?: string
  ): Promise<CustomerEnquiry> {
    const [enquiry] = await db
      .update(customerEnquiries)
      .set({
        providerResponse: response,
        providerNotes: notes,
        status: status || "in_progress",
        respondedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(customerEnquiries.id, enquiryId),
          eq(customerEnquiries.assignedProviderId, providerId)
        )
      )
      .returning();
    return enquiry;
  }

  async updateProviderProfileImage(providerId: string, profileImagePath: string): Promise<ServiceProvider> {
    const [provider] = await db
      .update(serviceProviders)
      .set({
        profileImage: profileImagePath,
      })
      .where(eq(serviceProviders.id, providerId))
      .returning();
    return provider;
  }

  // Provider application operations
  async getProviderApplications(status?: string): Promise<ProviderApplication[]> {
    let query = db.select().from(providerApplications);
    
    if (status) {
      query = query.where(eq(providerApplications.status, status)) as any;
    }

    return await query.orderBy(desc(providerApplications.createdAt));
  }

  async getProviderApplicationById(id: string): Promise<ProviderApplication | undefined> {
    const [application] = await db.select().from(providerApplications).where(eq(providerApplications.id, id));
    return application;
  }

  async createProviderApplication(applicationData: InsertProviderApplication): Promise<ProviderApplication> {
    const [application] = await db
      .insert(providerApplications)
      .values(applicationData as any)
      .returning();
    return application;
  }

  async reviewProviderApplication(id: string, status: string, adminId: string, adminNotes?: string): Promise<ProviderApplication> {
    const [application] = await db
      .update(providerApplications)
      .set({
        status,
        adminNotes,
        reviewedBy: adminId,
        reviewedAt: new Date(),
      })
      .where(eq(providerApplications.id, id))
      .returning();
    return application;
  }

  async approveProviderApplication(id: string, adminId: string): Promise<ServiceProvider> {
    // Get the application
    const application = await this.getProviderApplicationById(id);
    if (!application) {
      throw new Error("Application not found");
    }

    // Create the service provider
    const provider = await this.createProvider({
      name: application.businessName,
      description: `Professional ${application.services.join(", ")} services with ${application.yearsExperience} years of experience.`,
      location: application.location,
      province: application.province,
      physicalAddress: application.physicalAddress,
      services: application.services,
      profileImage: application.profileImage,
      isVerified: true,
      isPremium: false,
      isApproved: true, // Explicitly set approved when creating from application
      startingPrice: 1500, // Default starting price
      phone: application.phone,
      email: application.email,
      website: application.website || null,
      coverageAreas: [application.location],
      specialties: application.services,
      yearsExperience: application.yearsExperience,
      businessHours: {
        monday: "8:00 AM - 5:00 PM",
        tuesday: "8:00 AM - 5:00 PM",
        wednesday: "8:00 AM - 5:00 PM",
        thursday: "8:00 AM - 5:00 PM",
        friday: "8:00 AM - 5:00 PM",
        saturday: "9:00 AM - 1:00 PM",
        sunday: "Closed"
      },
    });

    // Update application status
    await this.reviewProviderApplication(id, "approved", adminId, "Application approved and provider created");

    return provider;
  }

  // Flash ads operations
  async getActiveFlashAds(): Promise<FlashAd[]> {
    return await db.select()
      .from(flashAds)
      .where(eq(flashAds.isActive, true))
      .orderBy(asc(flashAds.priority), desc(flashAds.createdAt));
  }

  async getAllFlashAds(): Promise<FlashAd[]> {
    return await db.select()
      .from(flashAds)
      .orderBy(asc(flashAds.priority), desc(flashAds.createdAt));
  }

  async getFlashAdById(id: string): Promise<FlashAd | undefined> {
    const [flashAd] = await db.select().from(flashAds).where(eq(flashAds.id, id));
    return flashAd;
  }

  async createFlashAd(flashAdData: InsertFlashAd): Promise<FlashAd> {
    const [flashAd] = await db
      .insert(flashAds)
      .values(flashAdData as any)
      .returning();
    return flashAd;
  }

  async updateFlashAd(id: string, updates: Partial<InsertFlashAd>): Promise<FlashAd> {
    const [flashAd] = await db
      .update(flashAds)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(flashAds.id, id))
      .returning();
    return flashAd;
  }

  async deleteFlashAd(id: string): Promise<boolean> {
    const result = await db.delete(flashAds).where(eq(flashAds.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }
}

export const storage = new DatabaseStorage();
