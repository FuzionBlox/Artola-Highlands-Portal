import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, invoicesTable, ownersTable } from "@workspace/db";
import { authenticate, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

const INTEREST_RATE = 0.025;

async function computeDelinquency(ownerId: number) {
  const unpaid = await db
    .select()
    .from(invoicesTable)
    .where(and(eq(invoicesTable.ownerId, ownerId), eq(invoicesTable.status, "unpaid")));

  const totalDue = unpaid.reduce((sum, inv) => sum + parseFloat(inv.amount) + parseFloat(inv.iva), 0);
  const interest = parseFloat((totalDue * INTEREST_RATE).toFixed(2));
  const status = unpaid.length > 0 ? "delinquent" : "current";

  return {
    owner_id: ownerId,
    total_due: parseFloat(totalDue.toFixed(2)),
    invoices_unpaid: unpaid.length,
    interest,
    status,
  };
}

router.get("/delinquency", authenticate, async (req, res): Promise<void> => {
  const ownerId = req.owner!.ownerId;
  const result = await computeDelinquency(ownerId);
  res.json(result);
});

router.get("/admin/delinquency", authenticate, requireAdmin, async (_req, res): Promise<void> => {
  const owners = await db.select().from(ownersTable);
  const results = await Promise.all(
    owners.map(async (owner) => {
      const d = await computeDelinquency(owner.id);
      return { ...d, owner_name: owner.name };
    }),
  );
  res.json(results.filter((r) => r.status === "delinquent"));
});

export default router;
