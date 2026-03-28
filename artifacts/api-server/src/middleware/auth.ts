import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../routes/auth";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    res.status(401).json({ error: "auth", message: "غير مصرح - يرجى تسجيل الدخول" });
    return;
  }

  const payload = verifyToken(auth.slice(7));
  if (!payload) {
    res.status(401).json({ error: "auth", message: "رمز التوثيق غير صالح أو منتهي" });
    return;
  }

  try {
    const [user] = await db.select({
      id: usersTable.id,
      role: usersTable.role,
      isActive: usersTable.isActive,
    }).from(usersTable).where(eq(usersTable.id, payload.id)).limit(1);

    if (!user || !user.isActive) {
      res.status(401).json({ error: "auth", message: "المستخدم غير نشط أو غير موجود" });
      return;
    }

    (req as any).userId = user.id;
    (req as any).userRole = user.role;
    next();
  } catch (err) {
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
}
