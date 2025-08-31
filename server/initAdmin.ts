import { storage } from "./storage";

async function createInitialAdmin() {
  try {
    // Check if admin already exists
    const existingAdmin = await storage.getAdminByEmail("admin@techtrust.co.za");
    
    if (existingAdmin) {
      console.log("Admin user already exists");
      return;
    }

    // Create initial admin user
    const admin = await storage.createAdminUser({
      email: "admin@techtrust.co.za",
      password: "admin123", // Change this in production
      name: "System Administrator",
      role: "super_admin"
    });

    console.log("Initial admin user created successfully:");
    console.log("Email: admin@techtrust.co.za");
    console.log("Password: admin123");
    console.log("Please change the password after first login!");
    
  } catch (error) {
    console.error("Error creating initial admin:", error);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  createInitialAdmin().then(() => process.exit(0));
}

export { createInitialAdmin };