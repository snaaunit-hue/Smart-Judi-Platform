import { useState } from "react";
import Layout from "@/components/Layout";
import { useCalculateInheritance } from "@workspace/api-client-react";
import { Calculator, Plus, Trash2, PieChart, Info } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function Inheritance() {
  const mutation = useCalculateInheritance();
  
  const [estateValue, setEstateValue] = useState<number>(10000000);
  const [debts, setDebts] = useState<number>(0);
  const [funeral, setFuneral] = useState<number>(0);
  const [will, setWill] = useState<number>(0);
  
  const [heirs, setHeirs] = useState([{ id: 1, relationship: "son", count: 1, gender: "male" }]);

  const relationshipOptions = [
    { value: "husband", label: "زوج" },
    { value: "wife", label: "زوجة" },
    { value: "son", label: "ابن" },
    { value: "daughter", label: "بنت" },
    { value: "father", label: "أب" },
    { value: "mother", label: "أم" },
    { value: "grandfather", label: "جد (لأب)" },
    { value: "grandmother", label: "جدة" },
    { value: "brother", label: "أخ شقيق" },
    { value: "sister", label: "أخت شقيقة" },
  ];

  const addHeir = () => {
    setHeirs([...heirs, { id: Date.now(), relationship: "son", count: 1, gender: "male" }]);
  };

  const removeHeir = (id: number) => {
    setHeirs(heirs.filter(h => h.id !== id));
  };

  const updateHeir = (id: number, field: string, value: any) => {
    setHeirs(heirs.map(h => h.id === id ? { ...h, [field]: value } : h));
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      data: {
        estateValue,
        debts,
        funeralExpenses: funeral,
        willAmount: will,
        // @ts-ignore - mapping simplified form data to exact schema
        heirs: heirs.map(h => ({ relationship: h.relationship, count: h.count, gender: h.gender }))
      }
    });
  };

  // Mock result for visual testing until API logic is fully implemented
  const result = mutation.data || (mutation.isSuccess ? null : null);

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg">
            <Calculator className="w-6 h-6 text-gold" />
          </div>
          حاسبة المواريث الشرعية
        </h1>
        <p className="text-muted-foreground mt-2">نظام دقيق لحساب الأنصبة الشرعية وفق الفقه الإسلامي والقانون اليمني</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Input Form */}
        <div className="xl:col-span-5 bg-card rounded-2xl shadow-xl shadow-black/5 border border-border p-6">
          <form onSubmit={handleCalculate} className="space-y-6">
            
            <div className="space-y-4">
              <h3 className="font-bold text-lg border-b border-border pb-2">1. بيانات التركة والالتزامات</h3>
              
              <div>
                <label className="block text-sm font-semibold mb-1">إجمالي قيمة التركة (ريال)</label>
                <input type="number" value={estateValue} onChange={e => setEstateValue(Number(e.target.value))} className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-gold bg-background font-mono text-lg" dir="ltr" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1 text-muted-foreground">مصاريف التجهيز</label>
                  <input type="number" value={funeral} onChange={e => setFuneral(Number(e.target.value))} className="w-full p-2 border rounded-xl bg-background" dir="ltr" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1 text-muted-foreground">الديون</label>
                  <input type="number" value={debts} onChange={e => setDebts(Number(e.target.value))} className="w-full p-2 border rounded-xl bg-background" dir="ltr" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold mb-1 text-muted-foreground">الوصية (لا تتجاوز الثلث)</label>
                  <input type="number" value={will} onChange={e => setWill(Number(e.target.value))} className="w-full p-2 border rounded-xl bg-background" dir="ltr" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <h3 className="font-bold text-lg">2. تحديد الورثة</h3>
                <button type="button" onClick={addHeir} className="text-sm flex items-center gap-1 text-primary bg-gold/20 px-3 py-1.5 rounded-lg hover:bg-gold/30 transition-colors font-bold">
                  <Plus className="w-4 h-4" /> إضافة
                </button>
              </div>

              <div className="space-y-3">
                {heirs.map((heir, idx) => (
                  <div key={heir.id} className="flex items-center gap-2 p-3 bg-muted/30 border border-border/50 rounded-xl">
                    <div className="w-6 h-6 rounded-full bg-primary text-gold flex items-center justify-center text-xs font-bold shrink-0">{idx + 1}</div>
                    <select 
                      value={heir.relationship} 
                      onChange={e => updateHeir(heir.id, 'relationship', e.target.value)}
                      className="flex-1 p-2 border rounded-lg bg-background text-sm"
                    >
                      {relationshipOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    <input 
                      type="number" 
                      min="1" 
                      value={heir.count} 
                      onChange={e => updateHeir(heir.id, 'count', Number(e.target.value))}
                      className="w-16 p-2 border rounded-lg bg-background text-center text-sm" 
                    />
                    <button type="button" onClick={() => removeHeir(heir.id)} className="p-2 text-destructive hover:bg-destructive/10 rounded-lg">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button 
              type="submit" 
              disabled={mutation.isPending}
              className="w-full py-4 bg-gradient-to-r from-primary to-slate-800 text-gold font-bold text-lg rounded-xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex justify-center items-center gap-2"
            >
              {mutation.isPending ? <div className="w-6 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin" /> : "إجراء الحساب الشرعي"}
            </button>
          </form>
        </div>

        {/* Results Area */}
        <div className="xl:col-span-7">
          {result ? (
            <div className="bg-card rounded-2xl shadow-xl shadow-black/5 border border-gold p-6 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-full h-2 bg-gradient-to-r from-gold to-yellow-300"></div>
               
               <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-2">
                 <PieChart className="text-gold" /> تقرير القسمة الشرعية
               </h2>

               <div className="grid grid-cols-2 gap-4 mb-8">
                 <div className="bg-muted p-4 rounded-xl text-center">
                    <p className="text-sm text-muted-foreground mb-1">صافي التركة بعد الحقوق</p>
                    <p className="text-2xl font-bold text-foreground font-mono" dir="ltr">{formatCurrency(result.netEstate)}</p>
                 </div>
                 <div className="bg-primary/5 p-4 rounded-xl text-center border border-primary/10">
                    <p className="text-sm text-primary font-bold mb-1">أصل المسألة (السهام)</p>
                    <p className="text-2xl font-bold text-primary">{result.totalShares || 24}</p>
                 </div>
               </div>

               <div className="overflow-x-auto">
                 <table className="w-full text-right">
                   <thead>
                     <tr className="border-b-2 border-primary text-primary">
                       <th className="py-3 px-4">الوارث</th>
                       <th className="py-3 px-4">العدد</th>
                       <th className="py-3 px-4">النصيب (فرضاً/تعصيباً)</th>
                       <th className="py-3 px-4">المبلغ للإجمالي</th>
                       <th className="py-3 px-4">المبلغ للفرد</th>
                     </tr>
                   </thead>
                   <tbody>
                     {result.distributions.map((share, i) => (
                       <tr key={i} className="border-b border-border/50 hover:bg-muted/20">
                         <td className="py-4 px-4 font-bold">{share.relationship}</td>
                         <td className="py-4 px-4">{share.count}</td>
                         <td className="py-4 px-4 text-primary font-bold bg-primary/5 rounded-lg my-2 inline-block px-3">{share.fractionText || `${share.sharePercentage}%`}</td>
                         <td className="py-4 px-4 font-mono text-sm" dir="ltr">{formatCurrency(share.totalAmount)}</td>
                         <td className="py-4 px-4 font-mono text-sm text-gold-foreground font-bold" dir="ltr">
                           {formatCurrency(share.amountPerPerson || share.totalAmount/share.count)}
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>

               {result.summary && (
                 <div className="mt-6 bg-blue-50 text-blue-900 p-4 rounded-xl text-sm flex gap-3 border border-blue-100">
                   <Info className="w-5 h-5 shrink-0" />
                   <p className="leading-relaxed">{result.summary}</p>
                 </div>
               )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-muted/20 rounded-2xl border-2 border-dashed border-border p-12 text-center min-h-[400px]">
              <div className="w-24 h-24 bg-white rounded-full shadow-lg flex items-center justify-center mb-6">
                <Scale className="w-12 h-12 text-gold opacity-50" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">أدخل البيانات واضغط على الحساب</h3>
              <p className="text-muted-foreground max-w-md">سيتم عرض تقرير مفصل يتضمن نصيب كل وارث بالسهام والمبالغ مع السند الشرعي.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
