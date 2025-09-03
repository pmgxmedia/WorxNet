import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import { AdminUser } from "@shared/schema";
import crypto from "crypto";

export interface AuthenticatedRequest extends Request {
  admin?: AdminUser;
}

// Use a consistent JWT secret across environments
const JWT_SECRET = process.env.JWT_SECRET || "worxnet-admin-jwt-secret-2025";

export class AdminAuthService {
  static async loginAdmin(email: string, password: string): Promise<{ admin: AdminUser; token: string } | null> {
    try {
      console.log("[DEPLOYED] LoginAdmin called for email:", email);
      const admin = await storage.getAdminByEmail(email);
      console.log("[DEPLOYED] Admin found:", !!admin, "isActive:", admin?.isActive);
      
      if (!admin || !admin.isActive) {
        console.log("[DEPLOYED] Admin not found or inactive");
        return null;
      }

      console.log("[DEPLOYED] Comparing password...");
      const isPasswordValid = await bcrypt.compare(password, admin.password);
      console.log("[DEPLOYED] Password valid:", isPasswordValid);
      
      if (!isPasswordValid) {
        console.log("[DEPLOYED] Invalid password for:", email);
        return null;
      }

      console.log("[DEPLOYED] Updating last login...");
      // Update last login
      await storage.updateAdminLastLogin(admin.id);

      console.log("[DEPLOYED] Generating token...");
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
      
      console.log("[DEPLOYED] Login successful for:", email);
      return {
        admin: adminWithoutPassword as AdminUser,
        token
      };
    } catch (error) {
      console.error("[DEPLOYED] Login admin error:", error);
      console.error("[DEPLOYED] Login error stack:", error instanceof Error ? error.stack : "Unknown error");
      return null;
    }
  }

  static async verifyToken(token: string): Promise<AdminUser | null> {
    try {
      console.log("[DEPLOYED] Verifying token...");
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      console.log("[DEPLOYED] Token decoded, email:", decoded.email);
      
      const admin = await storage.getAdminByEmail(decoded.email);
      console.log("[DEPLOYED] Admin found by email:", !!admin, "isActive:", admin?.isActive);
      
      if (!admin || !admin.isActive) {
        console.log("[DEPLOYED] Admin not found or inactive for token verification");
        return null;
      }

      // Return admin without password
      const { password: _, ...adminWithoutPassword } = admin;
      console.log("[DEPLOYED] Token verification successful for:", admin.email);
      return adminWithoutPassword as AdminUser;
    } catch (error) {
      console.error("[DEPLOYED] Token verification error:", error);
      console.error("[DEPLOYED] Token verification error stack:", error instanceof Error ? error.stack : "Unknown error");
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
    console.log("[DEPLOYED] Auth middleware - headers:", JSON.stringify(req.headers));
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("[DEPLOYED] No valid auth header found:", authHeader);
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    console.log("[DEPLOYED] Token found, verifying...");
    const admin = await AdminAuthService.verifyToken(token);

    if (!admin) {
      console.log("[DEPLOYED] Token verification failed");
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    console.log("[DEPLOYED] Token verified successfully for:", admin.email);
    req.admin = admin;
    next();
  } catch (error) {
    console.error("[DEPLOYED] Admin auth error:", error);
    console.error("[DEPLOYED] Auth error stack:", error instanceof Error ? error.stack : "Unknown error");
    res.status(500).json({ message: "Authentication error", error: error instanceof Error ? error.message : "Unknown error" });
  }
};

export const requireSuperAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.admin || req.admin.role !== "super_admin") {
    return res.status(403).json({ message: "Super admin access required" });
  }
  next();
};