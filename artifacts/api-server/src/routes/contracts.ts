import { Router, type IRouter } from "express";
import { db, contractsTable, contractTemplatesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

router.get("/templates", async (_req, res) => {
  try {
    const templates = await db.select().from(contractTemplatesTable);
    res.json(templates);
  } catch (err) {
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.get("/", requireAuth, async (req, res) => {
  try {
    const { type } = req.query as Record<string, string>;
    const userId = (req as any).userId as number;

    let contracts;
    if (type) {
      contracts = await db.select().from(contractsTable)
        .where(eq(contractsTable.userId, userId))
        .orderBy(desc(contractsTable.createdAt));
    } else {
      contracts = await db.select().from(contractsTable)
        .where(eq(contractsTable.userId, userId))
        .orderBy(desc(contractsTable.createdAt));
    }

    res.json(contracts);
  } catch (err) {
    req.log.error({ err }, "List contracts error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as number;
    const { templateId, type, titleAr, content, parties, contractDate } = req.body as any;

    if (!type || !titleAr || !content) {
      res.status(400).json({ error: "validation", message: "النوع والعنوان والمحتوى مطلوبة" });
      return;
    }

    const [contract] = await db.insert(contractsTable).values({
      userId, templateId, type, titleAr, content, parties, contractDate
    }).returning();

    res.status(201).json(contract);
  } catch (err) {
    req.log.error({ err }, "Create contract error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const contractId = parseInt(req.params["id"]!);
    const [contract] = await db.select().from(contractsTable)
      .where(eq(contractsTable.id, contractId)).limit(1);
    if (!contract) {
      res.status(404).json({ error: "not_found", message: "العقد غير موجود" });
      return;
    }
    res.json(contract);
  } catch (err) {
    req.log.error({ err }, "Get contract error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

export default router;
