import { Router, type IRouter } from "express";
import { db, realEstateTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as number;
    const records = await db.select().from(realEstateTable)
      .where(eq(realEstateTable.userId, userId))
      .orderBy(desc(realEstateTable.createdAt));
    res.json(records);
  } catch (err) {
    req.log.error({ err }, "List real estate error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as number;
    const data = req.body as any;

    if (!data.propertyTitle || !data.propertyType || !data.location) {
      res.status(400).json({ error: "validation", message: "عنوان العقار والنوع والموقع مطلوبة" });
      return;
    }

    const [record] = await db.insert(realEstateTable).values({ ...data, userId }).returning();
    res.status(201).json(record);
  } catch (err) {
    req.log.error({ err }, "Create real estate error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

export default router;
