import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, ownersTable, lotsTable } from "@workspace/db";
import { authenticate, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

async function getOwnerWithLots(ownerId: number) {
  const [owner] = await db.select().from(ownersTable).where(eq(ownersTable.id, ownerId));
  if (!owner) return null;
  const lots = await db.select().from(lotsTable).where(eq(lotsTable.ownerId, ownerId));
  return {
    id: owner.id,
    name: owner.name,
    email: owner.email,
    lots: lots.map((l) => ({
      id: l.id,
      lot_number: l.lotNumber,
      status: l.status,
    })),
  };
}

router.get("/owners/me", authenticate, async (req, res): Promise<void> => {
  const ownerId = req.owner!.ownerId;
  const result = await getOwnerWithLots(ownerId);
  if (!result) {
    res.status(404).json({ error: true, message: "Owner not found", code: "NOT_FOUND" });
    return;
  }
  res.json(result);
});

router.get("/owners/:id", authenticate, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: true, message: "Invalid owner id", code: "VALIDATION_ERROR" });
    return;
  }
  const result = await getOwnerWithLots(id);
  if (!result) {
    res.status(404).json({ error: true, message: "Owner not found", code: "NOT_FOUND" });
    return;
  }
  res.json(result);
});

router.post("/owners/:id/lots", authenticate, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const ownerId = parseInt(raw, 10);
  if (isNaN(ownerId)) {
    res.status(400).json({ error: true, message: "Invalid owner id", code: "VALIDATION_ERROR" });
    return;
  }

  const { lot_number, status } = req.body as { lot_number?: number; status?: string };
  if (!lot_number || !status) {
    res.status(400).json({ error: true, message: "lot_number and status are required", code: "VALIDATION_ERROR" });
    return;
  }

  const [owner] = await db.select().from(ownersTable).where(eq(ownersTable.id, ownerId));
  if (!owner) {
    res.status(404).json({ error: true, message: "Owner not found", code: "NOT_FOUND" });
    return;
  }

  const [lot] = await db
    .insert(lotsTable)
    .values({ ownerId, lotNumber: lot_number, status: status as "vacant" | "house" })
    .returning();

  res.status(201).json({
    id: lot.id,
    lot_number: lot.lotNumber,
    status: lot.status,
  });
});

export default router;
