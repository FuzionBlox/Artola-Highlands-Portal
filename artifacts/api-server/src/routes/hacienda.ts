import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, invoicesTable } from "@workspace/db";
import { authenticate, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

router.post("/hacienda/invoice/send", authenticate, requireAdmin, async (req, res): Promise<void> => {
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

  const fakeClave = `506${Date.now()}`;
  const fakeXmlUrl = `https://cdn.hacienda.go.cr/fe/${fakeClave}.xml`;
  const fakePdfUrl = `https://cdn.hacienda.go.cr/fe/${fakeClave}.pdf`;

  await db.update(invoicesTable).set({
    haciendaClave: fakeClave,
    haciendaXmlUrl: fakeXmlUrl,
    haciendaPdfUrl: fakePdfUrl,
  }).where(eq(invoicesTable.id, invoice_id));

  req.log.info({ invoiceId: invoice_id, clave: fakeClave }, "Invoice sent to Hacienda (stub)");

  res.json({
    status: "accepted",
    clave: fakeClave,
    xml_url: fakeXmlUrl,
    pdf_url: fakePdfUrl,
  });
});

export default router;
