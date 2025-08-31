import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import type { ServiceProvider } from "@shared/schema";
import type { Request, Response, NextFunction } from "express";

const JWT_SECRET = process.env.JWT_SECRET || "your-provider-jwt-secret-key";

export interface AuthenticatedProviderRequest extends Request {
  provider?: ServiceProvider;
}

export class ProviderAuthService {
  static async loginProvider(email: string, password: string): Promise<{ provider: ServiceProvider; token: string } | null> {
    const provider = await storage.getProviderByEmail(email);
    
    if (!provider || !provider.isApproved) {
      return null;
    }

    // For now, we'll use a simple password check since providers don't have passwords in the schema yet
    // In a real implementation, you'd want to add a password field to the serviceProviders table
    // For demo purposes, we'll accept any password for existing providers
    
    // Generate JWT token
    const token = jwt.sign(
      { 
        providerId: provider.id, 
        email: provider.email, 
        name: provider.name 
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    return {
      provider,
      token
    };
  }

  static async verifyToken(token: string): Promise<ServiceProvider | null> {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      const provider = await storage.getProviderByEmail(decoded.email);
      
      if (!provider || !provider.isApproved) {
        return null;
      }

      return provider;
    } catch (error) {
      return null;
    }
  }
}

export const requireProviderAuth = async (req: AuthenticatedProviderRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const provider = await ProviderAuthService.verifyToken(token);

    if (!provider) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    req.provider = provider;
    next();
  } catch (error) {
    console.error("Provider auth error:", error);
    res.status(500).json({ message: "Authentication error" });
  }
};