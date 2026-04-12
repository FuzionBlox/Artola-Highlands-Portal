import { db, ownersTable, lotsTable, feeSchedulesTable, extraordinaryFeesTable, projectsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./logger";

export async function seedIfEmpty() {
  const existing = await db.select().from(ownersTable).limit(1);
  if (existing.length > 0) {
    logger.info("Database already has data — skipping seed");
    return;
  }

  logger.info("Empty database detected — seeding initial data");

  const [admin, maria] = await db
    .insert(ownersTable)
    .values([
      {
        name: "Admin User",
        email: "admin@artola.com",
        passwordHash: "$2b$12$Aa6gsauJ7HJhoZkdEjyhKOpGNv9a6hgqbLvbPlXBBlQSWXigN2xEi",
        isAdmin: true,
        language: "en",
        country: "CR",
      },
      {
        name: "Maria Garcia",
        email: "maria@artola.com",
        passwordHash: "$2b$12$Aa6gsauJ7HJhoZkdEjyhKOpGNv9a6hgqbLvbPlXBBlQSWXigN2xEi",
        isAdmin: false,
        language: "es",
        country: "CR",
      },
    ])
    .returning();

  await db.insert(lotsTable).values([
    { ownerId: admin.id, lotNumber: 36, status: "house" },
    { ownerId: admin.id, lotNumber: 37, status: "vacant" },
    { ownerId: maria.id, lotNumber: 12, status: "house" },
  ]);

  await db.insert(feeSchedulesTable).values({
    year: 2025,
    ordinaryHouse: "120.00",
    ordinaryVacant: "60.00",
  });

  await db.insert(extraordinaryFeesTable).values([
    { year: 2025, name: "Road Repair Fund", amount: "150.00" },
    { year: 2025, name: "Emergency Reserve", amount: "75.00" },
  ]);

  await db.insert(projectsTable).values([
    {
      name: "Road Maintenance 2025",
      status: "in_progress",
      budget: "5000.00",
      spent: "3200.00",
      updates: [
        { date: "2025-03-01", text: "Drainage completed" },
        { date: "2025-04-05", text: "Repaving section A started" },
      ],
    },
    {
      name: "Gate Security System",
      status: "planned",
      budget: "12000.00",
      spent: "0.00",
      updates: [],
    },
    {
      name: "Water System Upgrade",
      status: "completed",
      budget: "8500.00",
      spent: "8200.00",
      updates: [
        { date: "2025-01-10", text: "Pipes replaced" },
        { date: "2025-02-20", text: "System tested and approved" },
      ],
    },
    {
      name: "Common Area Landscaping",
      status: "in_progress",
      budget: "3200.00",
      spent: "1100.00",
      updates: [{ date: "2025-03-15", text: "Palm trees planted" }],
    },
  ]);

  logger.info("Seed complete: 2 owners, 3 lots, 1 fee schedule, 2 extraordinary fees, 4 projects");
}
