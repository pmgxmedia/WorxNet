import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import { AdminUser } from "@shared/schema";
import crypto from "crypto";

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

  static async requestPasswordReset(email: string): Promise<{ success: boolean; resetToken?: string }> {
    const admin = await storage.getAdminByEmail(email);
    
    if (!admin || !admin.isActive) {
      // Return success even if admin doesn't exist for security
      return { success: true };
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

    // Save reset token to database
    await storage.updateAdminResetToken(admin.id, resetToken, resetTokenExpiry);

    return { success: true, resetToken };
  }

  static async resetPassword(resetToken: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const admin = await storage.getAdminByResetToken(resetToken);
    
    if (!admin) {
      return { success: false, message: "Invalid or expired reset token" };
    }

    // Check if token is expired
    if (!admin.resetTokenExpiry || admin.resetTokenExpiry < new Date()) {
      return { success: false, message: "Reset token has expired" };
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear reset token
    await storage.updateAdminPassword(admin.id, hashedPassword);
    await storage.clearAdminResetToken(admin.id);

    return { success: true, message: "Password reset successfully" };
  }

  static async validateResetToken(resetToken: string): Promise<{ valid: boolean; email?: string }> {
    const admin = await storage.getAdminByResetToken(resetToken);
    
    if (!admin) {
      return { valid: false };
    }

    // Check if token is expired
    if (!admin.resetTokenExpiry || admin.resetTokenExpiry < new Date()) {
      return { valid: false };
    }

    return { valid: true, email: admin.email };
  }

  static generateToken(admin: AdminUser): string {
    return jwt.sign(
      { 
        adminId: admin.id, 
        email: admin.email, 
        role: admin.role 
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );
  }
}

export const requireAdminAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Auto-authenticate with default admin user - no credentials required
    const adminUser = await storage.getAdminByEmail("admin@worxnet.co.za");
    
    if (!adminUser || !adminUser.isActive) {
      return res.status(500).json({ message: "Default admin user not found or inactive" });
    }

    // Remove password from admin object
    const { password: _, resetToken: __, resetTokenExpiry: ___, ...adminWithoutPassword } = adminUser;
    req.admin = adminWithoutPassword as AdminUser;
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