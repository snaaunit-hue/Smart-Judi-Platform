import { Router, type IRouter } from "express";
import { db, governoratesTable, districtsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (_req, res) => {
  try {
    const governorates = await db.select().from(governoratesTable).orderBy(governoratesTable.id);
    res.json(governorates);
  } catch (err) {
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.get("/:id/districts", async (req, res) => {
  try {
    const govId = parseInt(req.params["id"]!);
    const districts = await db.select().from(districtsTable)
      .where(eq(districtsTable.governorateId, govId))
      .orderBy(districtsTable.nameAr);
    res.json(districts);
  } catch (err) {
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

export default router;
