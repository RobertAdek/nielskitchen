import bcrypt from "bcrypt";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { admins, siteSettings, categories, menuItems } from "@shared/schema";
import { FOOD_CATEGORIES, PRICED_FOOD_ITEMS, UNPRICED_FOOD_ITEMS } from "@shared/schema";

const SALT_ROUNDS = 10;

async function seedAdmin() {
  console.log("Seeding admin user and initial data...");

  // Create super_admin user
  const existingAdmin = await db.select().from(admins).limit(1);
  if (existingAdmin.length === 0) {
    const hashedPassword = await bcrypt.hash("admin123", SALT_ROUNDS);
    const [admin] = await db.insert(admins).values({
      email: "adedolapoadehinmoye@gmail.com",
      password: hashedPassword,
      name: "Admin User",
      role: "super_admin",
      isActive: true,
    }).returning();
    console.log("Created super_admin:", admin.email);
  } else {
    console.log("Admin user already exists");
  }

  // Seed default settings
  const defaultSettings = [
    { key: "business_phone", value: "3177601549", type: "text", description: "Business phone number" },
    { key: "business_email", value: "nielskitchenllc@gmail.com", type: "text", description: "Business email" },
    { key: "business_address", value: "", type: "text", description: "Business address" },
    { key: "instagram_url", value: "https://www.instagram.com/nielskitchen/", type: "url", description: "Instagram URL" },
    { key: "tiktok_url", value: "", type: "url", description: "TikTok URL" },
    { key: "snapchat_url", value: "", type: "url", description: "Snapchat URL" },
    { key: "whatsapp_number", value: "3177601549", type: "text", description: "WhatsApp number" },
    { key: "zelle_email", value: "nielskitchenllc@gmail.com", type: "text", description: "Zelle payment email" },
    { key: "cashapp_handle", value: "", type: "text", description: "CashApp handle" },
    { key: "banner_text", value: "", type: "text", description: "Banner announcement text" },
    { key: "banner_active", value: "false", type: "boolean", description: "Show banner announcement" },
  ];

  for (const setting of defaultSettings) {
    const existing = await db.select().from(siteSettings).where(eq(siteSettings.key, setting.key)).limit(1);
    if (existing.length === 0) {
      await db.insert(siteSettings).values(setting);
      console.log("Created setting:", setting.key);
    }
  }

  // Seed categories from static data
  const existingCategories = await db.select().from(categories).limit(1);
  if (existingCategories.length === 0) {
    for (let i = 0; i < FOOD_CATEGORIES.length; i++) {
      await db.insert(categories).values({
        name: FOOD_CATEGORIES[i],
        sortOrder: i,
        isActive: true,
      });
    }
    console.log("Created categories");
  }

  // Seed menu items from static data
  const existingMenuItems = await db.select().from(menuItems).limit(1);
  if (existingMenuItems.length === 0) {
    const allItems = [...PRICED_FOOD_ITEMS, ...UNPRICED_FOOD_ITEMS];
    for (let i = 0; i < allItems.length; i++) {
      const item = allItems[i];
      await db.insert(menuItems).values({
        name: item.name,
        description: item.description || null,
        category: item.category,
        priceOptions: item.priceOptions,
        isPriceOnRequest: item.isPriceOnRequest,
        isAvailable: true,
        sortOrder: i,
      });
    }
    console.log("Created menu items");
  }

  console.log("Seeding complete!");
  console.log("\nDefault admin credentials:");
  console.log("  Email: admin@nielskitchen.com");
  console.log("  Password: admin123");
  console.log("\nPlease change the password after first login!");
}

seedAdmin()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seeding failed:", err);
    process.exit(1);
  });
