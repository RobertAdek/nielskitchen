import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc, or, and, isNull } from "drizzle-orm";
import { 
  orders, cateringRequests, mocktailRequests, eventRequests, galleryItems, users, admins, menuItems, categories, cateringPackages, mocktailPackages, siteSettings, auditLogs, customers, pushSubscriptions,
  type InsertOrder, type Order, type InsertCateringRequest, type CateringRequest, 
  type InsertMocktailRequest, type MocktailRequest, type InsertEventRequest, type EventRequest,
  type User, type InsertUser, 
  type InsertGalleryItem, type GalleryItem, type InsertAdmin, type Admin,
  type InsertMenuItem, type MenuItem, type InsertCategory, type Category,
  type InsertCateringPackage, type CateringPackage, type InsertMocktailPackage, type MocktailPackage,
  type InsertSiteSetting, type SiteSetting, type InsertAuditLog, type AuditLog,
  type InsertCustomer, type Customer,
  type InsertPushSubscription, type PushSubscription
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Orders
  createOrder(order: InsertOrder): Promise<Order>;
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  
  // Catering requests
  createCateringRequest(request: InsertCateringRequest): Promise<CateringRequest>;
  getCateringRequests(): Promise<CateringRequest[]>;
  getCateringRequest(id: string): Promise<CateringRequest | undefined>;
  updateCateringRequestStatus(id: string, status: string): Promise<CateringRequest | undefined>;
  
  // Mocktail requests
  createMocktailRequest(request: InsertMocktailRequest): Promise<MocktailRequest>;
  getMocktailRequests(): Promise<MocktailRequest[]>;
  getMocktailRequest(id: string): Promise<MocktailRequest | undefined>;
  updateMocktailRequestStatus(id: string, status: string): Promise<MocktailRequest | undefined>;
  
  // Event requests
  createEventRequest(request: InsertEventRequest): Promise<EventRequest>;
  getEventRequests(): Promise<EventRequest[]>;
  getEventRequest(id: string): Promise<EventRequest | undefined>;
  updateEventRequestStatus(id: string, status: string): Promise<EventRequest | undefined>;
  
  // Gallery
  createGalleryItem(item: InsertGalleryItem): Promise<GalleryItem>;
  getGalleryItems(): Promise<GalleryItem[]>;
  deleteGalleryItem(id: string): Promise<boolean>;
  
  // Admin users
  createAdmin(admin: InsertAdmin): Promise<Admin>;
  getAdminByEmail(email: string): Promise<Admin | undefined>;
  getAdmin(id: number): Promise<Admin | undefined>;
  getAdmins(): Promise<Admin[]>;
  updateAdmin(id: number, data: Partial<InsertAdmin>): Promise<Admin | undefined>;
  updateAdminLastLogin(id: number): Promise<void>;
  
  // Menu items
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  getMenuItems(): Promise<MenuItem[]>;
  getMenuItem(id: number): Promise<MenuItem | undefined>;
  updateMenuItem(id: number, data: Partial<InsertMenuItem>): Promise<MenuItem | undefined>;
  deleteMenuItem(id: number): Promise<boolean>;
  
  // Categories
  createCategory(category: InsertCategory): Promise<Category>;
  getCategories(): Promise<Category[]>;
  updateCategory(id: number, data: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: number): Promise<boolean>;
  
  // Catering packages
  createCateringPackage(pkg: InsertCateringPackage): Promise<CateringPackage>;
  getCateringPackages(): Promise<CateringPackage[]>;
  updateCateringPackage(id: number, data: Partial<InsertCateringPackage>): Promise<CateringPackage | undefined>;
  deleteCateringPackage(id: number): Promise<boolean>;
  
  // Mocktail packages
  createMocktailPackage(pkg: InsertMocktailPackage): Promise<MocktailPackage>;
  getMocktailPackages(): Promise<MocktailPackage[]>;
  updateMocktailPackage(id: number, data: Partial<InsertMocktailPackage>): Promise<MocktailPackage | undefined>;
  deleteMocktailPackage(id: number): Promise<boolean>;
  
  // Site settings
  getSetting(key: string): Promise<SiteSetting | undefined>;
  getSettings(): Promise<SiteSetting[]>;
  upsertSetting(key: string, value: string, adminId?: number): Promise<SiteSetting>;
  
  // Audit logs
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(limit?: number): Promise<AuditLog[]>;
  
  // Customers
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  getCustomerByEmail(email: string): Promise<Customer | undefined>;
  getCustomer(id: number): Promise<Customer | undefined>;
  updateCustomer(id: number, data: Partial<InsertCustomer>): Promise<Customer | undefined>;
  getCustomerOrders(customerId: number, phone?: string | null): Promise<Order[]>;

  // Push subscriptions
  savePushSubscription(sub: InsertPushSubscription): Promise<PushSubscription>;
  getPushSubscriptionsByRole(role: string): Promise<PushSubscription[]>;
  getPushSubscriptionByEndpoint(endpoint: string): Promise<PushSubscription | undefined>;
  deletePushSubscription(endpoint: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const [user] = await db.insert(users).values({ ...insertUser, id }).returning();
    return user;
  }

  // Orders
  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const [order] = await db.insert(orders).values({
      ...insertOrder,
      id,
      deliveryNote: insertOrder.deliveryNote ?? null,
      preferredDateTime: insertOrder.preferredDateTime ?? null,
      orderNotes: insertOrder.orderNotes ?? null,
      status: insertOrder.status || "pending",
    }).returning();
    return order;
  }

  async getOrders(): Promise<Order[]> {
    return db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const [order] = await db.update(orders).set({ status }).where(eq(orders.id, id)).returning();
    return order || undefined;
  }

  // Catering requests
  async createCateringRequest(insertRequest: InsertCateringRequest): Promise<CateringRequest> {
    const id = randomUUID();
    const [request] = await db.insert(cateringRequests).values({
      ...insertRequest,
      id,
      mainDishOther: insertRequest.mainDishOther ?? null,
      sidesOther: insertRequest.sidesOther ?? null,
      saucesOther: insertRequest.saucesOther ?? null,
      appetizersOther: insertRequest.appetizersOther ?? null,
      dietaryRestrictions: insertRequest.dietaryRestrictions ?? null,
      additionalNotes: insertRequest.additionalNotes ?? null,
      kidsMeals: insertRequest.kidsMeals ?? null,
      isKidsParty: insertRequest.isKidsParty ?? false,
      status: insertRequest.status || "pending",
    }).returning();
    return request;
  }

  async getCateringRequests(): Promise<CateringRequest[]> {
    return db.select().from(cateringRequests).orderBy(desc(cateringRequests.createdAt));
  }

  async getCateringRequest(id: string): Promise<CateringRequest | undefined> {
    const [request] = await db.select().from(cateringRequests).where(eq(cateringRequests.id, id));
    return request || undefined;
  }

  async updateCateringRequestStatus(id: string, status: string): Promise<CateringRequest | undefined> {
    const [request] = await db.update(cateringRequests).set({ status }).where(eq(cateringRequests.id, id)).returning();
    return request || undefined;
  }

  // Mocktail requests
  async createMocktailRequest(insertRequest: InsertMocktailRequest): Promise<MocktailRequest> {
    const id = randomUUID();
    const [request] = await db.insert(mocktailRequests).values({
      ...insertRequest,
      id,
      additionalNotes: insertRequest.additionalNotes ?? null,
      status: insertRequest.status || "pending",
    }).returning();
    return request;
  }

  async getMocktailRequests(): Promise<MocktailRequest[]> {
    return db.select().from(mocktailRequests).orderBy(desc(mocktailRequests.createdAt));
  }

  async getMocktailRequest(id: string): Promise<MocktailRequest | undefined> {
    const [request] = await db.select().from(mocktailRequests).where(eq(mocktailRequests.id, id));
    return request || undefined;
  }

  async updateMocktailRequestStatus(id: string, status: string): Promise<MocktailRequest | undefined> {
    const [request] = await db.update(mocktailRequests).set({ status }).where(eq(mocktailRequests.id, id)).returning();
    return request || undefined;
  }

  // Event requests
  async createEventRequest(insertRequest: InsertEventRequest): Promise<EventRequest> {
    const id = randomUUID();
    const [request] = await db.insert(eventRequests).values({
      ...insertRequest,
      id,
      email: insertRequest.email ?? null,
      socialMediaPermission: insertRequest.socialMediaPermission ?? null,
      referralSource: insertRequest.referralSource ?? null,
      additionalNotes: insertRequest.additionalNotes ?? null,
      status: insertRequest.status || "pending",
    }).returning();
    return request;
  }

  async getEventRequests(): Promise<EventRequest[]> {
    return db.select().from(eventRequests).orderBy(desc(eventRequests.createdAt));
  }

  async getEventRequest(id: string): Promise<EventRequest | undefined> {
    const [request] = await db.select().from(eventRequests).where(eq(eventRequests.id, id));
    return request || undefined;
  }

  async updateEventRequestStatus(id: string, status: string): Promise<EventRequest | undefined> {
    const [request] = await db.update(eventRequests).set({ status }).where(eq(eventRequests.id, id)).returning();
    return request || undefined;
  }

  // Gallery
  async createGalleryItem(insertItem: InsertGalleryItem): Promise<GalleryItem> {
    const id = randomUUID();
    const [item] = await db.insert(galleryItems).values({
      ...insertItem,
      id,
      description: insertItem.description ?? null,
      eventType: insertItem.eventType ?? null,
    }).returning();
    return item;
  }

  async getGalleryItems(): Promise<GalleryItem[]> {
    return db.select().from(galleryItems).orderBy(desc(galleryItems.createdAt));
  }

  async deleteGalleryItem(id: string): Promise<boolean> {
    const result = await db.delete(galleryItems).where(eq(galleryItems.id, id)).returning();
    return result.length > 0;
  }

  // Admin users
  async createAdmin(insertAdmin: InsertAdmin): Promise<Admin> {
    const [admin] = await db.insert(admins).values(insertAdmin).returning();
    return admin;
  }

  async getAdminByEmail(email: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.email, email));
    return admin || undefined;
  }

  async getAdmin(id: number): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.id, id));
    return admin || undefined;
  }

  async getAdmins(): Promise<Admin[]> {
    return db.select().from(admins).orderBy(desc(admins.createdAt));
  }

  async updateAdmin(id: number, data: Partial<InsertAdmin>): Promise<Admin | undefined> {
    const [admin] = await db.update(admins).set({ ...data, updatedAt: new Date() }).where(eq(admins.id, id)).returning();
    return admin || undefined;
  }

  async updateAdminLastLogin(id: number): Promise<void> {
    await db.update(admins).set({ lastLogin: new Date() }).where(eq(admins.id, id));
  }

  // Menu items
  async createMenuItem(insertItem: InsertMenuItem): Promise<MenuItem> {
    const [item] = await db.insert(menuItems).values(insertItem).returning();
    return item;
  }

  async getMenuItems(): Promise<MenuItem[]> {
    return db.select().from(menuItems).orderBy(menuItems.sortOrder);
  }

  async getMenuItem(id: number): Promise<MenuItem | undefined> {
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return item || undefined;
  }

  async updateMenuItem(id: number, data: Partial<InsertMenuItem>): Promise<MenuItem | undefined> {
    const [item] = await db.update(menuItems).set({ ...data, updatedAt: new Date() }).where(eq(menuItems.id, id)).returning();
    return item || undefined;
  }

  async deleteMenuItem(id: number): Promise<boolean> {
    const result = await db.delete(menuItems).where(eq(menuItems.id, id)).returning();
    return result.length > 0;
  }

  // Categories
  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db.insert(categories).values(insertCategory).returning();
    return category;
  }

  async getCategories(): Promise<Category[]> {
    return db.select().from(categories).orderBy(categories.sortOrder);
  }

  async updateCategory(id: number, data: Partial<InsertCategory>): Promise<Category | undefined> {
    const [category] = await db.update(categories).set(data).where(eq(categories.id, id)).returning();
    return category || undefined;
  }

  async deleteCategory(id: number): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id)).returning();
    return result.length > 0;
  }

  // Catering packages
  async createCateringPackage(insertPkg: InsertCateringPackage): Promise<CateringPackage> {
    const [pkg] = await db.insert(cateringPackages).values(insertPkg).returning();
    return pkg;
  }

  async getCateringPackages(): Promise<CateringPackage[]> {
    return db.select().from(cateringPackages).orderBy(cateringPackages.sortOrder);
  }

  async updateCateringPackage(id: number, data: Partial<InsertCateringPackage>): Promise<CateringPackage | undefined> {
    const [pkg] = await db.update(cateringPackages).set({ ...data, updatedAt: new Date() }).where(eq(cateringPackages.id, id)).returning();
    return pkg || undefined;
  }

  async deleteCateringPackage(id: number): Promise<boolean> {
    const result = await db.delete(cateringPackages).where(eq(cateringPackages.id, id)).returning();
    return result.length > 0;
  }

  // Mocktail packages
  async createMocktailPackage(insertPkg: InsertMocktailPackage): Promise<MocktailPackage> {
    const [pkg] = await db.insert(mocktailPackages).values(insertPkg).returning();
    return pkg;
  }

  async getMocktailPackages(): Promise<MocktailPackage[]> {
    return db.select().from(mocktailPackages).orderBy(mocktailPackages.sortOrder);
  }

  async updateMocktailPackage(id: number, data: Partial<InsertMocktailPackage>): Promise<MocktailPackage | undefined> {
    const [pkg] = await db.update(mocktailPackages).set({ ...data, updatedAt: new Date() }).where(eq(mocktailPackages.id, id)).returning();
    return pkg || undefined;
  }

  async deleteMocktailPackage(id: number): Promise<boolean> {
    const result = await db.delete(mocktailPackages).where(eq(mocktailPackages.id, id)).returning();
    return result.length > 0;
  }

  // Site settings
  async getSetting(key: string): Promise<SiteSetting | undefined> {
    const [setting] = await db.select().from(siteSettings).where(eq(siteSettings.key, key));
    return setting || undefined;
  }

  async getSettings(): Promise<SiteSetting[]> {
    return db.select().from(siteSettings);
  }

  async upsertSetting(key: string, value: string, adminId?: number): Promise<SiteSetting> {
    const existing = await this.getSetting(key);
    if (existing) {
      const [setting] = await db.update(siteSettings)
        .set({ value, updatedAt: new Date(), updatedBy: adminId })
        .where(eq(siteSettings.key, key))
        .returning();
      return setting;
    } else {
      const [setting] = await db.insert(siteSettings)
        .values({ key, value, updatedBy: adminId })
        .returning();
      return setting;
    }
  }

  // Audit logs
  async createAuditLog(insertLog: InsertAuditLog): Promise<AuditLog> {
    const [log] = await db.insert(auditLogs).values(insertLog).returning();
    return log;
  }

  async getAuditLogs(limit: number = 100): Promise<AuditLog[]> {
    return db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(limit);
  }

  // Customers
  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const [customer] = await db.insert(customers).values(insertCustomer).returning();
    return customer;
  }

  async getCustomerByEmail(email: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.email, email));
    return customer || undefined;
  }

  async getCustomer(id: number): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer || undefined;
  }

  async updateCustomer(id: number, data: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const [customer] = await db.update(customers).set({ ...data, updatedAt: new Date() }).where(eq(customers.id, id)).returning();
    return customer || undefined;
  }

  async getCustomerOrders(customerId: number, phone?: string | null): Promise<Order[]> {
    // Step 1: get directly linked orders (by customerId)
    const linkedOrders = await db.select().from(orders)
      .where(eq(orders.customerId, customerId))
      .orderBy(desc(orders.createdAt));

    // Step 2: collect all phones seen across linked orders AND the account phone
    const phoneSet = new Set<string>();
    if (phone) phoneSet.add(phone);
    for (const o of linkedOrders) {
      if (o.phone) phoneSet.add(o.phone);
    }

    if (phoneSet.size === 0) return linkedOrders;

    // Step 3: also find unlinked orders sharing those phones
    const linkedIds = new Set(linkedOrders.map((o) => o.id));
    const allByPhone = await db.select().from(orders)
      .where(isNull(orders.customerId))
      .orderBy(desc(orders.createdAt));

    const phoneOrders = allByPhone.filter(
      (o) => o.phone && phoneSet.has(o.phone) && !linkedIds.has(o.id)
    );

    return [...linkedOrders, ...phoneOrders].sort(
      (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  // Push subscriptions
  async savePushSubscription(sub: InsertPushSubscription): Promise<PushSubscription> {
    const existing = await this.getPushSubscriptionByEndpoint(sub.endpoint);
    if (existing) {
      const [updated] = await db.update(pushSubscriptions).set({ p256dh: sub.p256dh, auth: sub.auth, role: sub.role, phone: sub.phone ?? null }).where(eq(pushSubscriptions.endpoint, sub.endpoint)).returning();
      return updated;
    }
    const [created] = await db.insert(pushSubscriptions).values(sub).returning();
    return created;
  }

  async getPushSubscriptionsByRole(role: string): Promise<PushSubscription[]> {
    return db.select().from(pushSubscriptions).where(eq(pushSubscriptions.role, role));
  }

  async getPushSubscriptionByEndpoint(endpoint: string): Promise<PushSubscription | undefined> {
    const [sub] = await db.select().from(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
    return sub || undefined;
  }

  async deletePushSubscription(endpoint: string): Promise<void> {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
  }
}

export const storage = new DatabaseStorage();
