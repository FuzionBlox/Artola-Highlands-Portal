import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, paymentsTable } from "@workspace/db";
import { authenticate } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/payments", authenticate, async (req, res): Promise<void> => {
  const ownerId = req.owner!.ownerId;
  const payments = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.ownerId, ownerId))
    .orderBy(desc(paymentsTable.paidAt));

  res.json(payments.map((p) => ({
    id: p.id,
    invoice_id: p.invoiceId,
    owner_id: p.ownerId,
    amount: parseFloat(p.amount),
    method: p.method,
    reference: p.reference ?? null,
    paid_at: p.paidAt,
  })));
});

router.post("/payments/quickbooks/webhook", async (req, res): Promise<void> => {
  req.log.info({ body: req.body }, "QuickBooks webhook received");
  res.json({ received: true });
});

export default router;
