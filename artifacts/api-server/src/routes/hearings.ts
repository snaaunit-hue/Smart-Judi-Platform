import { Router, type IRouter } from "express";
import { db, hearingsTable, casesTable } from "@workspace/db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const { from, to } = req.query as Record<string, string>;

    let conditions: any[] = [];
    if (from) conditions.push(gte(hearingsTable.scheduledDate, from));
    if (to) conditions.push(lte(hearingsTable.scheduledDate, to));

    let hearings;
    if (conditions.length > 0) {
      hearings = await db.select({
        id: hearingsTable.id,
        caseId: hearingsTable.caseId,
        caseTitle: casesTable.title,
        scheduledDate: hearingsTable.scheduledDate,
        scheduledDateHijri: hearingsTable.scheduledDateHijri,
        location: hearingsTable.location,
        status: hearingsTable.status,
        notes: hearingsTable.notes,
        outcome: hearingsTable.outcome,
        createdAt: hearingsTable.createdAt,
      })
      .from(hearingsTable)
      .leftJoin(casesTable, eq(hearingsTable.caseId, casesTable.id))
      .where(and(...conditions))
      .orderBy(hearingsTable.scheduledDate);
    } else {
      hearings = await db.select({
        id: hearingsTable.id,
        caseId: hearingsTable.caseId,
        caseTitle: casesTable.title,
        scheduledDate: hearingsTable.scheduledDate,
        scheduledDateHijri: hearingsTable.scheduledDateHijri,
        location: hearingsTable.location,
        status: hearingsTable.status,
        notes: hearingsTable.notes,
        outcome: hearingsTable.outcome,
        createdAt: hearingsTable.createdAt,
      })
      .from(hearingsTable)
      .leftJoin(casesTable, eq(hearingsTable.caseId, casesTable.id))
      .orderBy(hearingsTable.scheduledDate);
    }

    res.json(hearings);
  } catch (err) {
    req.log.error({ err }, "List hearings error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

export default router;
