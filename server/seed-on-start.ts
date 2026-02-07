import bcrypt from "bcrypt";
import { db } from "./db";
import { admins } from "@shared/schema";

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
      console.log("Auto-seeded super_admin: admin@nielskitchen.com");
    }
  } catch (error) {
    console.error("Failed to auto-seed super admin:", error);
  }
}
