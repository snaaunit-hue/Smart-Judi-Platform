import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { useAuthStore } from "@/lib/store";
import { BookOpen, Clock, GraduationCap, Play, Loader2, FileText, Video, Dumbbell, Gavel } from "lucide-react";

interface TrainingMaterial {
  id: number;
  titleAr: string;
  titleEn?: string;
  category: string;
  contentType: string;
  content: string;
  durationMinutes?: number;
  difficulty: string;
  createdAt: string;
}

const CONTENT_TYPE_MAP: Record<string, { label: string; icon: any; color: string }> = {
  article: { label: "مقالة", icon: FileText, color: "text-blue-500 bg-blue-50" },
  video: { label: "فيديو", icon: Video, color: "text-red-500 bg-red-50" },
  exercise: { label: "تمرين", icon: Dumbbell, color: "text-green-500 bg-green-50" },
  mock_trial: { label: "محاكمة صورية", icon: Gavel, color: "text-purple-500 bg-purple-50" },
};

const DIFFICULTY_MAP: Record<string, { label: string; color: string }> = {
  beginner: { label: "مبتدئ", color: "bg-green-100 text-green-700" },
  intermediate: { label: "متوسط", color: "bg-yellow-100 text-yellow-700" },
  advanced: { label: "متقدم", color: "bg-red-100 text-red-700" },
};

export default function Training() {
  const { token } = useAuthStore();
  const [materials, setMaterials] = useState<TrainingMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<TrainingMaterial | null>(null);
  const [filterType, setFilterType] = useState("");

  useEffect(() => {
    fetch("/api/training/materials", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(d => { setMaterials(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token]);

  const filtered = filterType ? materials.filter(m => m.contentType === filterType) : materials;

  if (selected) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => setSelected(null)}
            className="mb-6 flex items-center gap-2 text-primary hover:underline text-sm font-medium"
          >
            ← العودة لقائمة التدريب
          </button>
          <div className="bg-card border border-border rounded-2xl p-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-foreground">{selected.titleAr}</h1>
                <div className="flex items-center gap-3 mt-3">
                  <span className={`text-xs font-medium px-3 py-1 rounded-full ${DIFFICULTY_MAP[selected.difficulty]?.color}`}>
                    {DIFFICULTY_MAP[selected.difficulty]?.label}
                  </span>
                  <span className="text-sm text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {selected.durationMinutes} دقيقة
                  </span>
                  <span className="text-sm text-muted-foreground">{selected.category}</span>
                </div>
              </div>
            </div>
            <div className="prose prose-sm max-w-none text-foreground leading-relaxed whitespace-pre-wrap border-t border-border pt-6">
              {selected.content}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <GraduationCap className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">مركز التدريب القانوني</h1>
        </div>
        <p className="text-muted-foreground">دورات تدريبية وتمارين عملية لتطوير مهاراتك القانونية</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        {[{ value: "", label: "الكل" }, ...Object.entries(CONTENT_TYPE_MAP).map(([v, m]) => ({ value: v, label: m.label }))].map(f => (
          <button
            key={f.value}
            onClick={() => setFilterType(f.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filterType === f.value
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:border-primary/50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(material => {
            const typeInfo = CONTENT_TYPE_MAP[material.contentType] || CONTENT_TYPE_MAP.article!;
            const Icon = typeInfo.icon;
            return (
              <div
                key={material.id}
                onClick={() => setSelected(material)}
                className="bg-card border border-border rounded-2xl p-6 cursor-pointer hover:border-primary/40 hover:shadow-lg transition-all group"
              >
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium mb-4 ${typeInfo.color}`}>
                  <Icon className="w-4 h-4" />
                  {typeInfo.label}
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                  {material.titleAr}
                </h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{material.content}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${DIFFICULTY_MAP[material.difficulty]?.color || "bg-gray-100 text-gray-600"}`}>
                      {DIFFICULTY_MAP[material.difficulty]?.label}
                    </span>
                    {material.durationMinutes && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {material.durationMinutes} د
                      </span>
                    )}
                  </div>
                  <Play className="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
