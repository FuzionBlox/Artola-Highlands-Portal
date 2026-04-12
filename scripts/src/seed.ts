import { db, ownersTable } from "@workspace/db";
import bcrypt from "bcryptjs";

const hash = await bcrypt.hash("admin123!", 12);
const result = await db.insert(ownersTable).values({
  name: "Admin User",
  email: "admin@artola.com",
  passwordHash: hash,
  isAdmin: true,
  language: "en",
  country: "CR",
}).onConflictDoNothing().returning();

if (result.length > 0) {
  console.log("Seeded admin id:", result[0]!.id);
} else {
  console.log("Admin already exists");
}
process.exit(0);
