import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { createHmac } from "crypto";

const router: IRouter = Router();

function makeToken(userId: number): string {
  const payload = { id: userId, ts: Date.now() };
  const data = JSON.stringify(payload);
  const hmac = createHmac("sha256", process.env["SESSION_SECRET"] || "secret");
  hmac.update(data);
  const sig = hmac.digest("hex");
  return Buffer.from(data).toString("base64") + "." + sig;
}

export function verifyToken(token: string): { id: number } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const data = Buffer.from(parts[0]!, "base64").toString();
    const hmac = createHmac("sha256", process.env["SESSION_SECRET"] || "secret");
    hmac.update(data);
    const sig = hmac.digest("hex");
    if (sig !== parts[1]) return null;
    return JSON.parse(data) as { id: number };
  } catch {
    return null;
  }
}

router.post("/register", async (req, res) => {
  try {
    const { fullName, email, password, role, phone, licenseNumber, governorateId, districtId } = req.body as {
      fullName: string; email: string; password: string; role: string;
      phone?: string; licenseNumber?: string; governorateId?: number; districtId?: number;
    };

    if (!fullName || !email || !password || !role) {
      res.status(400).json({ error: "validation", message: "الحقول المطلوبة: الاسم، البريد الإلكتروني، كلمة المرور، الدور" });
      return;
    }

    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (existing.length > 0) {
      res.status(400).json({ error: "conflict", message: "البريد الإلكتروني مسجل مسبقاً" });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [user] = await db.insert(usersTable).values({
      fullName, email, passwordHash,
      role: role as "lawyer" | "sharia_secretary" | "trainee" | "citizen" | "admin",
      phone, licenseNumber,
      governorateId: governorateId || null,
      districtId: districtId || null,
    }).returning();

    if (!user) {
      res.status(500).json({ error: "server", message: "فشل إنشاء المستخدم" });
      return;
    }

    const token = makeToken(user.id);
    const { passwordHash: _, ...safeUser } = user;
    res.status(201).json({ user: safeUser, token });
  } catch (err) {
    req.log.error({ err }, "Register error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body as { email: string; password: string };

    if (!email || !password) {
      res.status(400).json({ error: "validation", message: "البريد الإلكتروني وكلمة المرور مطلوبان" });
      return;
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (!user) {
      res.status(401).json({ error: "auth", message: "بيانات الدخول غير صحيحة" });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "auth", message: "بيانات الدخول غير صحيحة" });
      return;
    }

    const token = makeToken(user.id);
    const { passwordHash: _, ...safeUser } = user;
    res.json({ user: safeUser, token });
  } catch (err) {
    req.log.error({ err }, "Login error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.post("/logout", (_req, res) => {
  res.json({ success: true, message: "تم تسجيل الخروج" });
});

router.get("/me", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith("Bearer ")) {
      res.status(401).json({ error: "auth", message: "غير مصرح" });
      return;
    }
    const payload = verifyToken(auth.slice(7));
    if (!payload) {
      res.status(401).json({ error: "auth", message: "رمز غير صالح" });
      return;
    }

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, payload.id)).limit(1);
    if (!user) {
      res.status(404).json({ error: "not_found", message: "المستخدم غير موجود" });
      return;
    }

    const { passwordHash: _, ...safeUser } = user;
    res.json(safeUser);
  } catch (err) {
    req.log.error({ err }, "GetMe error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

export default router;
