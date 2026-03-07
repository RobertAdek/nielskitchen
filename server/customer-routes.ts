import type { Express, Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";

const SALT_ROUNDS = 10;

function getJwtSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET environment variable must be set for authentication");
  }
  return secret;
}

declare global {
  namespace Express {
    interface Request {
      customer?: {
        id: number;
        email: string;
        name: string;
      };
    }
  }
}

export function authenticateCustomer(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as { id: number; email: string; name: string; type: string };
    if (decoded.type !== "customer") {
      return res.status(401).json({ error: "Invalid token type" });
    }
    req.customer = { id: decoded.id, email: decoded.email, name: decoded.name };
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

const setPasswordSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export function registerCustomerRoutes(app: Express) {
  app.post("/api/customers/register", async (req, res) => {
    try {
      const data = registerSchema.parse(req.body);
      
      const existing = await storage.getCustomerByEmail(data.email);
      if (existing) {
        if (existing.passwordHash) {
          return res.status(400).json({ error: "An account already exists with this email" });
        }
        const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
        const customer = await storage.updateCustomer(existing.id, {
          name: data.name,
          phone: data.phone || null,
          passwordHash: hashedPassword,
        });
        
        const token = jwt.sign(
          { id: customer!.id, email: customer!.email, name: customer!.name, type: "customer" },
          getJwtSecret(),
          { expiresIn: "7d" }
        );
        
        return res.json({
          token,
          customer: {
            id: customer!.id,
            name: customer!.name,
            email: customer!.email,
            phone: customer!.phone,
          },
        });
      }
      
      const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
      const customer = await storage.createCustomer({
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        passwordHash: hashedPassword,
      });
      
      const token = jwt.sign(
        { id: customer.id, email: customer.email, name: customer.name, type: "customer" },
        getJwtSecret(),
        { expiresIn: "7d" }
      );
      
      res.status(201).json({
        token,
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Registration error:", error);
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/customers/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      
      const customer = await storage.getCustomerByEmail(data.email);
      if (!customer) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
      
      if (!customer.passwordHash) {
        return res.status(401).json({ 
          error: "Please set a password for your account",
          needsPassword: true,
          email: customer.email
        });
      }
      
      const isValidPassword = await bcrypt.compare(data.password, customer.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
      
      const token = jwt.sign(
        { id: customer.id, email: customer.email, name: customer.name, type: "customer" },
        getJwtSecret(),
        { expiresIn: "7d" }
      );
      
      res.json({
        token,
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/customers/set-password", async (req, res) => {
    try {
      const data = setPasswordSchema.parse(req.body);
      
      const customer = await storage.getCustomerByEmail(data.email);
      if (!customer) {
        return res.status(404).json({ error: "Account not found" });
      }
      
      if (customer.passwordHash) {
        return res.status(400).json({ error: "Password already set. Use login instead." });
      }
      
      const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
      await storage.updateCustomer(customer.id, { passwordHash: hashedPassword });
      
      const token = jwt.sign(
        { id: customer.id, email: customer.email, name: customer.name, type: "customer" },
        getJwtSecret(),
        { expiresIn: "7d" }
      );
      
      res.json({
        token,
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Set password error:", error);
      res.status(500).json({ error: "Failed to set password" });
    }
  });

  app.post("/api/customers/check-email", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }
      
      const customer = await storage.getCustomerByEmail(email);
      if (!customer) {
        return res.json({ exists: false });
      }
      
      res.json({
        exists: true,
        hasPassword: !!customer.passwordHash,
        name: customer.name,
      });
    } catch (error) {
      console.error("Check email error:", error);
      res.status(500).json({ error: "Failed to check email" });
    }
  });

  app.get("/api/customers/me", authenticateCustomer, async (req, res) => {
    try {
      const customer = await storage.getCustomer(req.customer!.id);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }
      const { passwordHash, ...customerData } = customer;
      res.json(customerData);
    } catch (error) {
      res.status(500).json({ error: "Failed to get profile" });
    }
  });

  app.patch("/api/customers/me", authenticateCustomer, async (req, res) => {
    try {
      const { name, phone, address } = req.body;
      const customer = await storage.updateCustomer(req.customer!.id, { name, phone, address });
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }
      const { passwordHash, ...customerData } = customer;
      res.json(customerData);
    } catch (error) {
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.get("/api/customers/orders", authenticateCustomer, async (req, res) => {
    try {
      const customer = await storage.getCustomer(req.customer!.id);
      const orders = await storage.getCustomerOrders(req.customer!.id, customer?.phone);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "Failed to get orders" });
    }
  });

  app.post("/api/customers/change-password", authenticateCustomer, async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      
      if (!newPassword || newPassword.length < 8) {
        return res.status(400).json({ error: "New password must be at least 8 characters" });
      }
      
      const customer = await storage.getCustomer(req.customer!.id);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }
      
      if (customer.passwordHash) {
        if (!currentPassword) {
          return res.status(400).json({ error: "Current password is required" });
        }
        const isValid = await bcrypt.compare(currentPassword, customer.passwordHash);
        if (!isValid) {
          return res.status(400).json({ error: "Current password is incorrect" });
        }
      }
      
      const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
      await storage.updateCustomer(req.customer!.id, { passwordHash: hashedPassword });
      
      res.json({ message: "Password changed successfully" });
    } catch (error) {
      console.error("Change password error:", error);
      res.status(500).json({ error: "Failed to change password" });
    }
  });
}
