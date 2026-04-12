import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, feeSchedulesTable, extraordinaryFeesTable } from "@workspace/db";
import { authenticate, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

async function buildFeeSchedule(year: number) {
  const [schedule] = await db.select().from(feeSchedulesTable).where(eq(feeSchedulesTable.year, year));
  const extraordinary = await db
    .select()
    .from(extraordinaryFeesTable)
    .where(eq(extraordinaryFeesTable.year, year));

  return {
    year,
    ordinary: {
      house: schedule ? parseFloat(schedule.ordinaryHouse) : 0,
      vacant: schedule ? parseFloat(schedule.ordinaryVacant) : 0,
    },
    extraordinary: extraordinary.map((e) => ({
      id: e.id,
      name: e.name,
      amount: parseFloat(e.amount),
    })),
  };
}

router.get("/fees", authenticate, async (req, res): Promise<void> => {
  const currentYear = new Date().getFullYear();
  const [latest] = await db
    .select()
    .from(feeSchedulesTable)
    .orderBy(desc(feeSchedulesTable.year))
    .limit(1);
  const year = latest?.year ?? currentYear;
  const result = await buildFeeSchedule(year);
  res.json(result);
});

router.post("/fees", authenticate, requireAdmin, async (req, res): Promise<void> => {
  const { year, ordinary_house, ordinary_vacant } = req.body as {
    year?: number;
    ordinary_house?: number;
    ordinary_vacant?: number;
  };

  if (!year || ordinary_house == null || ordinary_vacant == null) {
    res.status(400).json({ error: true, message: "year, ordinary_house, and ordinary_vacant are required", code: "VALIDATION_ERROR" });
    return;
  }

  await db
    .insert(feeSchedulesTable)
    .values({ year, ordinaryHouse: String(ordinary_house), ordinaryVacant: String(ordinary_vacant) })
    .onConflictDoUpdate({
      target: feeSchedulesTable.year,
      set: { ordinaryHouse: String(ordinary_house), ordinaryVacant: String(ordinary_vacant) },
    });

  const result = await buildFeeSchedule(year);
  res.json(result);
});

export default router;
