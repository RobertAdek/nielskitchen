import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderSchema, insertCateringRequestSchema, insertMocktailRequestSchema, insertEventRequestSchema, insertGalleryItemSchema } from "@shared/schema";
import { z } from "zod";
import { registerObjectStorageRoutes, ObjectStorageService } from "./replit_integrations/object_storage";
import { registerAdminRoutes } from "./admin-routes";
import { registerCustomerRoutes } from "./customer-routes";
import { seedSuperAdmin } from "./seed-on-start";
import { notifyAdmins } from "./push-notifications";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  await seedSuperAdmin();
  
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
        customerId: req.body.customerId || null,
      };
      
      const validatedData = insertOrderSchema.parse(orderData);
      const order = await storage.createOrder(validatedData);

      // If customer is logged in and has no phone on their account, save it from the order
      if (orderData.customerId && orderData.phone) {
        const customer = await storage.getCustomer(orderData.customerId);
        if (customer && !customer.phone) {
          await storage.updateCustomer(orderData.customerId, { phone: orderData.phone }).catch(() => {});
        }
      }

      notifyAdmins({
        title: "New Order - Niels Kitchen",
        body: `${orderData.customerName} placed a new order ($${Number(orderData.subtotal).toFixed(2)})`,
        url: "/admin/orders",
        tag: "new-order",
      }).catch(() => {});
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

  // Get all menu items (public)
  app.get("/api/menu-items", async (req, res) => {
    try {
      const items = await storage.getMenuItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching menu items:", error);
      res.status(500).json({ error: "Failed to fetch menu items" });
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
      notifyAdmins({
        title: "New Catering Request - Niels Kitchen",
        body: `${cateringData.firstName} ${cateringData.lastName} submitted a catering request for ${cateringData.eventName}`,
        url: "/admin/catering",
        tag: "new-catering",
      }).catch(() => {});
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
      notifyAdmins({
        title: "New Mocktail Booking - Niels Kitchen",
        body: `${mocktailData.customerName} booked ${mocktailData.mocktailName}`,
        url: "/admin/mocktail-requests",
        tag: "new-mocktail",
      }).catch(() => {});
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

  // Create event planning request
  app.post("/api/event-requests", async (req, res) => {
    try {
      const eventData = {
        fullName: req.body.fullName,
        phone: req.body.phone,
        email: req.body.email || null,
        eventDate: req.body.eventDate,
        eventLocation: req.body.eventLocation,
        preferredServingTime: req.body.preferredServingTime,
        services: req.body.services,
        guestCount: req.body.guestCount,
        eventType: req.body.eventType,
        preferredContact: req.body.preferredContact,
        depositAgreed: req.body.depositAgreed,
        electricalAgreed: req.body.electricalAgreed,
        socialMediaPermission: req.body.socialMediaPermission || null,
        referralSource: req.body.referralSource || null,
        additionalNotes: req.body.additionalNotes || null,
        status: "pending",
      };
      
      const validatedData = insertEventRequestSchema.parse(eventData);
      const request = await storage.createEventRequest(validatedData);
      notifyAdmins({
        title: "New Kids Party Booking - Niels Kitchen",
        body: `${eventData.fullName} booked a ${eventData.eventType} for ${eventData.guestCount} guests`,
        url: "/admin/event-requests",
        tag: "new-event",
      }).catch(() => {});
      res.status(201).json(request);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid event request data", details: error.errors });
      } else {
        console.error("Error creating event request:", error);
        res.status(500).json({ error: "Failed to create event request" });
      }
    }
  });

  // Get all event requests
  app.get("/api/event-requests", async (req, res) => {
    try {
      const requests = await storage.getEventRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching event requests:", error);
      res.status(500).json({ error: "Failed to fetch event requests" });
    }
  });

  // Register object storage routes for file uploads
  registerObjectStorageRoutes(app);

  // Get all gallery items (public)
  app.get("/api/gallery", async (req, res) => {
    try {
      const items = await storage.getGalleryItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching gallery items:", error);
      res.status(500).json({ error: "Failed to fetch gallery items" });
    }
  });

  // Push subscription endpoints
  app.post("/api/push/subscribe", async (req, res) => {
    try {
      const { endpoint, p256dh, auth, role, phone } = req.body;
      if (!endpoint || !p256dh || !auth) return res.status(400).json({ error: "Missing fields" });
      await storage.savePushSubscription({ endpoint, p256dh, auth, role: role || "client", phone: phone || null });
      res.json({ success: true });
    } catch (error) {
      console.error("Push subscribe error:", error);
      res.status(500).json({ error: "Failed to save subscription" });
    }
  });

  app.post("/api/push/unsubscribe", async (req, res) => {
    try {
      const { endpoint } = req.body;
      if (!endpoint) return res.status(400).json({ error: "Missing endpoint" });
      await storage.deletePushSubscription(endpoint);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to remove subscription" });
    }
  });

  app.get("/api/push/vapid-public-key", (_req, res) => {
    res.json({ publicKey: process.env.VAPID_PUBLIC_KEY || "" });
  });

  // Register admin routes
  registerAdminRoutes(app);
  
  // Register customer routes
  registerCustomerRoutes(app);

  return httpServer;
}
