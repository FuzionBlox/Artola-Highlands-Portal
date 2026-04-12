import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, invoicesTable, lotsTable, paymentsTable, feeSchedulesTable } from "@workspace/db";
import { authenticate, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

const IVA_RATE = 0.13;

function formatInvoice(inv: typeof invoicesTable.$inferSelect) {
  return {
    id: inv.id,
    owner_id: inv.ownerId,
    lot_id: inv.lotId,
    period: inv.period,
    amount: parseFloat(inv.amount),
    iva: parseFloat(inv.iva),
    status: inv.status,
    quickbooks_id: inv.quickbooksId ?? null,
    hacienda: {
      clave: inv.haciendaClave ?? null,
      xml_url: inv.haciendaXmlUrl ?? null,
      pdf_url: inv.haciendaPdfUrl ?? null,
    },
  };
}

router.post("/invoices/generate", authenticate, requireAdmin, async (req, res): Promise<void> => {
  const { period, type } = req.body as { period?: string; type?: string };
  if (!period || !type) {
    res.status(400).json({ error: true, message: "period and type are required", code: "VALIDATION_ERROR" });
    return;
  }

  const year = parseInt(period.split("-")[0], 10);
  const [schedule] = await db.select().from(feeSchedulesTable).where(eq(feeSchedulesTable.year, year));

  if (!schedule) {
    res.status(400).json({ error: true, message: `No fee schedule found for year ${year}`, code: "NO_FEE_SCHEDULE" });
    return;
  }

  const lots = await db.select().from(lotsTable);
  let created = 0;

  for (const lot of lots) {
    const existing = await db
      .select()
      .from(invoicesTable)
      .where(and(eq(invoicesTable.lotId, lot.id), eq(invoicesTable.period, period)));

    if (existing.length > 0) continue;

    const baseAmount = lot.status === "house"
      ? parseFloat(schedule.ordinaryHouse)
      : parseFloat(schedule.ordinaryVacant);
    const iva = parseFloat((baseAmount * IVA_RATE).toFixed(2));

    await db.insert(invoicesTable).values({
      ownerId: lot.ownerId,
      lotId: lot.id,
      period,
      type: type as "ordinary" | "extraordinary",
      amount: String(baseAmount),
      iva: String(iva),
      status: "unpaid",
    });
    created++;
  }

  req.log.info({ period, type, created }, "Invoices generated");
  res.json({ created, period });
});

router.get("/invoices", authenticate, async (req, res): Promise<void> => {
  const ownerId = req.owner!.ownerId;
  const invoices = await db
    .select()
    .from(invoicesTable)
    .where(eq(invoicesTable.ownerId, ownerId))
    .orderBy(desc(invoicesTable.createdAt));
  res.json(invoices.map(formatInvoice));
});

router.get("/invoices/:id", authenticate, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: true, message: "Invalid invoice id", code: "VALIDATION_ERROR" });
    return;
  }

  const [invoice] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, id));
  if (!invoice) {
    res.status(404).json({ error: true, message: "Invoice not found", code: "NOT_FOUND" });
    return;
  }

  if (!req.owner!.isAdmin && invoice.ownerId !== req.owner!.ownerId) {
    res.status(403).json({ error: true, message: "Access denied", code: "FORBIDDEN" });
    return;
  }

  res.json(formatInvoice(invoice));
});

router.post("/invoices/:id/pay", authenticate, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: true, message: "Invalid invoice id", code: "VALIDATION_ERROR" });
    return;
  }

  const [invoice] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, id));
  if (!invoice) {
    res.status(404).json({ error: true, message: "Invoice not found", code: "NOT_FOUND" });
    return;
  }

  if (!req.owner!.isAdmin && invoice.ownerId !== req.owner!.ownerId) {
    res.status(403).json({ error: true, message: "Access denied", code: "FORBIDDEN" });
    return;
  }

  const { amount, method, reference } = req.body as { amount?: number; method?: string; reference?: string };
  if (!amount || !method) {
    res.status(400).json({ error: true, message: "amount and method are required", code: "VALIDATION_ERROR" });
    return;
  }

  const [payment] = await db.insert(paymentsTable).values({
    invoiceId: id,
    ownerId: invoice.ownerId,
    amount: String(amount),
    method,
    reference: reference ?? null,
  }).returning();

  await db.update(invoicesTable).set({ status: "paid" }).where(eq(invoicesTable.id, id));

  req.log.info({ invoiceId: id, paymentId: payment.id }, "Invoice payment recorded");

  res.json({
    id: payment.id,
    invoice_id: payment.invoiceId,
    owner_id: payment.ownerId,
    amount: parseFloat(payment.amount),
    method: payment.method,
    reference: payment.reference ?? null,
    paid_at: payment.paidAt,
  });
});

export default router;
