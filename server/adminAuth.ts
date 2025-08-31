import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import { AdminUser } from "@shared/schema";

export interface AuthenticatedRequest extends Request {
  admin?: AdminUser;
}

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

export class AdminAuthService {
  static async loginAdmin(email: string, password: string): Promise<{ admin: AdminUser; token: string } | null> {
    const admin = await storage.getAdminByEmail(email);
    
    if (!admin || !admin.isActive) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return null;
    }

    // Update last login
    await storage.updateAdminLastLogin(admin.id);

    // Generate JWT token
    const token = jwt.sign(
      { 
        adminId: admin.id, 
        email: admin.email, 
        role: admin.role 
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    // Return admin without password
    const { password: _, ...adminWithoutPassword } = admin;
    
    return {
      admin: adminWithoutPassword as AdminUser,
      token
    };
  }

  static async verifyToken(token: string): Promise<AdminUser | null> {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      const admin = await storage.getAdminByEmail(decoded.email);
      
      if (!admin || !admin.isActive) {
        return null;
      }

      // Return admin without password
      const { password: _, ...adminWithoutPassword } = admin;
      return adminWithoutPassword as AdminUser;
    } catch (error) {
      return null;
    }
  }
}

export const requireAdminAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const admin = await AdminAuthService.verifyToken(token);

    if (!admin) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    req.admin = admin;
    next();
  } catch (error) {
    console.error("Admin auth error:", error);
    res.status(500).json({ message: "Authentication error" });
  }
};

export const requireSuperAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.admin || req.admin.role !== "super_admin") {
    return res.status(403).json({ message: "Super admin access required" });
  }
  next();
};