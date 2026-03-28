import Layout from "@/components/Layout";
import { FileSignature, Plus, Search, FileText } from "lucide-react";
import { useListContractTemplates, useListContracts } from "@workspace/api-client-react";

export default function Contracts() {
  const { data: templates } = useListContractTemplates();
  const { data: contracts } = useListContracts();

  return (
    <Layout>
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg">
              <FileSignature className="w-6 h-6 text-gold" />
            </div>
            العقود الذكية
          </h1>
          <p className="text-muted-foreground mt-2">نماذج جاهزة وإدارة لعقودك الموثقة</p>
        </div>
        <button className="px-6 py-3 bg-gold text-primary font-bold rounded-xl shadow-lg hover:bg-yellow-400 flex gap-2 items-center">
          <Plus className="w-5 h-5" />
          إنشاء عقد جديد
        </button>
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4">النماذج الشائعة</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: "عقد زواج", icon: FileText, color: "bg-pink-50 text-pink-700 border-pink-200" },
            { name: "عقد شراكة", icon: FileSignature, color: "bg-blue-50 text-blue-700 border-blue-200" },
            { name: "عقد بيع", icon: FileText, color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
            { name: "تنازل عن وقف", icon: FileSignature, color: "bg-amber-50 text-amber-700 border-amber-200" },
          ].map((t, i) => (
            <div key={i} className={`p-4 rounded-2xl border ${t.color} cursor-pointer hover:shadow-md transition-all`}>
               <t.icon className="w-8 h-8 mb-3 opacity-80" />
               <h3 className="font-bold">{t.name}</h3>
               <p className="text-xs opacity-70 mt-1">استخدام النموذج</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-card rounded-2xl shadow-sm border border-border p-6">
        <h2 className="text-xl font-bold mb-4 border-b border-border pb-4">العقود المحفوظة</h2>
        {/* Placeholder table for contracts */}
        <div className="text-center py-12 text-muted-foreground">
           لا توجد عقود مسجلة بعد.
        </div>
      </div>
    </Layout>
  );
}
