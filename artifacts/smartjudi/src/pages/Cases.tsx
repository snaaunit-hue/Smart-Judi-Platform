import { useState } from "react";
import { Link } from "wouter";
import { useListCases, useCreateCase } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { formatDate } from "@/lib/utils";
import { 
  Search, 
  Plus, 
  Filter, 
  ChevronLeft,
  Loader2,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Cases() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { data: casesResponse, isLoading, refetch } = useListCases();
  const createMutation = useCreateCase();

  const [formData, setFormData] = useState({
    title: "",
    caseType: "مدني",
    court: "",
    courtLevel: "ابتدائي",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(
      { data: formData },
      {
        onSuccess: () => {
          setIsModalOpen(false);
          refetch();
        }
      }
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'closed': return 'bg-slate-100 text-slate-800 border-slate-200';
      case 'pending': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'on_hold': return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'open': return 'مفتوحة';
      case 'closed': return 'مغلقة';
      case 'pending': return 'قيد الانتظار';
      case 'on_hold': return 'معلقة';
      case 'appealed': return 'مستأنفة';
      default: return status;
    }
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">أرشيف القضايا</h1>
          <p className="text-muted-foreground mt-1">إدارة وتتبع جميع قضاياك القانونية</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 bg-gradient-to-r from-primary to-slate-800 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          <Plus className="w-5 h-5 text-gold" />
          تسجيل قضية جديدة
        </button>
      </div>

      <div className="bg-card rounded-2xl shadow-xl shadow-black/5 border border-border overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-4 justify-between bg-muted/30">
          <div className="relative max-w-md w-full">
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-muted-foreground" />
            </div>
            <input
              type="text"
              placeholder="البحث برقم القضية أو العنوان..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pr-10 pl-3 py-2 border border-border rounded-xl focus:ring-2 focus:ring-gold focus:border-transparent bg-background"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-border rounded-xl bg-background hover:bg-muted text-foreground font-medium transition-colors">
            <Filter className="w-4 h-4" />
            تصفية
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="w-8 h-8 animate-spin text-gold" />
            </div>
          ) : !casesResponse?.cases?.length ? (
            <div className="flex flex-col items-center justify-center p-16 text-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <FolderKanban className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1">لا توجد قضايا مسجلة</h3>
              <p className="text-muted-foreground max-w-sm">قم بتسجيل أول قضية لك للبدء في تتبع الجلسات وإدارة الملفات.</p>
            </div>
          ) : (
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-muted/50 border-b border-border text-sm text-muted-foreground">
                  <th className="p-4 font-semibold">رقم القضية</th>
                  <th className="p-4 font-semibold">العنوان</th>
                  <th className="p-4 font-semibold">النوع</th>
                  <th className="p-4 font-semibold">المحكمة</th>
                  <th className="p-4 font-semibold">الحالة</th>
                  <th className="p-4 font-semibold">تاريخ التسجيل</th>
                  <th className="p-4 font-semibold"></th>
                </tr>
              </thead>
              <tbody>
                {casesResponse.cases.map((c) => (
                  <tr key={c.id} className="border-b border-border hover:bg-muted/30 transition-colors group">
                    <td className="p-4 font-mono font-medium text-primary" dir="ltr">{c.caseNumber}</td>
                    <td className="p-4 font-bold text-foreground">{c.title}</td>
                    <td className="p-4 text-muted-foreground">{c.caseType}</td>
                    <td className="p-4 text-muted-foreground">{c.court || '-'}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(c.status)}`}>
                        {getStatusLabel(c.status)}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground">{formatDate(c.createdAt)}</td>
                    <td className="p-4">
                      <Link href={`/cases/${c.id}`} className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-background border border-border text-muted-foreground hover:bg-primary hover:text-gold hover:border-primary transition-colors">
                        <ChevronLeft className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* New Case Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-card w-full max-w-lg rounded-3xl shadow-2xl relative z-10 overflow-hidden border border-border"
            >
              <div className="bg-primary p-6 text-white">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <span className="w-8 h-8 bg-gold/20 text-gold rounded-lg flex items-center justify-center">
                    <Plus className="w-5 h-5" />
                  </span>
                  تسجيل قضية جديدة
                </h2>
                <p className="text-white/70 mt-2 text-sm">أدخل البيانات الأساسية لفتح ملف القضية</p>
              </div>
              
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-semibold mb-2">عنوان القضية</label>
                  <input
                    required
                    type="text"
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full p-3 border border-border rounded-xl focus:ring-2 focus:ring-gold bg-background"
                    placeholder="مثال: دعوى مطالبة مالية..."
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">نوع القضية</label>
                    <select
                      value={formData.caseType}
                      onChange={e => setFormData({...formData, caseType: e.target.value})}
                      className="w-full p-3 border border-border rounded-xl focus:ring-2 focus:ring-gold bg-background"
                    >
                      <option value="مدني">مدني</option>
                      <option value="جزائي">جزائي</option>
                      <option value="تجاري">تجاري</option>
                      <option value="أحوال شخصية">أحوال شخصية</option>
                      <option value="إداري">إداري</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">درجة التقاضي</label>
                    <select
                      value={formData.courtLevel}
                      onChange={e => setFormData({...formData, courtLevel: e.target.value})}
                      className="w-full p-3 border border-border rounded-xl focus:ring-2 focus:ring-gold bg-background"
                    >
                      <option value="ابتدائي">ابتدائي</option>
                      <option value="استئناف">استئناف</option>
                      <option value="عليا">محكمة عليا</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">المحكمة المختصة</label>
                  <input
                    type="text"
                    value={formData.court}
                    onChange={e => setFormData({...formData, court: e.target.value})}
                    className="w-full p-3 border border-border rounded-xl focus:ring-2 focus:ring-gold bg-background"
                    placeholder="مثال: محكمة جنوب صنعاء الابتدائية"
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    type="submit" 
                    disabled={createMutation.isPending}
                    className="flex-1 bg-gold text-primary font-bold py-3 rounded-xl shadow hover:bg-yellow-400 transition-colors disabled:opacity-50"
                  >
                    {createMutation.isPending ? "جاري الحفظ..." : "حفظ وإنشاء الملف"}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-3 bg-muted text-foreground font-bold rounded-xl hover:bg-muted/80 transition-colors"
                  >
                    إلغاء
                  </button>
                </div>
                {createMutation.isError && (
                  <div className="flex items-center gap-2 text-destructive text-sm mt-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>حدث خطأ أثناء الإنشاء</span>
                  </div>
                )}
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Layout>
  );
}
