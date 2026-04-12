import { Router, type IRouter } from "express";
import { desc } from "drizzle-orm";
import { db, projectsTable } from "@workspace/db";
import { authenticate, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

type ProjectUpdate = { date: string; text: string };

function formatProject(p: typeof projectsTable.$inferSelect) {
  return {
    id: p.id,
    name: p.name,
    status: p.status,
    budget: parseFloat(p.budget),
    spent: parseFloat(p.spent),
    updates: (p.updates as ProjectUpdate[]) ?? [],
  };
}

router.get("/projects", authenticate, async (_req, res): Promise<void> => {
  const projects = await db.select().from(projectsTable).orderBy(desc(projectsTable.createdAt));
  res.json(projects.map(formatProject));
});

router.post("/projects", authenticate, requireAdmin, async (req, res): Promise<void> => {
  const { name, status, budget, spent } = req.body as {
    name?: string;
    status?: string;
    budget?: number;
    spent?: number;
  };

  if (!name || !status || budget == null) {
    res.status(400).json({ error: true, message: "name, status, and budget are required", code: "VALIDATION_ERROR" });
    return;
  }

  const [project] = await db
    .insert(projectsTable)
    .values({
      name,
      status: status as "planned" | "in_progress" | "completed" | "on_hold",
      budget: String(budget),
      spent: String(spent ?? 0),
    })
    .returning();

  req.log.info({ projectId: project.id }, "Project created");
  res.status(201).json(formatProject(project));
});

export default router;
