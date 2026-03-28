import { Router, type IRouter } from "express";

const router: IRouter = Router();

interface Heir {
  relationship: string;
  count: number;
  gender?: string;
}

interface InheritanceShare {
  relationship: string;
  count: number;
  fractionText: string;
  sharePercentage: number;
  totalAmount: number;
  amountPerPerson: number;
  basis: string;
}

const ARABIC_NAMES: Record<string, string> = {
  husband: "الزوج",
  wife: "الزوجة",
  son: "الابن",
  daughter: "البنت",
  father: "الأب",
  mother: "الأم",
  grandfather: "الجد",
  grandmother: "الجدة",
  brother: "الأخ الشقيق",
  sister: "الأخت الشقيقة",
  half_brother_paternal: "الأخ لأب",
  half_sister_paternal: "الأخت لأب",
  half_brother_maternal: "الأخ لأم",
  half_sister_maternal: "الأخت لأم",
  paternal_uncle: "العم",
  paternal_uncle_son: "ابن العم",
};

function calculateInheritance(
  estateValue: number,
  debts: number = 0,
  funeralExpenses: number = 0,
  willAmount: number = 0,
  heirs: Heir[]
): { netEstate: number; distributions: InheritanceShare[]; summary: string } {
  const netAfterDebts = estateValue - debts - funeralExpenses;
  const netEstate = Math.max(0, netAfterDebts - Math.min(willAmount, netAfterDebts / 3));

  const heirMap = Object.fromEntries(heirs.map(h => [h.relationship, h.count]));
  const has = (r: string) => (heirMap[r] || 0) > 0;

  const distributions: InheritanceShare[] = [];

  const addShare = (rel: string, count: number, fraction: number, text: string, basis: string) => {
    const totalAmount = netEstate * fraction;
    distributions.push({
      relationship: ARABIC_NAMES[rel] || rel,
      count,
      fractionText: text,
      sharePercentage: fraction * 100,
      totalAmount,
      amountPerPerson: count > 0 ? totalAmount / count : totalAmount,
      basis,
    });
  };

  const hasSon = has("son");
  const hasDaughter = has("daughter");
  const hasFather = has("father");
  const hasMother = has("mother");

  if (has("husband")) {
    const share = hasSon || hasDaughter ? 1 / 4 : 1 / 2;
    addShare("husband", 1, share, hasSon || hasDaughter ? "الربع" : "النصف",
      "يرث الزوج النصف عند عدم وجود الفرع الوارث، والربع مع وجوده");
  }

  if (has("wife")) {
    const count = heirMap["wife"]!;
    const share = hasSon || hasDaughter ? 1 / 8 : 1 / 4;
    addShare("wife", count, share, hasSon || hasDaughter ? "الثمن" : "الربع",
      "ترث الزوجة الربع عند عدم وجود الفرع الوارث، والثمن مع وجوده");
  }

  if (hasFather) {
    const share = hasSon ? 1 / 6 : hasDaughter ? 1 / 6 : 1 / 3;
    addShare("father", 1, share,
      hasSon ? "السدس" : hasDaughter ? "السدس" : "الثلث",
      "يرث الأب السدس فرضاً مع الابن، والسدس مع البنت، والثلث عند عدمهما");
  }

  if (hasMother) {
    const siblingCount = (heirMap["brother"] || 0) + (heirMap["sister"] || 0) +
      (heirMap["half_brother_paternal"] || 0) + (heirMap["half_sister_paternal"] || 0);
    const share = hasSon || hasDaughter ? 1 / 6 : siblingCount >= 2 ? 1 / 6 : 1 / 3;
    addShare("mother", 1, share,
      hasSon || hasDaughter || siblingCount >= 2 ? "السدس" : "الثلث",
      "ترث الأم السدس مع الفرع الوارث أو مع جمع الإخوة، والثلث عند عدمهما");
  }

  const distributedSoFar = distributions.reduce((sum, d) => sum + d.sharePercentage / 100, 0);
  const remainder = 1 - distributedSoFar;

  if (hasSon || hasDaughter) {
    const sonCount = heirMap["son"] || 0;
    const daughterCount = heirMap["daughter"] || 0;
    const totalShares = sonCount * 2 + daughterCount * 1;

    if (hasSon) {
      const sonShare = remainder * (sonCount * 2 / totalShares);
      addShare("son", sonCount, sonShare, "تعصيب",
        "يرث الابن بالتعصيب، وللذكر مثل حظ الأنثيين");
    }
    if (hasDaughter) {
      const daughterShare = remainder * (daughterCount * 1 / totalShares);
      if (!hasSon) {
        const fixedShare = daughterCount === 1 ? 1 / 2 : 2 / 3;
        addShare("daughter", daughterCount, fixedShare,
          daughterCount === 1 ? "النصف" : "الثلثان",
          "ترث البنت النصف منفردة، والثلثان إن تعددن");
      } else {
        addShare("daughter", daughterCount, daughterShare, "تعصيب مع الابن",
          "ترث البنت مع الابن بالتعصيب");
      }
    }
  } else if (has("brother") || has("sister")) {
    const brotherCount = heirMap["brother"] || 0;
    const sisterCount = heirMap["sister"] || 0;
    if (brotherCount > 0) {
      const totalShares = brotherCount * 2 + sisterCount;
      addShare("brother", brotherCount, remainder * (brotherCount * 2 / totalShares),
        "تعصيب", "يرث الأخ بالتعصيب");
    }
    if (sisterCount > 0 && brotherCount > 0) {
      const totalShares = brotherCount * 2 + sisterCount;
      addShare("sister", sisterCount, remainder * (sisterCount / totalShares),
        "تعصيب مع الأخ", "ترث الأخت مع الأخ بالتعصيب");
    } else if (sisterCount > 0) {
      addShare("sister", sisterCount,
        sisterCount === 1 ? 1 / 2 : 2 / 3,
        sisterCount === 1 ? "النصف" : "الثلثان",
        "ترث الأخت النصف منفردة، والثلثان إن تعددن");
    }
  }

  const summary = `صافي التركة: ${netEstate.toFixed(2)} - عدد الورثة: ${heirs.length} - تم توزيع ${distributions.reduce((s, d) => s + d.sharePercentage, 0).toFixed(1)}%`;

  return { netEstate, distributions, summary };
}

router.post("/calculate", async (req, res) => {
  try {
    const { estateValue, debts = 0, funeralExpenses = 0, willAmount = 0, heirs } = req.body as {
      estateValue: number;
      debts?: number;
      funeralExpenses?: number;
      willAmount?: number;
      heirs: Heir[];
    };

    if (!estateValue || !heirs || heirs.length === 0) {
      res.status(400).json({ error: "validation", message: "قيمة التركة وقائمة الورثة مطلوبان" });
      return;
    }

    const result = calculateInheritance(estateValue, debts, funeralExpenses, willAmount, heirs);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "server", message: "خطأ في الخادم" });
  }
});

export default router;
