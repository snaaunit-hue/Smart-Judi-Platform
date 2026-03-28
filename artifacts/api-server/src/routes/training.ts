import { Router, type IRouter } from "express";
import { db, trainingMaterialsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/materials", async (req, res) => {
  try {
    const { category } = req.query as Record<string, string>;

    let materials;
    if (category) {
      materials = await db.select().from(trainingMaterialsTable)
        .where(eq(trainingMaterialsTable.category, category));
    } else {
      materials = await db.select().from(trainingMaterialsTable);
    }

    res.json(materials);
  } catch (err) {
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

export default router;
