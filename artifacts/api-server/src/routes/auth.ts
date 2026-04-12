import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, ownersTable } from "@workspace/db";
import { authenticate, requireAdmin, signToken } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.post("/auth/register", authenticate, requireAdmin, async (req, res): Promise<void> => {
  const { name, email, password, language, country } = req.body as {
    name?: string;
    email?: string;
    password?: string;
    language?: string;
    country?: string;
  };

  if (!name || !email || !password) {
    res.status(400).json({ error: true, message: "name, email, and password are required", code: "VALIDATION_ERROR" });
    return;
  }

  const existing = await db.select().from(ownersTable).where(eq(ownersTable.email, email));
  if (existing.length > 0) {
    res.status(400).json({ error: true, message: "Email already registered", code: "EMAIL_EXISTS" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const [owner] = await db
    .insert(ownersTable)
    .values({ name, email, passwordHash, language: language ?? null, country: country ?? null })
    .returning();

  const token = signToken({ ownerId: owner.id, isAdmin: owner.isAdmin });

  req.log.info({ ownerId: owner.id }, "Owner registered");
  res.status(201).json({ id: owner.id, email: owner.email, token });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ error: true, message: "email and password are required", code: "VALIDATION_ERROR" });
    return;
  }

  const [owner] = await db.select().from(ownersTable).where(eq(ownersTable.email, email));
  if (!owner) {
    res.status(401).json({ error: true, message: "Invalid credentials", code: "AUTH_FAILED" });
    return;
  }

  const valid = await bcrypt.compare(password, owner.passwordHash);
  if (!valid) {
    res.status(401).json({ error: true, message: "Invalid credentials", code: "AUTH_FAILED" });
    return;
  }

  const token = signToken({ ownerId: owner.id, isAdmin: owner.isAdmin });
  req.log.info({ ownerId: owner.id }, "Owner logged in");

  res.json({
    token,
    owner: {
      id: owner.id,
      name: owner.name,
      language: owner.language,
    },
  });
});

export default router;
