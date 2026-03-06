import { Express, Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { insertAdminSchema, insertMenuItemSchema, insertCategorySchema, insertCateringPackageSchema, insertMocktailPackageSchema } from "@shared/schema";
import { notifyClientByPhone } from "./push-notifications";

const SALT_ROUNDS = 10;

function getJwtSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET environment variable must be set for admin authentication");
  }
  return secret;
}

declare global {
  namespace Express {
    interface Request {
      admin?: {
        id: number;
        email: string;
        role: string;
      };
    }
  }
}

// Middleware to verify JWT token
export function authenticateAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as { id: number; email: string; role: string };
    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// Middleware to check admin role
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.admin) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    if (!roles.includes(req.admin.role)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
}

export function registerAdminRoutes(app: Express) {
  // Admin login
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const admin = await storage.getAdminByEmail(email);
      if (!admin) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      if (!admin.isActive) {
        return res.status(401).json({ error: "Account is disabled" });
      }

      const isValidPassword = await bcrypt.compare(password, admin.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Update last login
      await storage.updateAdminLastLogin(admin.id);

      // Generate JWT token
      const token = jwt.sign(
        { id: admin.id, email: admin.email, role: admin.role },
        getJwtSecret(),
        { expiresIn: "24h" }
      );

      // Log the action
      await storage.createAuditLog({
        adminId: admin.id,
        adminEmail: admin.email,
        action: "login",
        ipAddress: req.ip,
      });

      res.json({
        token,
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: admin.role,
          phone: admin.phone,
          profilePhoto: admin.profilePhoto,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Get current admin profile
  app.get("/api/admin/me", authenticateAdmin, async (req, res) => {
    try {
      const admin = await storage.getAdmin(req.admin!.id);
      if (!admin) {
        return res.status(404).json({ error: "Admin not found" });
      }
      const { password, ...adminData } = admin;
      res.json(adminData);
    } catch (error) {
      res.status(500).json({ error: "Failed to get profile" });
    }
  });

  // Update admin profile
  app.patch("/api/admin/me", authenticateAdmin, async (req, res) => {
    try {
      const { name, phone, profilePhoto } = req.body;
      const admin = await storage.updateAdmin(req.admin!.id, { name, phone, profilePhoto });
      if (!admin) {
        return res.status(404).json({ error: "Admin not found" });
      }
      const { password, ...adminData } = admin;
      
      await storage.createAuditLog({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "update_profile",
        entityType: "admin",
        entityId: String(admin.id),
      });
      
      res.json(adminData);
    } catch (error) {
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // Change password
  app.post("/api/admin/change-password", authenticateAdmin, async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      
      const admin = await storage.getAdmin(req.admin!.id);
      if (!admin) {
        return res.status(404).json({ error: "Admin not found" });
      }

      const isValidPassword = await bcrypt.compare(currentPassword, admin.password);
      if (!isValidPassword) {
        return res.status(400).json({ error: "Current password is incorrect" });
      }

      const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
      await storage.updateAdmin(req.admin!.id, { password: hashedPassword });

      await storage.createAuditLog({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "change_password",
        entityType: "admin",
        entityId: String(admin.id),
      });

      res.json({ message: "Password changed successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to change password" });
    }
  });

  // ============ MENU ITEMS ============
  app.get("/api/admin/menu-items", authenticateAdmin, async (req, res) => {
    try {
      const items = await storage.getMenuItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to get menu items" });
    }
  });

  app.post("/api/admin/menu-items", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const data = insertMenuItemSchema.parse(req.body);
      const item = await storage.createMenuItem(data);
      
      await storage.createAuditLog({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "create",
        entityType: "menu_item",
        entityId: String(item.id),
        newValue: item,
      });
      
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create menu item" });
      }
    }
  });

  app.patch("/api/admin/menu-items/:id", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldItem = await storage.getMenuItem(id);
      const item = await storage.updateMenuItem(id, req.body);
      if (!item) {
        return res.status(404).json({ error: "Menu item not found" });
      }
      
      await storage.createAuditLog({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "update",
        entityType: "menu_item",
        entityId: String(id),
        oldValue: oldItem,
        newValue: item,
      });
      
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to update menu item" });
    }
  });

  app.delete("/api/admin/menu-items/:id", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const oldItem = await storage.getMenuItem(id);
      const success = await storage.deleteMenuItem(id);
      if (!success) {
        return res.status(404).json({ error: "Menu item not found" });
      }
      
      await storage.createAuditLog({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "delete",
        entityType: "menu_item",
        entityId: String(id),
        oldValue: oldItem,
      });
      
      res.json({ message: "Menu item deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete menu item" });
    }
  });

  // ============ CATEGORIES ============
  app.get("/api/admin/categories", authenticateAdmin, async (req, res) => {
    try {
      const cats = await storage.getCategories();
      res.json(cats);
    } catch (error) {
      res.status(500).json({ error: "Failed to get categories" });
    }
  });

  app.post("/api/admin/categories", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const data = insertCategorySchema.parse(req.body);
      const cat = await storage.createCategory(data);
      res.status(201).json(cat);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create category" });
      }
    }
  });

  app.patch("/api/admin/categories/:id", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const cat = await storage.updateCategory(id, req.body);
      if (!cat) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json(cat);
    } catch (error) {
      res.status(500).json({ error: "Failed to update category" });
    }
  });

  app.delete("/api/admin/categories/:id", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteCategory(id);
      if (!success) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json({ message: "Category deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete category" });
    }
  });

  // ============ ORDERS ============
  app.get("/api/admin/orders", authenticateAdmin, async (req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "Failed to get orders" });
    }
  });

  app.patch("/api/admin/orders/:id/status", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const { status } = req.body;
      const order = await storage.updateOrderStatus(req.params.id, status);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      
      await storage.createAuditLog({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "update_status",
        entityType: "order",
        entityId: req.params.id,
        newValue: { status },
      });

      const statusMessages: Record<string, string> = {
        confirmed: "Your order has been confirmed! We're getting it ready.",
        preparing: "Your order is now being prepared.",
        ready: "Your order is ready!",
        completed: "Your order is complete. Thank you for choosing Niels Kitchen!",
        cancelled: "Your order has been cancelled. Please contact us for more info.",
      };
      if (order.phone && statusMessages[status]) {
        notifyClientByPhone(order.phone, {
          title: "Niels Kitchen - Order Update",
          body: statusMessages[status],
          url: "/",
          tag: `order-${order.id}`,
        }).catch(() => {});
      }
      
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to update order status" });
    }
  });

  // ============ CATERING REQUESTS ============
  app.get("/api/admin/catering", authenticateAdmin, async (req, res) => {
    try {
      const requests = await storage.getCateringRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "Failed to get catering requests" });
    }
  });

  app.patch("/api/admin/catering/:id/status", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const { status } = req.body;
      const request = await storage.updateCateringRequestStatus(req.params.id, status);
      if (!request) {
        return res.status(404).json({ error: "Catering request not found" });
      }
      res.json(request);
    } catch (error) {
      res.status(500).json({ error: "Failed to update catering request status" });
    }
  });

  // ============ MOCKTAIL REQUESTS ============
  app.get("/api/admin/mocktail-requests", authenticateAdmin, async (req, res) => {
    try {
      const requests = await storage.getMocktailRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "Failed to get mocktail requests" });
    }
  });

  app.patch("/api/admin/mocktail-requests/:id/status", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const { status } = req.body;
      const request = await storage.updateMocktailRequestStatus(req.params.id, status);
      if (!request) {
        return res.status(404).json({ error: "Mocktail request not found" });
      }
      res.json(request);
    } catch (error) {
      res.status(500).json({ error: "Failed to update mocktail request status" });
    }
  });

  // ============ EVENT REQUESTS ============
  app.get("/api/admin/event-requests", authenticateAdmin, async (req, res) => {
    try {
      const requests = await storage.getEventRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "Failed to get event requests" });
    }
  });

  app.patch("/api/admin/event-requests/:id/status", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const { status } = req.body;
      const request = await storage.updateEventRequestStatus(req.params.id, status);
      if (!request) {
        return res.status(404).json({ error: "Event request not found" });
      }
      res.json(request);
    } catch (error) {
      res.status(500).json({ error: "Failed to update event request status" });
    }
  });

  // ============ CATERING PACKAGES ============
  app.get("/api/admin/catering-packages", authenticateAdmin, async (req, res) => {
    try {
      const packages = await storage.getCateringPackages();
      res.json(packages);
    } catch (error) {
      res.status(500).json({ error: "Failed to get catering packages" });
    }
  });

  app.post("/api/admin/catering-packages", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const data = insertCateringPackageSchema.parse(req.body);
      const pkg = await storage.createCateringPackage(data);
      res.status(201).json(pkg);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create catering package" });
      }
    }
  });

  app.patch("/api/admin/catering-packages/:id", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const pkg = await storage.updateCateringPackage(id, req.body);
      if (!pkg) {
        return res.status(404).json({ error: "Catering package not found" });
      }
      res.json(pkg);
    } catch (error) {
      res.status(500).json({ error: "Failed to update catering package" });
    }
  });

  app.delete("/api/admin/catering-packages/:id", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteCateringPackage(id);
      if (!success) {
        return res.status(404).json({ error: "Catering package not found" });
      }
      res.json({ message: "Catering package deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete catering package" });
    }
  });

  // ============ MOCKTAIL PACKAGES ============
  app.get("/api/admin/mocktail-packages", authenticateAdmin, async (req, res) => {
    try {
      const packages = await storage.getMocktailPackages();
      res.json(packages);
    } catch (error) {
      res.status(500).json({ error: "Failed to get mocktail packages" });
    }
  });

  app.post("/api/admin/mocktail-packages", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const data = insertMocktailPackageSchema.parse(req.body);
      const pkg = await storage.createMocktailPackage(data);
      res.status(201).json(pkg);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create mocktail package" });
      }
    }
  });

  app.patch("/api/admin/mocktail-packages/:id", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const pkg = await storage.updateMocktailPackage(id, req.body);
      if (!pkg) {
        return res.status(404).json({ error: "Mocktail package not found" });
      }
      res.json(pkg);
    } catch (error) {
      res.status(500).json({ error: "Failed to update mocktail package" });
    }
  });

  app.delete("/api/admin/mocktail-packages/:id", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteMocktailPackage(id);
      if (!success) {
        return res.status(404).json({ error: "Mocktail package not found" });
      }
      res.json({ message: "Mocktail package deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete mocktail package" });
    }
  });

  // ============ SITE SETTINGS ============
  app.get("/api/admin/settings", authenticateAdmin, async (req, res) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to get settings" });
    }
  });

  app.put("/api/admin/settings/:key", authenticateAdmin, requireRole("super_admin", "admin"), async (req, res) => {
    try {
      const { value } = req.body;
      const setting = await storage.upsertSetting(req.params.key, value, req.admin!.id);
      
      await storage.createAuditLog({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "update_setting",
        entityType: "setting",
        entityId: req.params.key,
        newValue: { value },
      });
      
      res.json(setting);
    } catch (error) {
      res.status(500).json({ error: "Failed to update setting" });
    }
  });

  // ============ AUDIT LOGS ============
  app.get("/api/admin/audit-logs", authenticateAdmin, requireRole("super_admin"), async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const logs = await storage.getAuditLogs(limit);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to get audit logs" });
    }
  });

  // ============ ADMIN MANAGEMENT (super_admin only) ============
  app.get("/api/admin/admins", authenticateAdmin, requireRole("super_admin"), async (req, res) => {
    try {
      const admins = await storage.getAdmins();
      const adminsWithoutPasswords = admins.map(({ password, ...admin }) => admin);
      res.json(adminsWithoutPasswords);
    } catch (error) {
      res.status(500).json({ error: "Failed to get admins" });
    }
  });

  app.post("/api/admin/admins", authenticateAdmin, requireRole("super_admin"), async (req, res) => {
    try {
      const data = insertAdminSchema.parse(req.body);
      const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
      const admin = await storage.createAdmin({ ...data, password: hashedPassword });
      const { password, ...adminData } = admin;
      
      await storage.createAuditLog({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "create",
        entityType: "admin",
        entityId: String(admin.id),
      });
      
      res.status(201).json(adminData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create admin" });
      }
    }
  });

  app.patch("/api/admin/admins/:id", authenticateAdmin, requireRole("super_admin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { password, ...data } = req.body;
      
      let updateData = data;
      if (password) {
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        updateData = { ...data, password: hashedPassword };
      }
      
      const admin = await storage.updateAdmin(id, updateData);
      if (!admin) {
        return res.status(404).json({ error: "Admin not found" });
      }
      const { password: pwd, ...adminData } = admin;
      res.json(adminData);
    } catch (error) {
      res.status(500).json({ error: "Failed to update admin" });
    }
  });

  // Reset password for an admin (super_admin only)
  app.post("/api/admin/admins/:id/reset-password", authenticateAdmin, requireRole("super_admin"), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { newPassword } = req.body;

      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }

      const targetAdmin = await storage.getAdmin(id);
      if (!targetAdmin) {
        return res.status(404).json({ error: "Admin not found" });
      }

      const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
      await storage.updateAdmin(id, { password: hashedPassword });

      await storage.createAuditLog({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "reset_password",
        entityType: "admin",
        entityId: String(id),
      });

      res.json({ message: "Password reset successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to reset password" });
    }
  });

  // ============ GALLERY MANAGEMENT (admin only) ============
  app.post("/api/admin/gallery", authenticateAdmin, requireRole("admin", "super_admin"), async (req, res) => {
    try {
      const { ObjectStorageService } = await import("./replit_integrations/object_storage/objectStorage");
      const objectStorageService = new ObjectStorageService();
      const objectPath = req.body.objectPath;
      
      try {
        await objectStorageService.trySetObjectEntityAclPolicy(objectPath, {
          owner: "gallery",
          visibility: "public",
        });
      } catch (aclError) {
        console.warn("Could not set ACL policy:", aclError);
      }
      
      const galleryData = {
        title: req.body.title,
        description: req.body.description || null,
        eventType: req.body.eventType || null,
        mediaType: req.body.mediaType,
        objectPath: objectPath,
      };
      
      const item = await storage.createGalleryItem(galleryData);
      
      await storage.createAuditLog({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "create",
        entityType: "gallery",
        entityId: String(item.id),
      });
      
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating gallery item:", error);
      res.status(500).json({ error: "Failed to create gallery item" });
    }
  });

  app.delete("/api/admin/gallery/:id", authenticateAdmin, requireRole("admin", "super_admin"), async (req, res) => {
    try {
      const deleted = await storage.deleteGalleryItem(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Gallery item not found" });
      }
      
      await storage.createAuditLog({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "delete",
        entityType: "gallery",
        entityId: req.params.id,
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting gallery item:", error);
      res.status(500).json({ error: "Failed to delete gallery item" });
    }
  });
}
