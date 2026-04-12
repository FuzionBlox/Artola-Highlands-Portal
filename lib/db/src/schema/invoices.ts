import { pgTable, text, serial, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { ownersTable } from "./owners";
import { lotsTable } from "./lots";

export const invoicesTable = pgTable("invoices", {
  id: serial("id").primaryKey(),
  ownerId: integer("owner_id").notNull().references(() => ownersTable.id),
  lotId: integer("lot_id").notNull().references(() => lotsTable.id),
  period: text("period").notNull(),
  type: text("type", { enum: ["ordinary", "extraordinary"] }).notNull().default("ordinary"),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  iva: numeric("iva", { precision: 10, scale: 2 }).notNull().default("0"),
  status: text("status", { enum: ["unpaid", "paid", "overdue"] }).notNull().default("unpaid"),
  quickbooksId: text("quickbooks_id"),
  haciendaClave: text("hacienda_clave"),
  haciendaXmlUrl: text("hacienda_xml_url"),
  haciendaPdfUrl: text("hacienda_pdf_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertInvoiceSchema = createInsertSchema(invoicesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoicesTable.$inferSelect;
