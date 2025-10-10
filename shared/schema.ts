import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, jsonb, boolean, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const serviceProviders = pgTable("service_providers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  province: text("province").notNull(),
  physicalAddress: text("physical_address"),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  services: jsonb("services").notNull().$type<string[]>(),
  profileImage: text("profile_image"),
  rating: decimal("rating", { precision: 2, scale: 1 }).notNull().default("0.0"),
  reviewCount: integer("review_count").notNull().default(0),
  isVerified: boolean("is_verified").notNull().default(false),
  isPremium: boolean("is_premium").notNull().default(false),
  isApproved: boolean("is_approved").notNull().default(false),
  startingPrice: integer("starting_price").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  website: text("website"),
  coverageAreas: jsonb("coverage_areas").notNull().$type<string[]>(),
  specialties: jsonb("specialties").notNull().$type<string[]>(),
  yearsExperience: integer("years_experience").notNull(),
  businessHours: jsonb("business_hours").notNull().$type<{
    monday: string;
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
    saturday: string;
    sunday: string;
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  providerId: varchar("provider_id").notNull().references(() => serviceProviders.id),
  customerName: text("customer_name").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment").notNull(),
  serviceType: text("service_type").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const serviceCategories = pgTable("service_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  slug: text("slug").notNull().unique(),
  providerCount: integer("provider_count").notNull().default(0),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertServiceProviderSchema = createInsertSchema(serviceProviders).omit({
  id: true,
  createdAt: true,
  rating: true,
  reviewCount: true,
}).extend({
  isApproved: z.boolean().default(true), // Default to approved for admin-created providers
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

export const insertServiceCategorySchema = createInsertSchema(serviceCategories).omit({
  id: true,
});

// Session storage table for express-session
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Admin users table
export const adminUsers = pgTable("admin_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(), // hashed password
  name: text("name").notNull(),
  role: text("role").notNull().default("admin"), // admin, super_admin
  isActive: boolean("is_active").notNull().default(true),
  lastLogin: timestamp("last_login"),
  resetToken: text("reset_token"),
  resetTokenExpiry: timestamp("reset_token_expiry"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Customer enquiries table
export const customerEnquiries = pgTable("customer_enquiries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone"),
  serviceType: text("service_type").notNull(),
  location: text("location").notNull(),
  description: text("description").notNull(),
  budget: text("budget"),
  urgency: text("urgency").notNull().default("medium"), // low, medium, high, urgent
  status: text("status").notNull().default("new"), // new, assigned, in_progress, completed, cancelled
  assignedProviderId: varchar("assigned_provider_id").references(() => serviceProviders.id),
  adminNotes: text("admin_notes"),
  providerResponse: text("provider_response"),
  providerNotes: text("provider_notes"),
  respondedAt: timestamp("responded_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Provider applications table (for new providers wanting to join)
export const providerApplications = pgTable("provider_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  businessName: text("business_name").notNull(),
  contactName: text("contact_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  location: text("location").notNull(),
  province: text("province").notNull(),
  physicalAddress: text("physical_address").notNull(),
  services: jsonb("services").notNull().$type<string[]>(),
  yearsExperience: integer("years_experience").notNull(),
  businessLicense: text("business_license"),
  insurance: text("insurance"),
  profileImage: text("profile_image"),
  previousWork: text("previous_work"),
  website: text("website"),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  adminNotes: text("admin_notes"),
  reviewedBy: varchar("reviewed_by").references(() => adminUsers.id),
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Flash ads table for animated content in service categories section
export const flashAds = pgTable("flash_ads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  imageUrl: text("image_url"), // Optional image for flash ad
  isActive: boolean("is_active").notNull().default(true),
  priority: integer("priority").notNull().default(1), // 1 = highest priority
  displayDuration: integer("display_duration").notNull().default(3000), // milliseconds
  createdBy: varchar("created_by").notNull().references(() => adminUsers.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Relations
export const customerEnquiriesRelations = relations(customerEnquiries, ({ one }) => ({
  assignedProvider: one(serviceProviders, {
    fields: [customerEnquiries.assignedProviderId],
    references: [serviceProviders.id],
  }),
}));

export const providerApplicationsRelations = relations(providerApplications, ({ one }) => ({
  reviewedByAdmin: one(adminUsers, {
    fields: [providerApplications.reviewedBy],
    references: [adminUsers.id],
  }),
}));

export const flashAdsRelations = relations(flashAds, ({ one }) => ({
  createdByAdmin: one(adminUsers, {
    fields: [flashAds.createdBy],
    references: [adminUsers.id],
  }),
}));

export const serviceProvidersRelations = relations(serviceProviders, ({ many }) => ({
  reviews: many(reviews),
  enquiries: many(customerEnquiries),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  provider: one(serviceProviders, {
    fields: [reviews.providerId],
    references: [serviceProviders.id],
  }),
}));

// Insert schemas
export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastLogin: true,
});

export const insertCustomerEnquirySchema = createInsertSchema(customerEnquiries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  status: true,
  adminNotes: true,
  assignedProviderId: true,
});

export const insertProviderApplicationSchema = createInsertSchema(providerApplications).omit({
  id: true,
  createdAt: true,
  status: true,
  adminNotes: true,
  reviewedBy: true,
  reviewedAt: true,
}).extend({
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().regex(/^(\+27|0)[0-9]{9}$/, "Please enter a valid South African phone number (e.g., +27123456789 or 0123456789)"),
  services: z.array(z.string()).min(1, "Please select at least one service"),
  yearsExperience: z.number().min(0, "Years of experience must be 0 or greater"),
});

export const insertFlashAdSchema = createInsertSchema(flashAds).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertServiceProvider = z.infer<typeof insertServiceProviderSchema>;
export type ServiceProvider = typeof serviceProviders.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertServiceCategory = z.infer<typeof insertServiceCategorySchema>;
export type ServiceCategory = typeof serviceCategories.$inferSelect;
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertCustomerEnquiry = z.infer<typeof insertCustomerEnquirySchema>;
export type CustomerEnquiry = typeof customerEnquiries.$inferSelect;

// Provider enquiry response schema
export const providerEnquiryResponseSchema = z.object({
  providerResponse: z.string().min(1, "Response is required"),
  providerNotes: z.string().optional(),
  status: z.enum(["in_progress", "completed", "cancelled"]),
});

export type ProviderEnquiryResponse = z.infer<typeof providerEnquiryResponseSchema>;
export type InsertProviderApplication = z.infer<typeof insertProviderApplicationSchema>;
export type ProviderApplication = typeof providerApplications.$inferSelect;
export type InsertFlashAd = z.infer<typeof insertFlashAdSchema>;
export type FlashAd = typeof flashAds.$inferSelect;
