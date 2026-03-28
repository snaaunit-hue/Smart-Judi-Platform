import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Users, Search, Phone, Scale, Star, MapPin, BadgeCheck, Loader2 } from "lucide-react";

interface LawyerProfile {
  id: number;
  fullName: string;
  role: string;
  licenseNumber?: string;
  phone?: string;
  specialization?: string;
  bio?: string;
  governorateName?: string;
}

const ROLE_LABELS: Record<string, string> = {
  lawyer: "محامي",
  sharia_secretary: "أمين شرعي",
};

export default function Directory() {
  const [profiles, setProfiles] = useState<LawyerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/lawyers/directory")
      .then(r => r.json())
      .then(d => { setProfiles(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = profiles.filter(p =>
    !search ||
    p.fullName.includes(search) ||
    p.specialization?.includes(search) ||
    p.licenseNumber?.includes(search)
  );

  return (
    <Layout>
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Users className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">دليل المحامين والموثقين</h1>
        </div>
        <p className="text-muted-foreground">ابحث عن محامٍ أو أمين شرعي لمساعدتك</p>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute top-1/2 -translate-y-1/2 right-4 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          placeholder="ابحث بالاسم أو التخصص أو رقم الترخيص..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-card border border-border rounded-xl pr-12 pl-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground placeholder:text-muted-foreground"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Users className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-xl">لا توجد نتائج</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map(profile => (
            <div key={profile.id} className="bg-card border border-border rounded-2xl p-6 hover:border-primary/40 hover:shadow-lg transition-all">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-primary-foreground font-bold text-xl flex-shrink-0 shadow-lg">
                  {profile.fullName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-foreground text-lg truncate">{profile.fullName}</h3>
                    {profile.licenseNumber && <BadgeCheck className="w-4 h-4 text-blue-500 flex-shrink-0" />}
                  </div>
                  <span className="inline-flex items-center gap-1 mt-1 text-sm font-medium text-primary">
                    <Scale className="w-3.5 h-3.5" />
                    {ROLE_LABELS[profile.role] || profile.role}
                  </span>
                </div>
              </div>

              {profile.specialization && (
                <div className="flex items-start gap-2 text-sm text-muted-foreground mb-3">
                  <Star className="w-4 h-4 text-gold mt-0.5 flex-shrink-0" />
                  <span>{profile.specialization}</span>
                </div>
              )}

              {profile.licenseNumber && (
                <div className="text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 mb-3 font-mono">
                  رقم الترخيص: {profile.licenseNumber}
                </div>
              )}

              {profile.bio && (
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{profile.bio}</p>
              )}

              {profile.phone && (
                <a
                  href={`tel:${profile.phone}`}
                  className="flex items-center gap-2 text-sm text-primary hover:underline font-medium"
                >
                  <Phone className="w-4 h-4" />
                  {profile.phone}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
