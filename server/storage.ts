import { ServiceProvider, ServiceCategory, InsertServiceProvider, InsertServiceCategory } from "@shared/schema";
import { randomUUID } from "crypto";

export interface ProviderFilters {
  serviceType?: string;
  location?: string;
  rating?: number;
  verification?: string;
  search?: string;
}

export interface IStorage {
  getProviders(filters?: ProviderFilters): Promise<ServiceProvider[]>;
  getProviderById(id: string): Promise<ServiceProvider | undefined>;
  createProvider(provider: InsertServiceProvider): Promise<ServiceProvider>;
  getServiceCategories(): Promise<ServiceCategory[]>;
  createServiceCategory(category: InsertServiceCategory): Promise<ServiceCategory>;
}

export class MemStorage implements IStorage {
  private providers: Map<string, ServiceProvider>;
  private categories: Map<string, ServiceCategory>;

  constructor() {
    this.providers = new Map();
    this.categories = new Map();
    this.initializeMockData();
  }

  private initializeMockData() {
    // Initialize with mock provider data
    const mockProviders: ServiceProvider[] = [
      {
        id: "1",
        name: "TechSecure Solutions",
        description: "Specialist in CCTV installations, alarm systems, and security monitoring for residential and commercial properties.",
        location: "Johannesburg",
        province: "Gauteng",
        services: ["CCTV Installation", "Alarm Systems", "Access Control", "24/7 Monitoring"],
        profileImage: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
        rating: "4.9",
        reviewCount: 127,
        isVerified: true,
        isPremium: false,
        startingPrice: 2500,
        phone: "+27 11 123 4567",
        email: "info@techsecure.co.za",
        website: "https://techsecure.co.za",
        coverageAreas: ["Johannesburg", "Pretoria", "Sandton", "Midrand", "Randburg"],
        specialties: ["IP Camera Systems", "Wireless Alarms", "Biometric Access", "Remote Monitoring"],
        yearsExperience: 8,
        businessHours: {
          monday: "8:00 AM - 6:00 PM",
          tuesday: "8:00 AM - 6:00 PM",
          wednesday: "8:00 AM - 6:00 PM",
          thursday: "8:00 AM - 6:00 PM",
          friday: "8:00 AM - 6:00 PM",
          saturday: "9:00 AM - 2:00 PM",
          sunday: "Closed"
        },
        createdAt: new Date("2023-01-15")
      },
      {
        id: "2",
        name: "NetWork Pro",
        description: "Enterprise networking solutions, Wi-Fi optimization, and IT infrastructure for businesses of all sizes.",
        location: "Cape Town",
        province: "Western Cape",
        services: ["Network Infrastructure", "Wi-Fi Solutions", "IT Support", "Server Setup"],
        profileImage: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
        rating: "4.8",
        reviewCount: 89,
        isVerified: true,
        isPremium: true,
        startingPrice: 3800,
        phone: "+27 21 987 6543",
        email: "contact@networkpro.co.za",
        website: "https://networkpro.co.za",
        coverageAreas: ["Cape Town", "Stellenbosch", "Paarl", "Somerset West", "Bellville"],
        specialties: ["Enterprise Networking", "Fiber Optic Installation", "Wireless Networks", "Network Security"],
        yearsExperience: 12,
        businessHours: {
          monday: "7:30 AM - 5:30 PM",
          tuesday: "7:30 AM - 5:30 PM",
          wednesday: "7:30 AM - 5:30 PM",
          thursday: "7:30 AM - 5:30 PM",
          friday: "7:30 AM - 5:30 PM",
          saturday: "8:00 AM - 1:00 PM",
          sunday: "Closed"
        },
        createdAt: new Date("2022-08-20")
      },
      // Add more mock providers as needed
    ];

    mockProviders.forEach(provider => {
      this.providers.set(provider.id, provider);
    });

    // Initialize service categories
    const mockCategories: ServiceCategory[] = [
      {
        id: "1",
        name: "CCTV Installations & Repairs",
        description: "Professional security camera installation, maintenance, and monitoring systems",
        icon: "video",
        slug: "cctv-installations-repairs",
        providerCount: 120
      },
      {
        id: "2",
        name: "Alarm Systems",
        description: "Advanced alarm installations, monitoring, and emergency response systems",
        icon: "shield",
        slug: "alarm-systems",
        providerCount: 95
      },
      // Add more categories as needed
    ];

    mockCategories.forEach(category => {
      this.categories.set(category.id, category);
    });
  }

  async getProviders(filters?: ProviderFilters): Promise<ServiceProvider[]> {
    let providers = Array.from(this.providers.values());

    if (filters) {
      if (filters.serviceType) {
        providers = providers.filter(provider =>
          provider.services.some(service =>
            service.toLowerCase().includes(filters.serviceType!.toLowerCase())
          )
        );
      }

      if (filters.location) {
        providers = providers.filter(provider =>
          provider.location.toLowerCase().includes(filters.location!.toLowerCase()) ||
          provider.province.toLowerCase().includes(filters.location!.toLowerCase())
        );
      }

      if (filters.rating) {
        providers = providers.filter(provider =>
          parseFloat(provider.rating) >= filters.rating!
        );
      }

      if (filters.verification === "verified") {
        providers = providers.filter(provider => provider.isVerified);
      }

      if (filters.verification === "premium") {
        providers = providers.filter(provider => provider.isPremium);
      }

      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        providers = providers.filter(provider =>
          provider.name.toLowerCase().includes(searchTerm) ||
          provider.description.toLowerCase().includes(searchTerm) ||
          provider.location.toLowerCase().includes(searchTerm) ||
          provider.services.some(service => service.toLowerCase().includes(searchTerm))
        );
      }
    }

    return providers;
  }

  async getProviderById(id: string): Promise<ServiceProvider | undefined> {
    return this.providers.get(id);
  }

  async createProvider(providerData: InsertServiceProvider): Promise<ServiceProvider> {
    const id = randomUUID();
    const provider: ServiceProvider = {
      id,
      name: providerData.name,
      description: providerData.description,
      location: providerData.location,
      province: providerData.province,
      services: providerData.services as string[],
      profileImage: providerData.profileImage || null,
      rating: "0.0",
      reviewCount: 0,
      isVerified: providerData.isVerified || false,
      isPremium: providerData.isPremium || false,
      startingPrice: providerData.startingPrice,
      phone: providerData.phone,
      email: providerData.email,
      website: providerData.website || null,
      coverageAreas: providerData.coverageAreas as string[],
      specialties: providerData.specialties as string[],
      yearsExperience: providerData.yearsExperience,
      businessHours: providerData.businessHours,
      createdAt: new Date(),
    };
    this.providers.set(id, provider);
    return provider;
  }

  async getServiceCategories(): Promise<ServiceCategory[]> {
    return Array.from(this.categories.values());
  }

  async createServiceCategory(categoryData: InsertServiceCategory): Promise<ServiceCategory> {
    const id = randomUUID();
    const category: ServiceCategory = {
      id,
      name: categoryData.name,
      description: categoryData.description,
      icon: categoryData.icon,
      slug: categoryData.slug,
      providerCount: categoryData.providerCount || 0,
    };
    this.categories.set(id, category);
    return category;
  }
}

export const storage = new MemStorage();
