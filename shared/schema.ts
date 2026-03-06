import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Admin roles
export const ADMIN_ROLES = ["super_admin", "admin", "viewer"] as const;
export type AdminRole = typeof ADMIN_ROLES[number];

// Admin users table
export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  phone: text("phone"),
  role: text("role").notNull().default("admin"),
  profilePhoto: text("profile_photo"),
  isActive: boolean("is_active").notNull().default(true),
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAdminSchema = createInsertSchema(admins).omit({ id: true, createdAt: true, updatedAt: true, lastLogin: true });
export type InsertAdmin = z.infer<typeof insertAdminSchema>;
export type Admin = typeof admins.$inferSelect;

// Menu items table (database-managed food items)
export const menuItems = pgTable("menu_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  priceOptions: jsonb("price_options").notNull().default([]),
  isPriceOnRequest: boolean("is_price_on_request").notNull().default(false),
  promoPrice: integer("promo_price"),
  isAvailable: boolean("is_available").notNull().default(true),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMenuItemSchema = createInsertSchema(menuItems).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;
export type MenuItem = typeof menuItems.$inferSelect;

// Categories table
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCategorySchema = createInsertSchema(categories).omit({ id: true, createdAt: true });
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categories.$inferSelect;

// Catering packages table
export const cateringPackages = pgTable("catering_packages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  includedItems: jsonb("included_items").notNull().default([]),
  pricingType: text("pricing_type").notNull().default("flat"),
  basePrice: integer("base_price"),
  perGuestPrice: integer("per_guest_price"),
  minimumGuests: integer("minimum_guests"),
  addOns: jsonb("add_ons").default([]),
  isAvailable: boolean("is_available").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertCateringPackageSchema = createInsertSchema(cateringPackages).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCateringPackage = z.infer<typeof insertCateringPackageSchema>;
export type CateringPackage = typeof cateringPackages.$inferSelect;

// Mocktail packages table
export const mocktailPackages = pgTable("mocktail_packages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  pricingType: text("pricing_type").notNull().default("flat"),
  price: integer("price"),
  perPersonPrice: integer("per_person_price"),
  includedDrinks: jsonb("included_drinks").notNull().default([]),
  addOns: jsonb("add_ons").default([]),
  isAvailable: boolean("is_available").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMocktailPackageSchema = createInsertSchema(mocktailPackages).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMocktailPackage = z.infer<typeof insertMocktailPackageSchema>;
export type MocktailPackage = typeof mocktailPackages.$inferSelect;

// Site settings table
export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value"),
  type: text("type").notNull().default("text"),
  description: text("description"),
  updatedAt: timestamp("updated_at").defaultNow(),
  updatedBy: integer("updated_by"),
});

export const insertSiteSettingSchema = createInsertSchema(siteSettings).omit({ id: true, updatedAt: true });
export type InsertSiteSetting = z.infer<typeof insertSiteSettingSchema>;
export type SiteSetting = typeof siteSettings.$inferSelect;

// Audit log table
export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id"),
  adminEmail: text("admin_email"),
  action: text("action").notNull(),
  entityType: text("entity_type"),
  entityId: text("entity_id"),
  oldValue: jsonb("old_value"),
  newValue: jsonb("new_value"),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ id: true, createdAt: true });
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;

// Food item types
export interface FoodPriceOption {
  size: string;
  price: number;
}

export interface FoodItem {
  id: string;
  name: string;
  category: string;
  description?: string;
  priceOptions: FoodPriceOption[];
  isPriceOnRequest: boolean;
}

export interface CartItem {
  foodId: string;
  foodName: string;
  size: string;
  price: number;
  quantity: number;
}

// Mocktail types
export interface Mocktail {
  id: string;
  name: string;
}

// Order schemas
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey(),
  customerId: integer("customer_id"),
  customerEmail: text("customer_email"),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  deliveryNote: text("delivery_note"),
  preferredDateTime: text("preferred_date_time"),
  orderNotes: text("order_notes"),
  items: jsonb("items").notNull(),
  subtotal: integer("subtotal").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

// Catering request schemas
export const cateringRequests = pgTable("catering_requests", {
  id: varchar("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  appointmentDateTime: text("appointment_date_time").notNull(),
  eventName: text("event_name").notNull(),
  eventLocation: text("event_location").notNull(),
  guestEatingTime: text("guest_eating_time").notNull(),
  eventEndTime: text("event_end_time").notNull(),
  guestRange: text("guest_range").notNull(),
  exactGuests: integer("exact_guests").notNull(),
  budget: text("budget").notNull(),
  mealType: text("meal_type").notNull(),
  mainDishes: text("main_dishes").array().notNull(),
  mainDishOther: text("main_dish_other"),
  proteins: text("proteins").array().notNull(),
  sides: text("sides").array().notNull(),
  sidesOther: text("sides_other"),
  sauces: text("sauces").array().notNull(),
  saucesOther: text("sauces_other"),
  appetizers: text("appetizers").array().notNull(),
  appetizersOther: text("appetizers_other"),
  needsServers: boolean("needs_servers").notNull(),
  needsDrinks: boolean("needs_drinks").notNull(),
  diningWare: text("dining_ware").notNull(),
  dietaryRestrictions: text("dietary_restrictions"),
  additionalNotes: text("additional_notes"),
  isKidsParty: boolean("is_kids_party").notNull().default(false),
  kidsMeals: text("kids_meals").array(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCateringRequestSchema = createInsertSchema(cateringRequests).omit({ id: true, createdAt: true });
export type InsertCateringRequest = z.infer<typeof insertCateringRequestSchema>;
export type CateringRequest = typeof cateringRequests.$inferSelect;

// Mocktail request schemas
export const mocktailRequests = pgTable("mocktail_requests", {
  id: varchar("id").primaryKey(),
  mocktailId: text("mocktail_id").notNull(),
  mocktailName: text("mocktail_name").notNull(),
  customerName: text("customer_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  eventDate: text("event_date").notNull(),
  quantity: integer("quantity").notNull(),
  servingSize: text("serving_size").notNull(),
  additionalNotes: text("additional_notes"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMocktailRequestSchema = createInsertSchema(mocktailRequests).omit({ id: true, createdAt: true });
export type InsertMocktailRequest = z.infer<typeof insertMocktailRequestSchema>;
export type MocktailRequest = typeof mocktailRequests.$inferSelect;

export const MOCKTAIL_SERVING_SIZES = [
  { value: "pitcher", label: "Pitcher (serves 6-8)" },
  { value: "gallon", label: "Gallon (serves 12-16)" },
  { value: "dispenser", label: "Beverage Dispenser (serves 25-30)" },
  { value: "custom", label: "Custom Amount" },
] as const;

// Food data
export const FOOD_CATEGORIES = [
  "Rice & Main Staples",
  "Proteins",
  "Soups",
  "Small Chops / Snacks",
  "Entrees / Main Dishes",
  "Salads",
  "Sides"
] as const;

export const PRICED_FOOD_ITEMS: FoodItem[] = [
  // Rice & Main Staples
  { id: "jollof-rice", name: "Jollof Rice", category: "Rice & Main Staples", priceOptions: [{ size: "Big Tray", price: 80 }, { size: "Half Tray", price: 50 }, { size: "Cooler", price: 200 }], isPriceOnRequest: false },
  { id: "fried-rice", name: "Fried Rice", category: "Rice & Main Staples", priceOptions: [{ size: "Full Tray", price: 100 }, { size: "Half Tray", price: 50 }, { size: "Cooler", price: 220 }], isPriceOnRequest: false },
  { id: "coconut-rice", name: "Coconut Rice", category: "Rice & Main Staples", priceOptions: [{ size: "Full Tray", price: 150 }, { size: "Half Tray", price: 70 }], isPriceOnRequest: false },
  { id: "native-rice", name: "Native Rice", category: "Rice & Main Staples", priceOptions: [{ size: "Tray", price: 150 }], isPriceOnRequest: false },
  // Proteins
  { id: "chicken", name: "Chicken", category: "Proteins", priceOptions: [{ size: "Full Tray", price: 200 }, { size: "Half Tray", price: 100 }], isPriceOnRequest: false },
  { id: "turkey", name: "Turkey", category: "Proteins", priceOptions: [{ size: "Full Tray", price: 200 }, { size: "Half Tray", price: 100 }], isPriceOnRequest: false },
  { id: "goat-meat", name: "Goat Meat", category: "Proteins", priceOptions: [{ size: "Full Tray", price: 400 }, { size: "Half Tray", price: 200 }], isPriceOnRequest: false },
  { id: "fish", name: "Fish", category: "Proteins", priceOptions: [{ size: "Full Tray", price: 250 }, { size: "Half Tray", price: 120 }], isPriceOnRequest: false },
  { id: "beef", name: "Beef", category: "Proteins", priceOptions: [{ size: "Full Tray", price: 380 }, { size: "Half Tray", price: 190 }], isPriceOnRequest: false },
  // Soups
  { id: "efo-riro", name: "Efo Riro", category: "Soups", priceOptions: [{ size: "Full Tray", price: 250 }, { size: "Half Tray", price: 120 }], isPriceOnRequest: false },
  { id: "egusi-soup", name: "Egusi Soup", category: "Soups", priceOptions: [{ size: "Full Tray", price: 270 }, { size: "Half Tray", price: 130 }], isPriceOnRequest: false },
  // Small Chops / Snacks
  { id: "spring-roll", name: "Spring Roll", category: "Small Chops / Snacks", description: "Dozen", priceOptions: [{ size: "Dozen", price: 30 }], isPriceOnRequest: false },
  { id: "samosa", name: "Samosa", category: "Small Chops / Snacks", description: "Dozen", priceOptions: [{ size: "Dozen", price: 30 }], isPriceOnRequest: false },
  { id: "mini-meat-pie", name: "Mini Meat Pie", category: "Small Chops / Snacks", description: "Dozen", priceOptions: [{ size: "Dozen", price: 30 }], isPriceOnRequest: false },
  { id: "meat-pie", name: "Meat Pie", category: "Small Chops / Snacks", description: "Dozen", priceOptions: [{ size: "Dozen", price: 30 }], isPriceOnRequest: false },
  { id: "puff-puff", name: "Puff-Puff", category: "Small Chops / Snacks", priceOptions: [{ size: "Full Tray", price: 100 }, { size: "Half Tray", price: 50 }], isPriceOnRequest: false },
  { id: "peppered-meat", name: "Peppered Meat", category: "Small Chops / Snacks", priceOptions: [{ size: "Tray", price: 380 }], isPriceOnRequest: false },
];

export const UNPRICED_FOOD_ITEMS: FoodItem[] = [
  // Entrees / Main Dishes - Priced items
  { id: "yam-pottage", name: "Yam Pottage (Asaro)", category: "Entrees / Main Dishes", priceOptions: [{ size: "Full Tray", price: 200 }, { size: "Half Tray", price: 100 }], isPriceOnRequest: false },
  { id: "yam-ogbono", name: "Yam with Ogbono", category: "Entrees / Main Dishes", priceOptions: [{ size: "Full Tray", price: 250 }, { size: "Half Tray", price: 125 }], isPriceOnRequest: false },
  { id: "amala-assorted", name: "Amala with Assorted Meat", category: "Entrees / Main Dishes", priceOptions: [{ size: "Full Tray", price: 380 }, { size: "Half Tray", price: 190 }], isPriceOnRequest: false },
  { id: "ofada-rice", name: "Ofada Rice", category: "Entrees / Main Dishes", priceOptions: [{ size: "Full Tray", price: 100 }, { size: "Half Tray", price: 50 }], isPriceOnRequest: false },
  // Entrees / Main Dishes - Price on request
  { id: "yam-okra", name: "Yam with Okra", category: "Entrees / Main Dishes", priceOptions: [], isPriceOnRequest: true },
  { id: "yam-ewedu", name: "Yam with Ewedu Soup", category: "Entrees / Main Dishes", priceOptions: [], isPriceOnRequest: true },
  { id: "amala-egusi", name: "Amala with Egusi", category: "Entrees / Main Dishes", priceOptions: [], isPriceOnRequest: true },
  { id: "amala-ewedu", name: "Amala with Ewedu", category: "Entrees / Main Dishes", priceOptions: [], isPriceOnRequest: true },
  { id: "steamed-white-rice", name: "Steamed Rice (White)", category: "Entrees / Main Dishes", priceOptions: [], isPriceOnRequest: true },
  { id: "steamed-jollof", name: "Steamed Rice (Jollof)", category: "Entrees / Main Dishes", priceOptions: [], isPriceOnRequest: true },
  { id: "fried-yam", name: "Fried Yam (with sauce)", category: "Entrees / Main Dishes", priceOptions: [], isPriceOnRequest: true },
  // Proteins Add-ons - Priced items
  { id: "baked-chicken-wings", name: "Baked Chicken Wings", category: "Proteins", priceOptions: [{ size: "Full Tray", price: 200 }, { size: "Half Tray", price: 100 }], isPriceOnRequest: false },
  { id: "gizzard", name: "Gizzard", category: "Proteins", priceOptions: [{ size: "Full Tray", price: 200 }, { size: "Half Tray", price: 100 }], isPriceOnRequest: false },
  // Salads - Price on request
  { id: "house-salad", name: "House Salad", category: "Salads", priceOptions: [], isPriceOnRequest: true },
  { id: "chef-salad", name: "Chef Salad", category: "Salads", priceOptions: [], isPriceOnRequest: true },
  { id: "coleslaw", name: "Coleslaw", category: "Salads", priceOptions: [], isPriceOnRequest: true },
  // Sides - Priced items
  { id: "plantain", name: "Plantain", category: "Sides", priceOptions: [{ size: "Full Tray", price: 160 }, { size: "Half Tray", price: 80 }], isPriceOnRequest: false },
  { id: "moin-moin", name: "Moin-Moin", category: "Sides", priceOptions: [{ size: "Per Dozen", price: 50 }], isPriceOnRequest: false },
  // Sides - Price on request
  { id: "beans-porridge", name: "Beans Porridge", category: "Sides", priceOptions: [], isPriceOnRequest: true },
];

export const ALL_FOOD_ITEMS: FoodItem[] = [...PRICED_FOOD_ITEMS, ...UNPRICED_FOOD_ITEMS];

// Mocktails data
export const MOCKTAILS: Mocktail[] = [
  { id: "barbados", name: "Barbados" },
  { id: "strawberry-mojito", name: "Strawberry Mojito" },
  { id: "colombian-coconut-limeade", name: "Colombian Coconut Limeade" },
  { id: "peach-honey-lemon", name: "Peach Honey Lemon" },
  { id: "pina-colada-spritz", name: "Piña Colada Spritz" },
  { id: "coconut-sunrise", name: "Coconut Sunrise" },
  { id: "tropical-raspberry-sunset", name: "Tropical Raspberry Sunset" },
  { id: "watermelon-mojito", name: "Watermelon Mojito" },
];

// Catering form options
export const GUEST_RANGES = ["Less than 50", "50-100", "101-200", "201-500"] as const;
export const BUDGET_RANGES = ["$1500-$2500", "$2501-$3500", "$3501-$4500", "$4501 and more"] as const;
export const MEAL_TYPES = ["Appetizer", "Breakfast/Brunch", "Lunch", "Dinner"] as const;
export const MAIN_DISH_OPTIONS = ["Jollof Rice", "Fried Rice", "Ofada/White Rice", "Pundo Yam", "Spaghetti", "Abula", "Ewa Agoyin with Bread"] as const;
export const PROTEIN_OPTIONS = ["Beef", "Goat meat", "Chicken", "Turkey", "Fish"] as const;
export const SIDE_OPTIONS = ["Plantain/Dodo", "Moi-Moi", "Gizdodo"] as const;
export const SAUCE_OPTIONS = ["Efo Riro", "Egusi", "Ofada", "Ayamase"] as const;
export const APPETIZER_OPTIONS = ["Salad", "Small chops"] as const;
export const DINING_WARE_OPTIONS = [
  { value: "own", label: "I will supply my own dining ware" },
  { value: "basic", label: "Basic dining ware - $2.50 per guest" },
  { value: "deluxe", label: "Deluxe dining ware - $4.50 per guest" },
  { value: "china", label: "Real China - $7.50 per guest" },
] as const;

export const SERVER_OPTIONS = [
  { value: "yes", label: "Yes I do - $15/hr" },
  { value: "no", label: "No, I just need the food setup/dropped off/pickup" },
] as const;

export const DRINK_OPTIONS = [
  { value: "yes", label: "Yes - I want Nielskitchen to provide drinks at additional cost" },
  { value: "no", label: "No - I will provide my own drinks" },
] as const;
export const KIDS_MEAL_OPTIONS = ["Popcorn", "Chicken & Fries", "Waffles and Chicken", "Spaghetti", "Spaghetti & Chicken", "Ice Cream", "Kids Drink"] as const;

// Event planning request schemas
export const EVENT_SERVICES = [
  "Mini Pancakes",
  "Waffle Pops",
  "Crepes",
  "Churros",
  "Ice Cream Sundaes",
  "Banana Splits",
  "Parfait Bar",
  "Fruit Bar",
  "Nachos",
  "Hot Dogs",
  "Chicken Bites w/ Fries",
  "Fun Popcorn",
  "Cotton Candy",
] as const;

export const EVENT_CONTACT_METHODS = ["Email", "Text"] as const;
export const EVENT_REFERRAL_SOURCES = ["Instagram", "Facebook", "Referral", "Returning client", "Other"] as const;

export const eventRequests = pgTable("event_requests", {
  id: varchar("id").primaryKey(),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  dateOfBirth: text("date_of_birth"),
  eventDate: text("event_date").notNull(),
  eventLocation: text("event_location").notNull(),
  preferredServingTime: text("preferred_serving_time").notNull(),
  services: text("services").array().notNull(),
  guestCount: text("guest_count").notNull(),
  eventType: text("event_type").notNull(),
  preferredContact: text("preferred_contact").notNull(),
  depositAgreed: boolean("deposit_agreed").notNull().default(false),
  electricalAgreed: boolean("electrical_agreed").notNull().default(false),
  socialMediaPermission: text("social_media_permission"),
  referralSource: text("referral_source"),
  additionalNotes: text("additional_notes"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEventRequestSchema = createInsertSchema(eventRequests).omit({ id: true, createdAt: true });
export type InsertEventRequest = z.infer<typeof insertEventRequestSchema>;
export type EventRequest = typeof eventRequests.$inferSelect;

// Gallery items for portfolio
export const galleryItems = pgTable("gallery_items", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  eventType: text("event_type"),
  mediaType: text("media_type").notNull(), // "image" or "video"
  objectPath: text("object_path").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertGalleryItemSchema = createInsertSchema(galleryItems).omit({ id: true, createdAt: true });
export type InsertGalleryItem = z.infer<typeof insertGalleryItemSchema>;
export type GalleryItem = typeof galleryItems.$inferSelect;

// Customers table
export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  address: text("address"),
  passwordHash: text("password_hash"), // nullable - set when user creates password
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;

// Push notification subscriptions
export const pushSubscriptions = pgTable("push_subscriptions", {
  id: serial("id").primaryKey(),
  endpoint: text("endpoint").notNull().unique(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  role: text("role").notNull().default("client"),
  phone: text("phone"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPushSubscriptionSchema = createInsertSchema(pushSubscriptions).omit({ id: true, createdAt: true });
export type InsertPushSubscription = z.infer<typeof insertPushSubscriptionSchema>;
export type PushSubscription = typeof pushSubscriptions.$inferSelect;

// Legacy user types for compatibility
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
