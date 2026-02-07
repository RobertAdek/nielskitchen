import bcrypt from "bcrypt";
import { db } from "./db";
import { admins, menuItems, categories, FOOD_CATEGORIES, PRICED_FOOD_ITEMS, UNPRICED_FOOD_ITEMS } from "@shared/schema";
import { eq } from "drizzle-orm";

const SALT_ROUNDS = 10;

export async function seedSuperAdmin() {
  try {
    const existingAdmins = await db.select().from(admins).limit(1);
    if (existingAdmins.length === 0) {
      const hashedPassword = await bcrypt.hash("admin123", SALT_ROUNDS);
      await db.insert(admins).values({
        email: "adedolapoadehinmoye@gmail.com",
        password: hashedPassword,
        name: "Admin User",
        role: "super_admin",
        isActive: true,
      });
      console.log("Auto-seeded super_admin: adedolapoadehinmoye@gmail.com");
    }
  } catch (error) {
    console.error("Failed to auto-seed super admin:", error);
  }

  try {
    const existingCategories = await db.select().from(categories);
    const existingCatNames = new Set(existingCategories.map(c => c.name));
    let addedCats = 0;
    for (let i = 0; i < FOOD_CATEGORIES.length; i++) {
      if (!existingCatNames.has(FOOD_CATEGORIES[i])) {
        await db.insert(categories).values({
          name: FOOD_CATEGORIES[i],
          sortOrder: i,
          isActive: true,
        });
        addedCats++;
      }
    }
    if (addedCats > 0) {
      console.log(`Auto-seeded ${addedCats} missing food categories`);
    }
  } catch (error) {
    console.error("Failed to auto-seed categories:", error);
  }

  try {
    const existingItems = await db.select().from(menuItems);
    const existingNames = new Set(existingItems.map(item => item.name));
    const allItems = [...PRICED_FOOD_ITEMS, ...UNPRICED_FOOD_ITEMS];
    let addedItems = 0;
    for (let i = 0; i < allItems.length; i++) {
      const item = allItems[i];
      if (!existingNames.has(item.name)) {
        await db.insert(menuItems).values({
          name: item.name,
          description: item.description || null,
          category: item.category,
          priceOptions: item.priceOptions,
          isPriceOnRequest: item.isPriceOnRequest,
          isAvailable: true,
          sortOrder: existingItems.length + addedItems,
        });
        addedItems++;
      }
    }
    if (addedItems > 0) {
      console.log(`Auto-seeded ${addedItems} missing menu items`);
    }
  } catch (error) {
    console.error("Failed to auto-seed menu items:", error);
  }
}
