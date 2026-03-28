import Layout from "@/components/Layout";
import { BookOpen, Search, Bookmark } from "lucide-react";

export default function LegalLibrary() {
  return (
    <Layout>
      <div className="bg-primary rounded-3xl p-8 md:p-12 mb-8 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl font-bold mb-4 flex items-center gap-3">
            <BookOpen className="w-10 h-10 text-gold" />
            المكتبة القانونية والشرعية
          </h1>
          <p className="text-white/80 text-lg mb-8">
            تصفح القوانين اليمنية، المراجع الشرعية، والسوابق القضائية بسهولة وبحث متقدم.
          </p>
          
          <div className="flex bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20 shadow-lg">
            <input 
              type="text" 
              placeholder="ابحث في نصوص القوانين والمواد..." 
              className="bg-transparent text-white placeholder:text-white/50 px-4 py-2 outline-none flex-1 w-full"
            />
            <button className="bg-gold text-primary px-6 py-2 rounded-xl font-bold hover:bg-yellow-400 transition-colors">
              بحث
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Categories sidebar */}
        <div className="space-y-2">
          <h3 className="font-bold text-lg mb-4">التصنيفات</h3>
          {['القانون المدني', 'القانون التجاري', 'قانون الأحوال الشخصية', 'الإجراءات الجزائية', 'قانون الإثبات'].map((cat, i) => (
            <button key={i} className={`w-full text-right p-3 rounded-xl transition-colors ${i===0 ? 'bg-primary text-gold font-bold' : 'bg-card border border-border hover:border-gold hover:bg-muted'}`}>
              {cat}
            </button>
          ))}
        </div>
        
        {/* Content area */}
        <div className="md:col-span-2 space-y-4">
          <div className="bg-card p-6 rounded-2xl border border-border hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xl font-bold text-primary">القانون المدني اليمني (رقم 14 لسنة 2002)</h3>
              <button className="text-muted-foreground hover:text-gold"><Bookmark className="w-5 h-5" /></button>
            </div>
            <p className="text-muted-foreground text-sm mb-4">ينظم المعاملات المدنية والشخصية والعينية في الجمهورية اليمنية...</p>
            <button className="text-gold font-bold text-sm">تصفح المواد &larr;</button>
          </div>
          <div className="bg-card p-6 rounded-2xl border border-border hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xl font-bold text-primary">قانون الأحوال الشخصية</h3>
              <button className="text-muted-foreground hover:text-gold"><Bookmark className="w-5 h-5" /></button>
            </div>
            <p className="text-muted-foreground text-sm mb-4">ينظم أحكام الزواج والطلاق والنفقة والحضانة والمواريث...</p>
            <button className="text-gold font-bold text-sm">تصفح المواد &larr;</button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
