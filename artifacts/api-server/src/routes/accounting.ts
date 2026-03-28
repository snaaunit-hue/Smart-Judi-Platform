import { Router, type IRouter } from "express";
import { db, accountingTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

router.get("/cases/:caseId", requireAuth, async (req, res) => {
  try {
    const caseId = parseInt(req.params["caseId"]!);
    const records = await db.select().from(accountingTable)
      .where(eq(accountingTable.caseId, caseId))
      .orderBy(desc(accountingTable.createdAt));
    res.json(records);
  } catch (err) {
    req.log.error({ err }, "List accounting error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.post("/cases/:caseId", requireAuth, async (req, res) => {
  try {
    const caseId = parseInt(req.params["caseId"]!);
    const userId = (req as any).userId as number;
    const { type, amount, currency = "YER", description, recordDate } = req.body as any;

    if (!type || !amount || !description) {
      res.status(400).json({ error: "validation", message: "النوع والمبلغ والوصف مطلوبة" });
      return;
    }

    const [record] = await db.insert(accountingTable).values({
      caseId, userId, type, amount: String(amount), currency, description, recordDate
    }).returning();

    res.status(201).json(record);
  } catch (err) {
    req.log.error({ err }, "Add accounting error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

export default router;
