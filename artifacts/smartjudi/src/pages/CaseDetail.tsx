import { useParams, Link } from "wouter";
import { useGetCase, useGetCaseHearings, useGetCaseParties } from "@workspace/api-client-react";
import Layout from "@/components/Layout";
import { formatDate } from "@/lib/utils";
import { 
  ChevronRight, 
  MapPin, 
  Calendar, 
  Users, 
  FileText, 
  Scale,
  Briefcase
} from "lucide-react";
import { useState } from "react";

export default function CaseDetail() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<'details'|'hearings'|'parties'>('details');

  const { data: caseData, isLoading } = useGetCase(Number(id));
  const { data: hearings } = useGetCaseHearings(Number(id));
  const { data: parties } = useGetCaseParties(Number(id));

  if (isLoading) return <Layout><div className="p-12 text-center text-gold"><Scale className="w-12 h-12 animate-pulse mx-auto" /></div></Layout>;
  if (!caseData) return <Layout><div className="p-12 text-center text-destructive">لم يتم العثور على القضية</div></Layout>;

  return (
    <Layout>
      <div className="mb-6">
        <Link href="/cases" className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors font-medium mb-4">
          <ChevronRight className="w-5 h-5 ml-1" />
          العودة للقضايا
        </Link>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-primary text-gold font-mono text-sm rounded-lg font-bold shadow-sm" dir="ltr">
                {caseData.caseNumber}
              </span>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-full">
                {caseData.status === 'open' ? 'نشطة' : caseData.status}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-foreground">{caseData.title}</h1>
            <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" /> {caseData.caseType}</span>
              <span className="flex items-center gap-1"><Scale className="w-4 h-4" /> {caseData.court} ({caseData.courtLevel})</span>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-muted text-foreground rounded-lg font-medium hover:bg-border transition-colors">
              تعديل
            </button>
            <button className="px-4 py-2 bg-primary text-gold rounded-lg font-medium shadow-lg hover:bg-primary/90 transition-colors">
              إضافة جلسة
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border mb-6 overflow-x-auto pb-px">
        <button 
          onClick={() => setActiveTab('details')}
          className={`px-6 py-3 font-bold text-sm whitespace-nowrap transition-colors border-b-2 ${activeTab === 'details' ? 'border-gold text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
        >
          <FileText className="w-4 h-4 inline-block ml-2" />
          التفاصيل والملخص
        </button>
        <button 
          onClick={() => setActiveTab('hearings')}
          className={`px-6 py-3 font-bold text-sm whitespace-nowrap transition-colors border-b-2 ${activeTab === 'hearings' ? 'border-gold text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
        >
          <Calendar className="w-4 h-4 inline-block ml-2" />
          سجل الجلسات
        </button>
        <button 
          onClick={() => setActiveTab('parties')}
          className={`px-6 py-3 font-bold text-sm whitespace-nowrap transition-colors border-b-2 ${activeTab === 'parties' ? 'border-gold text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
        >
          <Users className="w-4 h-4 inline-block ml-2" />
          الأطراف والوكلاء
        </button>
      </div>

      {/* Tab Content */}
      <div className="bg-card rounded-2xl shadow-lg border border-border p-6 min-h-[400px]">
        {activeTab === 'details' && (
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-bold text-foreground mb-3 border-r-4 border-gold pr-3">وصف الدعوى</h3>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap bg-muted/30 p-4 rounded-xl">
                {caseData.description || 'لا يوجد وصف مفصل للقضية.'}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-muted/30 p-4 rounded-xl border border-border/50">
                <h4 className="font-semibold text-foreground mb-4">معلومات التسجيل</h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">تاريخ التسجيل:</span> <span className="font-medium">{formatDate(caseData.createdAt)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">تاريخ رفع الدعوى:</span> <span className="font-medium">{caseData.filingDate ? formatDate(caseData.filingDate) : '-'}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">المحامي المكلف:</span> <span className="font-medium">{caseData.lawyerName || '-'}</span></div>
                </div>
              </div>
              <div className="bg-muted/30 p-4 rounded-xl border border-border/50">
                <h4 className="font-semibold text-foreground mb-4">الحكم والتنفيذ</h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">تاريخ الحكم:</span> <span className="font-medium">{caseData.judgmentDate ? formatDate(caseData.judgmentDate) : 'لم يصدر بعد'}</span></div>
                  <div>
                    <span className="text-muted-foreground block mb-1">منطوق الحكم:</span> 
                    <div className="font-medium bg-background p-2 rounded border border-border">{caseData.judgment || 'لا يوجد'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'hearings' && (
          <div className="space-y-4 relative before:absolute before:inset-0 before:right-5 before:w-0.5 before:bg-border">
            {!hearings?.length ? (
              <p className="text-muted-foreground text-center py-8 relative z-10 bg-card">لا توجد جلسات مسجلة.</p>
            ) : (
              hearings.map(hearing => (
                <div key={hearing.id} className="relative z-10 pl-4 pr-12">
                  <div className="absolute right-3.5 top-1.5 w-3 h-3 rounded-full bg-gold ring-4 ring-card"></div>
                  <div className="bg-background border border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-wrap justify-between gap-2 mb-2">
                      <h4 className="font-bold text-primary flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gold" />
                        {formatDate(hearing.scheduledDate)}
                        {hearing.scheduledDateHijri && <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">({hearing.scheduledDateHijri})</span>}
                      </h4>
                      <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded">
                        {hearing.status === 'completed' ? 'مكتملة' : hearing.status === 'scheduled' ? 'مجدولة' : hearing.status}
                      </span>
                    </div>
                    {hearing.location && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                        <MapPin className="w-4 h-4" /> {hearing.location}
                      </p>
                    )}
                    {hearing.notes && <p className="text-sm bg-muted/50 p-3 rounded-lg mt-2">{hearing.notes}</p>}
                    {hearing.outcome && (
                      <div className="mt-3 p-3 bg-primary/5 border border-primary/10 rounded-lg text-sm">
                        <span className="font-bold text-primary block mb-1">القرار / التأجيل:</span>
                        {hearing.outcome}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'parties' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {!parties?.length ? (
              <p className="text-muted-foreground col-span-2 text-center py-8">لم يتم تسجيل أطراف للقضية.</p>
            ) : (
              parties.map(party => (
                <div key={party.id} className="border border-border rounded-xl p-4 flex items-start gap-4 bg-muted/10">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0 ${party.role === 'plaintiff' ? 'bg-blue-100 text-blue-700' : party.role === 'defendant' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700'}`}>
                    {party.role === 'plaintiff' ? 'م' : party.role === 'defendant' ? 'ض' : 'ش'}
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground">{party.name}</h4>
                    <span className="text-xs font-semibold text-muted-foreground block mb-2">
                      {party.role === 'plaintiff' ? 'مدعي / شاكي' : party.role === 'defendant' ? 'مدعى عليه' : party.role}
                    </span>
                    <div className="space-y-1 text-sm text-foreground/80">
                      {party.nationalId && <p>الرقم الوطني: {party.nationalId}</p>}
                      {party.phone && <p dir="ltr" className="text-right">الهاتف: {party.phone}</p>}
                      {party.address && <p>العنوان: {party.address}</p>}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
