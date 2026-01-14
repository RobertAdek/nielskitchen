import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderSchema, insertCateringRequestSchema, insertMocktailRequestSchema, insertGalleryItemSchema } from "@shared/schema";
import { z } from "zod";
import { registerObjectStorageRoutes, ObjectStorageService } from "./replit_integrations/object_storage";
import { registerAdminRoutes } from "./admin-routes";
import { registerCustomerRoutes } from "./customer-routes";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Create a new order
  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = {
        customerName: req.body.customerName,
        phone: req.body.phone,
        deliveryNote: req.body.deliveryNote || null,
        preferredDateTime: req.body.preferredDateTime || null,
        orderNotes: req.body.orderNotes || null,
        items: req.body.items,
        subtotal: req.body.subtotal,
        status: "pending",
      };
      
      const validatedData = insertOrderSchema.parse(orderData);
      const order = await storage.createOrder(validatedData);
      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid order data", details: error.errors });
      } else {
        console.error("Error creating order:", error);
        res.status(500).json({ error: "Failed to create order" });
      }
    }
  });

  // Get all orders
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  // Get a specific order
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        res.status(404).json({ error: "Order not found" });
        return;
      }
      res.json(order);
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  // Create a new catering request
  app.post("/api/catering", async (req, res) => {
    try {
      const cateringData = {
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        email: req.body.email,
        phone: req.body.phone,
        appointmentDateTime: req.body.appointmentDateTime,
        eventName: req.body.eventName,
        eventLocation: req.body.eventLocation,
        guestEatingTime: req.body.guestEatingTime,
        eventEndTime: req.body.eventEndTime,
        guestRange: req.body.guestRange,
        exactGuests: req.body.exactGuests,
        budget: req.body.budget,
        mealType: req.body.mealType,
        mainDishes: req.body.mainDishes,
        mainDishOther: req.body.mainDishOther || null,
        proteins: req.body.proteins,
        sides: req.body.sides,
        sidesOther: req.body.sidesOther || null,
        sauces: req.body.sauces,
        saucesOther: req.body.saucesOther || null,
        appetizers: req.body.appetizers,
        appetizersOther: req.body.appetizersOther || null,
        needsServers: req.body.needsServers,
        needsDrinks: req.body.needsDrinks,
        diningWare: req.body.diningWare,
        dietaryRestrictions: req.body.dietaryRestrictions || null,
        additionalNotes: req.body.additionalNotes || null,
        isKidsParty: req.body.isKidsParty,
        kidsMeals: req.body.kidsMeals || null,
        status: "pending",
      };
      
      const validatedData = insertCateringRequestSchema.parse(cateringData);
      const request = await storage.createCateringRequest(validatedData);
      res.status(201).json(request);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid catering request data", details: error.errors });
      } else {
        console.error("Error creating catering request:", error);
        res.status(500).json({ error: "Failed to create catering request" });
      }
    }
  });

  // Get all catering requests
  app.get("/api/catering", async (req, res) => {
    try {
      const requests = await storage.getCateringRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching catering requests:", error);
      res.status(500).json({ error: "Failed to fetch catering requests" });
    }
  });

  // Get a specific catering request
  app.get("/api/catering/:id", async (req, res) => {
    try {
      const request = await storage.getCateringRequest(req.params.id);
      if (!request) {
        res.status(404).json({ error: "Catering request not found" });
        return;
      }
      res.json(request);
    } catch (error) {
      console.error("Error fetching catering request:", error);
      res.status(500).json({ error: "Failed to fetch catering request" });
    }
  });

  // Create a new mocktail request
  app.post("/api/mocktails", async (req, res) => {
    try {
      const mocktailData = {
        mocktailId: req.body.mocktailId,
        mocktailName: req.body.mocktailName,
        customerName: req.body.customerName,
        email: req.body.email,
        phone: req.body.phone,
        eventDate: req.body.eventDate,
        quantity: req.body.quantity,
        servingSize: req.body.servingSize,
        additionalNotes: req.body.additionalNotes || null,
        status: "pending",
      };
      
      const validatedData = insertMocktailRequestSchema.parse(mocktailData);
      const request = await storage.createMocktailRequest(validatedData);
      res.status(201).json(request);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid mocktail request data", details: error.errors });
      } else {
        console.error("Error creating mocktail request:", error);
        res.status(500).json({ error: "Failed to create mocktail request" });
      }
    }
  });

  // Get all mocktail requests
  app.get("/api/mocktails", async (req, res) => {
    try {
      const requests = await storage.getMocktailRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching mocktail requests:", error);
      res.status(500).json({ error: "Failed to fetch mocktail requests" });
    }
  });

  // Register object storage routes for file uploads
  registerObjectStorageRoutes(app);

  // Create a new gallery item
  app.post("/api/gallery", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = req.body.objectPath;
      
      // Set public ACL on the uploaded object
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
      
      const validatedData = insertGalleryItemSchema.parse(galleryData);
      const item = await storage.createGalleryItem(validatedData);
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid gallery item data", details: error.errors });
      } else {
        console.error("Error creating gallery item:", error);
        res.status(500).json({ error: "Failed to create gallery item" });
      }
    }
  });

  // Get all gallery items
  app.get("/api/gallery", async (req, res) => {
    try {
      const items = await storage.getGalleryItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching gallery items:", error);
      res.status(500).json({ error: "Failed to fetch gallery items" });
    }
  });

  // Delete a gallery item
  app.delete("/api/gallery/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteGalleryItem(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: "Gallery item not found" });
        return;
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting gallery item:", error);
      res.status(500).json({ error: "Failed to delete gallery item" });
    }
  });

  // Register admin routes
  registerAdminRoutes(app);
  
  // Register customer routes
  registerCustomerRoutes(app);

  return httpServer;
}
