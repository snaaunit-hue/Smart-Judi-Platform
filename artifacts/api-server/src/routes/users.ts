import { Router, type IRouter } from "express";
import { db, usersTable, casesTable, hearingsTable, contractsTable } from "@workspace/db";
import { eq, desc, gte, sql, and } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

router.get("/directory", async (req, res) => {
  try {
    const { governorateId, specialization, search } = req.query as Record<string, string>;

    let users = await db.select({
      id: usersTable.id,
      fullName: usersTable.fullName,
      role: usersTable.role,
      licenseNumber: usersTable.licenseNumber,
      phone: usersTable.phone,
      specialization: usersTable.specialization,
      bio: usersTable.bio,
      governorateId: usersTable.governorateId,
      districtId: usersTable.districtId,
    }).from(usersTable)
    .where(
      and(
        eq(usersTable.isActive, true),
        sql`${usersTable.role} IN ('lawyer', 'sharia_secretary')`
      )
    )
    .limit(50);

    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.get("/", requireAuth, async (req, res) => {
  try {
    const { role, page = "1", limit = "20" } = req.query as Record<string, string>;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let users;
    if (role) {
      users = await db.select({
        id: usersTable.id, fullName: usersTable.fullName, email: usersTable.email,
        role: usersTable.role, phone: usersTable.phone, licenseNumber: usersTable.licenseNumber,
        governorateId: usersTable.governorateId, districtId: usersTable.districtId,
        specialization: usersTable.specialization, bio: usersTable.bio,
        isActive: usersTable.isActive, createdAt: usersTable.createdAt,
      }).from(usersTable)
      .where(eq(usersTable.role, role as any))
      .limit(parseInt(limit)).offset(offset);
    } else {
      users = await db.select({
        id: usersTable.id, fullName: usersTable.fullName, email: usersTable.email,
        role: usersTable.role, phone: usersTable.phone, licenseNumber: usersTable.licenseNumber,
        governorateId: usersTable.governorateId, districtId: usersTable.districtId,
        specialization: usersTable.specialization, bio: usersTable.bio,
        isActive: usersTable.isActive, createdAt: usersTable.createdAt,
      }).from(usersTable)
      .limit(parseInt(limit)).offset(offset);
    }

    const totalResult = await db.select({ count: sql<number>`count(*)` }).from(usersTable);
    const total = Number(totalResult[0]?.count ?? 0);
    res.json({ users, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.get("/dashboard/stats", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as number;
    const userRole = (req as any).userRole as string;

    const caseCondition = userRole === "lawyer" ? eq(casesTable.lawyerId, userId) : undefined;

    const [casesResult] = await db.select({ count: sql<number>`count(*)` })
      .from(casesTable)
      .where(caseCondition);

    const [activeResult] = await db.select({ count: sql<number>`count(*)` })
      .from(casesTable)
      .where(
        caseCondition
          ? and(caseCondition, eq(casesTable.status, "open"))
          : eq(casesTable.status, "open")
      );

    const today = new Date().toISOString().split("T")[0]!;
    const [hearingsResult] = await db.select({ count: sql<number>`count(*)` })
      .from(hearingsTable)
      .where(
        and(
          eq(hearingsTable.status, "scheduled"),
          gte(hearingsTable.scheduledDate, today)
        )
      );

    const [contractsResult] = await db.select({ count: sql<number>`count(*)` })
      .from(contractsTable)
      .where(eq(contractsTable.userId, userId));

    const recentCases = await db.select({
      id: casesTable.id,
      type: sql<string>`'case'`,
      description: casesTable.title,
      timestamp: casesTable.createdAt,
    }).from(casesTable)
    .where(caseCondition)
    .orderBy(desc(casesTable.createdAt))
    .limit(5);

    res.json({
      totalCases: Number(casesResult?.count ?? 0),
      activeCases: Number(activeResult?.count ?? 0),
      upcomingHearings: Number(hearingsResult?.count ?? 0),
      totalContracts: Number(contractsResult?.count ?? 0),
      recentActivity: recentCases.map(c => ({
        id: c.id,
        type: "case",
        description: c.description,
        timestamp: c.timestamp?.toISOString() ?? "",
      })),
    });
  } catch (err) {
    req.log.error({ err }, "Dashboard stats error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const userId = parseInt(req.params["id"]!);
    const [user] = await db.select({
      id: usersTable.id, fullName: usersTable.fullName, email: usersTable.email,
      role: usersTable.role, phone: usersTable.phone, licenseNumber: usersTable.licenseNumber,
      governorateId: usersTable.governorateId, districtId: usersTable.districtId,
      specialization: usersTable.specialization, bio: usersTable.bio,
      isActive: usersTable.isActive, createdAt: usersTable.createdAt,
    }).from(usersTable).where(eq(usersTable.id, userId)).limit(1);

    if (!user) {
      res.status(404).json({ error: "not_found", message: "المستخدم غير موجود" });
      return;
    }
    res.json(user);
  } catch (err) {
    req.log.error({ err }, "Get user error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const userId = parseInt(req.params["id"]!);
    const { fullName, phone, specialization, bio, governorateId, districtId } = req.body as any;

    const [updated] = await db.update(usersTable)
      .set({ fullName, phone, specialization, bio, governorateId, districtId, updatedAt: new Date() })
      .where(eq(usersTable.id, userId))
      .returning({
        id: usersTable.id, fullName: usersTable.fullName, email: usersTable.email,
        role: usersTable.role, phone: usersTable.phone, licenseNumber: usersTable.licenseNumber,
        governorateId: usersTable.governorateId, districtId: usersTable.districtId,
        specialization: usersTable.specialization, bio: usersTable.bio,
        isActive: usersTable.isActive, createdAt: usersTable.createdAt,
      });

    if (!updated) {
      res.status(404).json({ error: "not_found", message: "المستخدم غير موجود" });
      return;
    }
    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Update user error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

export default router;
