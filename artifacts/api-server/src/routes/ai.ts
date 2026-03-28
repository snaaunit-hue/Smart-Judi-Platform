import { Router, type IRouter } from "express";
import { db, aiLogsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

const LEGAL_KNOWLEDGE: Record<string, { answer: string; sources: { type: string; reference: string; excerpt: string }[] }> = {
  default: {
    answer: "استناداً إلى أحكام الشريعة الإسلامية والتشريعات اليمنية المعمول بها، يمكن الإجابة على هذا السؤال بالنظر إلى القواعد الفقهية العامة والنصوص القانونية ذات الصلة. يُنصح بمراجعة محامٍ مختص للحصول على استشارة قانونية دقيقة تناسب وضعكم الخاص.",
    sources: [
      { type: "law", reference: "القانون المدني اليمني رقم 14 لسنة 2002", excerpt: "الأحكام العامة" },
      { type: "sharia", reference: "الفقه الإسلامي وأدلته", excerpt: "القواعد الفقهية" }
    ]
  },
};

const QUERY_RESPONSES: { pattern: RegExp; answer: string; sources: any[] }[] = [
  {
    pattern: /ميراث|إرث|وراثة|ورث/i,
    answer: "في أحكام الميراث الإسلامي، يُقسم الميراث وفق القرآن الكريم والسنة النبوية. تُحدد الحصص كالتالي: الزوج يرث النصف إن لم يكن للمتوفاة ولد، والربع إن كان لها ولد. الزوجة ترث الربع إن لم يكن للمتوفى ولد، والثمن إن كان له ولد. البنت المنفردة ترث النصف، وإن تعددن فالثلثان. الأم ترث السدس مع وجود الأبناء، والثلث عند عدمهم. استخدم حاسبة المواريث في المنصة للحساب الدقيق.",
    sources: [
      { type: "quran", reference: "سورة النساء، الآيات 11-12", excerpt: "يوصيكم الله في أولادكم للذكر مثل حظ الأنثيين..." },
      { type: "law", reference: "قانون الأحوال الشخصية اليمني رقم 20 لسنة 1992", excerpt: "المواد المنظمة للميراث" }
    ]
  },
  {
    pattern: /طلاق|فسخ|خلع|مطلقة/i,
    answer: "الطلاق في الشريعة الإسلامية والقانون اليمني: يملك الزوج حق الطلاق، وللزوجة حق طلب الخلع بردّ المهر أو الفسخ بأسباب قانونية. يجب توثيق الطلاق رسمياً لدى المحكمة أو الجهات المختصة. تسري عدة الطلاق ثلاثة قروء للمرأة الحائل. للمطلقة نفقة العدة وحضانة الأطفال وفق الضوابط الشرعية والقانونية.",
    sources: [
      { type: "law", reference: "قانون الأحوال الشخصية اليمني", excerpt: "المواد 47-80 المتعلقة بالطلاق والخلع" },
      { type: "sharia", reference: "الفقه الإسلامي - كتاب الطلاق", excerpt: "أحكام الطلاق والعدة" }
    ]
  },
  {
    pattern: /عقد|بيع|شراء|إيجار|رهن/i,
    answer: "العقود في القانون اليمني والشريعة الإسلامية تتطلب: الإيجاب والقبول، أهلية المتعاقدين، محلاً مشروعاً، وسبباً مشروعاً. يجب توثيق العقود العقارية رسمياً. عقد البيع يتم بالإيجاب والقبول ويترتب عليه نقل الملكية وسداد الثمن. الإيجار يلزم تحديد المدة والأجرة والعين المؤجرة. استخدم نماذج العقود الذكية في المنصة.",
    sources: [
      { type: "law", reference: "القانون المدني اليمني رقم 14 لسنة 2002", excerpt: "المواد المتعلقة بالعقود والالتزامات" },
      { type: "law", reference: "قانون التوثيق اليمني", excerpt: "إجراءات توثيق العقود" }
    ]
  },
  {
    pattern: /دعوى|قضية|محكمة|تقاضي|مدعي|مدعى عليه/i,
    answer: "لرفع دعوى قضائية في اليمن: يجب تقديم عريضة الدعوى مكتوبة تشتمل على بيانات المدعي والمدعى عليه وموضوع الدعوى والطلبات. تُقدم إلى المحكمة المختصة (بالدرجة والنوع). ترفق الوثائق والأدلة. تُحدد جلسة أولى للنظر في الدعوى. يمكن الاستئناف في مدة 30 يوماً من تاريخ الحكم. تواصل مع محامٍ لمتابعة قضيتك عبر منصة القضاء الذكية.",
    sources: [
      { type: "law", reference: "قانون المرافعات والتنفيذ المدني اليمني رقم 40 لسنة 2002", excerpt: "إجراءات رفع الدعوى" },
      { type: "procedure", reference: "دليل الإجراءات القضائية", excerpt: "خطوات التقاضي" }
    ]
  },
  {
    pattern: /نفقة|حضانة|أطفال|حضن/i,
    answer: "في أحكام الحضانة والنفقة بالقانون اليمني: الأم أحق بحضانة الأطفال الصغار (البنت حتى 9 سنوات، والولد حتى 7 سنوات) ما لم تتزوج أو تكن غير أهل للحضانة. النفقة واجبة على الأب وتشمل السكن والطعام والملبس والتعليم والرعاية الصحية. تُقدَّر النفقة وفق حالة الأب المالية واحتياجات الأطفال. يمكن تعديل الحضانة والنفقة بحكم قضائي عند تغير الظروف.",
    sources: [
      { type: "law", reference: "قانون الأحوال الشخصية اليمني", excerpt: "المواد المتعلقة بالحضانة والنفقة" }
    ]
  },
];

function getAiResponse(question: string, queryType: string): { answer: string; sources: any[] } {
  for (const resp of QUERY_RESPONSES) {
    if (resp.pattern.test(question)) {
      return { answer: resp.answer, sources: resp.sources };
    }
  }
  return LEGAL_KNOWLEDGE["default"]!;
}

router.post("/query", requireAuth, async (req, res) => {
  try {
    const { question, context, queryType = "general" } = req.body as {
      question: string;
      context?: string;
      queryType?: string;
    };
    const userId = (req as any).userId as number;

    if (!question) {
      res.status(400).json({ error: "validation", message: "السؤال مطلوب" });
      return;
    }

    const { answer, sources } = getAiResponse(question, queryType);

    const [log] = await db.insert(aiLogsTable).values({
      userId,
      question,
      answer,
      queryType,
      sources: JSON.stringify(sources),
    }).returning();

    res.json({ answer, sources, queryId: log?.id });
  } catch (err) {
    req.log.error({ err }, "AI query error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

router.get("/history", requireAuth, async (req, res) => {
  try {
    const { limit = "20" } = req.query as Record<string, string>;
    const userId = (req as any).userId as number;

    const logs = await db.select().from(aiLogsTable)
      .where(eq(aiLogsTable.userId, userId))
      .orderBy(desc(aiLogsTable.createdAt))
      .limit(parseInt(limit));

    res.json(logs);
  } catch (err) {
    req.log.error({ err }, "AI history error");
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

export default router;
