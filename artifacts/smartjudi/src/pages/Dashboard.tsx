import { useGetDashboardStats } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { 
  FolderKanban, 
  Gavel, 
  CalendarClock, 
  FileText,
  TrendingUp
} from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  // Fallback data if API is missing/empty
  const displayStats = stats || {
    totalCases: 24,
    activeCases: 12,
    upcomingHearings: 5,
    totalContracts: 38,
    recentActivity: [
      { id: 1, type: 'case', description: 'تم تحديد موعد جلسة جديدة للقضية رقم 2024-001', timestamp: '2025-01-10T10:00:00Z' },
      { id: 2, type: 'contract', description: 'تم توثيق عقد زواج جديد', timestamp: '2025-01-09T14:30:00Z' },
      { id: 3, type: 'inheritance', description: 'تم إصدار تقرير قسمة تركة جديد', timestamp: '2025-01-08T09:15:00Z' },
    ]
  };

  const statCards = [
    { title: "إجمالي القضايا", value: displayStats.totalCases, icon: FolderKanban, color: "from-blue-500 to-indigo-600" },
    { title: "القضايا النشطة", value: displayStats.activeCases, icon: Gavel, color: "from-emerald-500 to-teal-600" },
    { title: "الجلسات القادمة", value: displayStats.upcomingHearings, icon: CalendarClock, color: "from-orange-400 to-red-500" },
    { title: "العقود الموثقة", value: displayStats.totalContracts, icon: FileText, color: "from-gold to-yellow-600" },
  ];

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-[60vh] items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gold"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">لوحة القيادة</h1>
          <p className="text-muted-foreground mt-1">نظرة عامة على نشاطاتك وسجلاتك القانونية</p>
        </div>
        <button className="hidden md:flex px-6 py-2.5 bg-primary text-primary-foreground rounded-xl items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg">
          <TrendingUp className="w-4 h-4 text-gold" />
          <span>توليد تقرير شامل</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, idx) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-card rounded-2xl p-6 shadow-xl shadow-black/5 border border-border relative overflow-hidden group hover:border-gold/30 transition-colors"
          >
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.color} opacity-10 rounded-bl-[100px] -z-10 group-hover:scale-110 transition-transform duration-500`} />
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-1">{stat.title}</p>
                <h3 className="text-4xl font-bold text-foreground">{stat.value}</h3>
              </div>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg text-white`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity & Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Activity Feed */}
        <div className="lg:col-span-2 bg-card rounded-2xl shadow-xl shadow-black/5 border border-border p-6">
          <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
            <span className="w-2 h-6 bg-gold rounded-full block"></span>
            النشاطات الأخيرة
          </h3>
          <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
            {displayStats.recentActivity?.map((activity, i) => (
              <div key={activity.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-card bg-primary text-gold shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow">
                  {activity.type === 'case' ? <Gavel className="w-4 h-4" /> : 
                   activity.type === 'contract' ? <FileText className="w-4 h-4" /> : 
                   <Calculator className="w-4 h-4" />}
                </div>
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-background p-4 rounded-xl border border-border shadow-sm group-hover:border-gold/30 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-primary">{activity.type === 'case' ? 'قضية' : activity.type === 'contract' ? 'عقد' : 'معاملة'}</span>
                    <time className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded-md">{new Date(activity.timestamp).toLocaleDateString('ar-YE')}</time>
                  </div>
                  <div className="text-sm text-foreground/80">{activity.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions / Notices */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-primary to-slate-800 rounded-2xl p-6 shadow-2xl text-white relative overflow-hidden">
            <div className="absolute -right-10 -top-10 text-gold/10 w-40 h-40">
              <Scale className="w-full h-full" />
            </div>
            <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
               <MessageSquareText className="text-gold w-5 h-5" />
               مساعد الذكاء الاصطناعي
            </h3>
            <p className="text-white/80 text-sm mb-4 leading-relaxed">
              اسأل المساعد الذكي عن الإجراءات القانونية أو استشر في مواد القانون اليمني والشريعة الإسلامية.
            </p>
            <button className="w-full py-3 bg-gold text-primary font-bold rounded-xl shadow-lg hover:bg-yellow-400 transition-colors">
              ابدأ المحادثة الآن
            </button>
          </div>

          <div className="bg-card rounded-2xl p-6 shadow-xl shadow-black/5 border border-border">
            <h3 className="font-bold text-foreground mb-4">اختصارات سريعة</h3>
            <div className="space-y-3">
              <button className="w-full flex items-center justify-between p-3 rounded-xl bg-background border border-border hover:border-gold hover:bg-gold/5 transition-all group">
                <span className="font-semibold text-foreground group-hover:text-primary">تسجيل قضية جديدة</span>
                <FolderKanban className="w-5 h-5 text-muted-foreground group-hover:text-gold" />
              </button>
              <button className="w-full flex items-center justify-between p-3 rounded-xl bg-background border border-border hover:border-gold hover:bg-gold/5 transition-all group">
                <span className="font-semibold text-foreground group-hover:text-primary">صياغة عقد ذكي</span>
                <FileSignature className="w-5 h-5 text-muted-foreground group-hover:text-gold" />
              </button>
              <button className="w-full flex items-center justify-between p-3 rounded-xl bg-background border border-border hover:border-gold hover:bg-gold/5 transition-all group">
                <span className="font-semibold text-foreground group-hover:text-primary">حساب مواريث</span>
                <Calculator className="w-5 h-5 text-muted-foreground group-hover:text-gold" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
