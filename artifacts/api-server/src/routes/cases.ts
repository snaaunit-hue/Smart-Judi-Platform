import { Router, type IRouter } from "express";
import { db, casesTable, partiesTable, hearingsTable } from "@workspace/db";
import { eq, desc, and, sql } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

function generateCaseNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(Math.random() * 100000).toString().padStart(5, "0");
  return `QD-${year}-${rand}`;
}

router.get("/", requireAuth, async (req, res) => {
  try {
    const { status, page = "1", limit = "20" } = req.query as Record<string, string>;
    const userId = (req as any).userId as number;
    const userRole = (req as any).userRole as string;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    let query = db.select().from(casesTable);
    
    if (status) {
      query = query.where(eq(casesTable.status, status as any)) as any;
    }
    
    if (userRole === "lawyer") {
      const conditions = [eq(casesTable.lawyerId, userId)];
      if (status) conditions.push(eq(casesTable.status, status as any));
      query = db.select().from(casesTable).where(
        conditions.length === 1 ? conditions[0]! : and(...conditions)
      ) as any;
    }

    const cases = await query.orderBy(desc(casesTable.createdAt)).limit(parseInt(limit)).offset(offset);
    
    const totalResult = await db.select({ count: sql<number>`count(*)` }).from(casesTable);
    const total = Number(totalResult[0]?.count ?? 0);

    res.json({ cases, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    req.log.error({ err }, "List cases error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as number;
    const { title, description, caseType, court, courtLevel, filingDate } = req.body as any;

    if (!title || !caseType) {
      res.status(400).json({ error: "validation", message: "العنوان ونوع القضية مطلوبان" });
      return;
    }

    const [newCase] = await db.insert(casesTable).values({
      caseNumber: generateCaseNumber(),
      title, description, caseType, court, courtLevel, filingDate,
      lawyerId: userId,
    }).returning();

    res.status(201).json(newCase);
  } catch (err) {
    req.log.error({ err }, "Create case error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const caseId = parseInt(req.params["id"]!);
    const [caseData] = await db.select().from(casesTable).where(eq(casesTable.id, caseId)).limit(1);
    if (!caseData) {
      res.status(404).json({ error: "not_found", message: "القضية غير موجودة" });
      return;
    }

    const parties = await db.select().from(partiesTable).where(eq(partiesTable.caseId, caseId));
    const hearings = await db.select().from(hearingsTable)
      .where(eq(hearingsTable.caseId, caseId))
      .orderBy(desc(hearingsTable.scheduledDate));

    const nextHearing = hearings.find(h => h.status === "scheduled") || null;
    res.json({ ...caseData, parties, nextHearing });
  } catch (err) {
    req.log.error({ err }, "Get case error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const caseId = parseInt(req.params["id"]!);
    const { title, description, status, court, courtLevel, judgment, judgmentDate } = req.body as any;

    const [updated] = await db.update(casesTable)
      .set({ title, description, status, court, courtLevel, judgment, judgmentDate, updatedAt: new Date() })
      .where(eq(casesTable.id, caseId))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "not_found", message: "القضية غير موجودة" });
      return;
    }
    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Update case error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.get("/:id/parties", requireAuth, async (req, res) => {
  try {
    const caseId = parseInt(req.params["id"]!);
    const parties = await db.select().from(partiesTable).where(eq(partiesTable.caseId, caseId));
    res.json(parties);
  } catch (err) {
    req.log.error({ err }, "Get parties error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.post("/:id/parties", requireAuth, async (req, res) => {
  try {
    const caseId = parseInt(req.params["id"]!);
    const { name, role, nationalId, phone, address, linkedUserId } = req.body as any;

    if (!name || !role) {
      res.status(400).json({ error: "validation", message: "الاسم والدور مطلوبان" });
      return;
    }

    const [party] = await db.insert(partiesTable).values({
      caseId, name, role, nationalId, phone, address, linkedUserId
    }).returning();

    res.status(201).json(party);
  } catch (err) {
    req.log.error({ err }, "Add party error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.get("/:id/hearings", requireAuth, async (req, res) => {
  try {
    const caseId = parseInt(req.params["id"]!);
    const hearings = await db.select().from(hearingsTable)
      .where(eq(hearingsTable.caseId, caseId))
      .orderBy(desc(hearingsTable.scheduledDate));
    res.json(hearings);
  } catch (err) {
    req.log.error({ err }, "Get hearings error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.post("/:id/hearings", requireAuth, async (req, res) => {
  try {
    const caseId = parseInt(req.params["id"]!);
    const { scheduledDate, scheduledDateHijri, location, notes } = req.body as any;

    if (!scheduledDate) {
      res.status(400).json({ error: "validation", message: "تاريخ الجلسة مطلوب" });
      return;
    }

    const [hearing] = await db.insert(hearingsTable).values({
      caseId, scheduledDate, scheduledDateHijri, location, notes
    }).returning();

    res.status(201).json(hearing);
  } catch (err) {
    req.log.error({ err }, "Add hearing error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

export default router;
