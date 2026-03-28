import { Router, type IRouter } from "express";
import { db, lawCategoriesTable, lawsTable, chaptersTable, sectionsTable, articlesTable } from "@workspace/db";
import { eq, ilike, sql, or } from "drizzle-orm";

const router: IRouter = Router();

router.get("/categories", async (_req, res) => {
  try {
    const categories = await db.select({
      id: lawCategoriesTable.id,
      nameAr: lawCategoriesTable.nameAr,
      nameEn: lawCategoriesTable.nameEn,
      description: lawCategoriesTable.description,
      lawCount: sql<number>`count(${lawsTable.id})`,
    })
    .from(lawCategoriesTable)
    .leftJoin(lawsTable, eq(lawsTable.categoryId, lawCategoriesTable.id))
    .groupBy(lawCategoriesTable.id);

    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.get("/articles/search", async (req, res) => {
  try {
    const { q } = req.query as { q: string };
    if (!q) {
      res.status(400).json({ error: "validation", message: "مصطلح البحث مطلوب" });
      return;
    }

    const articles = await db.select({
      id: articlesTable.id,
      lawId: articlesTable.lawId,
      lawName: lawsTable.nameAr,
      sectionId: articlesTable.sectionId,
      articleNumber: articlesTable.articleNumber,
      contentAr: articlesTable.contentAr,
      contentEn: articlesTable.contentEn,
      tags: articlesTable.tags,
    })
    .from(articlesTable)
    .leftJoin(lawsTable, eq(articlesTable.lawId, lawsTable.id))
    .where(or(
      ilike(articlesTable.contentAr, `%${q}%`),
      ilike(articlesTable.articleNumber, `%${q}%`)
    ))
    .limit(20);

    res.json(articles);
  } catch (err) {
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { categoryId, search, page = "1", limit = "20" } = req.query as Record<string, string>;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let laws;
    if (categoryId) {
      laws = await db.select().from(lawsTable)
        .where(eq(lawsTable.categoryId, parseInt(categoryId)))
        .limit(parseInt(limit)).offset(offset);
    } else if (search) {
      laws = await db.select().from(lawsTable)
        .where(ilike(lawsTable.nameAr, `%${search}%`))
        .limit(parseInt(limit)).offset(offset);
    } else {
      laws = await db.select().from(lawsTable)
        .limit(parseInt(limit)).offset(offset);
    }

    const totalResult = await db.select({ count: sql<number>`count(*)` }).from(lawsTable);
    const total = Number(totalResult[0]?.count ?? 0);

    res.json({ laws, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const lawId = parseInt(req.params["id"]!);
    const [law] = await db.select().from(lawsTable).where(eq(lawsTable.id, lawId)).limit(1);
    if (!law) {
      res.status(404).json({ error: "not_found", message: "القانون غير موجود" });
      return;
    }

    const chapters = await db.select().from(chaptersTable).where(eq(chaptersTable.lawId, lawId));
    const chaptersWithSections = await Promise.all(
      chapters.map(async (chapter) => {
        const sections = await db.select().from(sectionsTable).where(eq(sectionsTable.chapterId, chapter.id));
        const sectionsWithArticles = await Promise.all(
          sections.map(async (section) => {
            const articles = await db.select().from(articlesTable)
              .where(eq(articlesTable.sectionId, section.id));
            return { ...section, articles };
          })
        );
        return { ...chapter, sections: sectionsWithArticles };
      })
    );

    res.json({ ...law, chapters: chaptersWithSections });
  } catch (err) {
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

export default router;
