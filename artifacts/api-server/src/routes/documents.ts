import { Router, type IRouter } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { desc } from "drizzle-orm";
import { db, documentsTable } from "@workspace/db";
import { authenticate, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    cb(null, `${unique}-${file.originalname}`);
  },
});

const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

router.get("/documents", authenticate, async (_req, res): Promise<void> => {
  const docs = await db.select().from(documentsTable).orderBy(desc(documentsTable.date));
  res.json(docs.map((d) => ({
    id: d.id,
    type: d.type,
    title: d.title,
    date: d.date,
    language: d.language,
    file_url: d.fileUrl,
  })));
});

router.post("/documents", authenticate, requireAdmin, upload.single("file"), async (req, res): Promise<void> => {
  const { type, title, date, language } = req.body as {
    type?: string;
    title?: string;
    date?: string;
    language?: string;
  };

  if (!type || !title || !date || !language) {
    res.status(400).json({ error: true, message: "type, title, date, and language are required", code: "VALIDATION_ERROR" });
    return;
  }

  if (!req.file) {
    res.status(400).json({ error: true, message: "file is required", code: "VALIDATION_ERROR" });
    return;
  }

  const fileUrl = `/api/uploads/${req.file.filename}`;
  const [doc] = await db
    .insert(documentsTable)
    .values({
      type: type as "minutes" | "budget" | "report",
      title,
      date,
      language,
      fileUrl,
    })
    .returning();

  req.log.info({ docId: doc.id }, "Document uploaded");
  res.status(201).json({
    id: doc.id,
    type: doc.type,
    title: doc.title,
    date: doc.date,
    language: doc.language,
    file_url: doc.fileUrl,
  });
});

export default router;
