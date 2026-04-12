import { pgTable, text, serial, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const feeSchedulesTable = pgTable("fee_schedules", {
  id: serial("id").primaryKey(),
  year: integer("year").notNull().unique(),
  ordinaryHouse: numeric("ordinary_house", { precision: 10, scale: 2 }).notNull(),
  ordinaryVacant: numeric("ordinary_vacant", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const extraordinaryFeesTable = pgTable("extraordinary_fees", {
  id: serial("id").primaryKey(),
  year: integer("year").notNull(),
  name: text("name").notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertFeeScheduleSchema = createInsertSchema(feeSchedulesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFeeSchedule = z.infer<typeof insertFeeScheduleSchema>;
export type FeeSchedule = typeof feeSchedulesTable.$inferSelect;

export const insertExtraordinaryFeeSchema = createInsertSchema(extraordinaryFeesTable).omit({ id: true, createdAt: true });
export type InsertExtraordinaryFee = z.infer<typeof insertExtraordinaryFeeSchema>;
export type ExtraordinaryFee = typeof extraordinaryFeesTable.$inferSelect;
