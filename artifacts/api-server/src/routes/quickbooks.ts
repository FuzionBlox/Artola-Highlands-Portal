import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, invoicesTable, paymentsTable } from "@workspace/db";
import { authenticate } from "../middlewares/auth";

const router: IRouter = Router();

router.post("/quickbooks/invoice/create", authenticate, async (req, res): Promise<void> => {
  const { invoice_id } = req.body as { invoice_id?: number };
  if (!invoice_id) {
    res.status(400).json({ error: true, message: "invoice_id is required", code: "VALIDATION_ERROR" });
    return;
  }

  const [invoice] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, invoice_id));
  if (!invoice) {
    res.status(404).json({ error: true, message: "Invoice not found", code: "NOT_FOUND" });
    return;
  }

  const qbId = `QB-INV-${invoice_id}-${Date.now()}`;

  await db.update(invoicesTable).set({ quickbooksId: qbId }).where(eq(invoicesTable.id, invoice_id));

  req.log.info({ invoiceId: invoice_id, qbId }, "Invoice pushed to QuickBooks (stub)");

  res.json({
    quickbooks_id: qbId,
    status: "created",
  });
});

router.post("/quickbooks/payment/create", authenticate, async (req, res): Promise<void> => {
  const { payment_id } = req.body as { payment_id?: number };
  if (!payment_id) {
    res.status(400).json({ error: true, message: "payment_id is required", code: "VALIDATION_ERROR" });
    return;
  }

  const [payment] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, payment_id));
  if (!payment) {
    res.status(404).json({ error: true, message: "Payment not found", code: "NOT_FOUND" });
    return;
  }

  const qbId = `QB-PAY-${payment_id}-${Date.now()}`;

  req.log.info({ paymentId: payment_id, qbId }, "Payment pushed to QuickBooks (stub)");

  res.json({
    quickbooks_id: qbId,
    status: "created",
  });
});

export default router;
