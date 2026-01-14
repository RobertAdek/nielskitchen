import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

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
  ingredients: string[];
}

// Order schemas
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey(),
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
  { id: "barbados", name: "Barbados", ingredients: ["Coconut Milk", "Grenadine", "Orange Juice", "Pineapple Juice", "Blue Curaçao (non-alcoholic)"] },
  { id: "strawberry-mojito", name: "Strawberry Mojito", ingredients: ["Fresh Strawberries (3-4)", "Fresh Lime", "Strawberry Syrup"] },
  { id: "colombian-coconut-limeade", name: "Colombian Coconut Limeade", ingredients: ["½ cup Lime Juice", "1 can Coconut Milk", "¼ cup Sweetened Condensed Milk", "2 cups Ice", "½ cup Cold Water"] },
  { id: "peach-honey-lemon", name: "Peach Honey Lemon", ingredients: ["Lemon Juice", "Honey", "Soda Water", "Butterfly Pea Tea"] },
  { id: "pina-colada-spritz", name: "Piña Colada Spritz", ingredients: ["Pineapple Juice", "Lime Juice", "Coconut Syrup", "Soda Water"] },
  { id: "coconut-sunrise", name: "Coconut Sunrise", ingredients: ["Pineapple Juice", "Orange Juice", "Coconut Milk"] },
  { id: "tropical-raspberry-sunset", name: "Tropical Raspberry Sunset", ingredients: ["½ cup Raspberry Purée", "1 cup Pineapple Juice", "½ cup Orange Juice", "¼ cup Grenadine Syrup", "½ cup Sparkling Water or Lemon-Lime Soda", "Build on Ice"] },
  { id: "watermelon-mojito", name: "Watermelon Mojito", ingredients: ["Watermelon", "Fresh Lemon/Lime", "Mint Leaves", "Simple Syrup"] },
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
