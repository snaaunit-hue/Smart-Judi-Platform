import { useState } from "react";
import { useLocation } from "wouter";
import { useAuthStore } from "@/lib/store";
import { Scale, User, Mail, Lock, Phone, IdCard, Building } from "lucide-react";
import { motion } from "framer-motion";

const ROLE_OPTIONS = [
  { value: "lawyer", label: "محامي", description: "للمحامين وأصحاب مكاتب المحاماة" },
  { value: "sharia_secretary", label: "أمين شرعي", description: "لأمناء الشريعة والموثقين" },
  { value: "trainee", label: "متدرب", description: "للطلاب والمتدربين في مجال القانون" },
  { value: "citizen", label: "مواطن", description: "للمواطنين الباحثين عن استشارة قانونية" },
];

export default function Register() {
  const [, navigate] = useLocation();
  const { setAuth } = useAuthStore();
  const [form, setForm] = useState({
    fullName: "", email: "", password: "", confirmPassword: "",
    role: "citizen", phone: "", licenseNumber: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          password: form.password,
          role: form.role,
          phone: form.phone || undefined,
          licenseNumber: form.licenseNumber || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "فشل إنشاء الحساب");
        return;
      }
      setAuth(data.token, data.user);
      navigate("/dashboard");
    } catch {
      setError("خطأ في الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-background flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-primary/80" />
        <div className="relative z-10 text-center text-primary-foreground px-12">
          <div className="w-24 h-24 mx-auto mb-8 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center border border-white/20">
            <Scale className="w-14 h-14 text-gold" />
          </div>
          <h1 className="text-4xl font-bold mb-4">منصة القضاء الذكية</h1>
          <p className="text-xl text-white/80 mb-8">إنشاء حساب جديد</p>
          <div className="grid grid-cols-2 gap-4 text-right">
            {ROLE_OPTIONS.map(r => (
              <div key={r.value} className="bg-white/10 backdrop-blur rounded-xl p-4 border border-white/10">
                <p className="font-bold text-gold">{r.label}</p>
                <p className="text-xs text-white/70 mt-1">{r.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="mb-8 text-center lg:text-right">
            <h2 className="text-3xl font-bold text-foreground">إنشاء حساب</h2>
            <p className="text-muted-foreground mt-2">انضم إلى منصة القضاء الذكية</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">نوع الحساب</label>
              <div className="grid grid-cols-2 gap-2">
                {ROLE_OPTIONS.map(r => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setForm({ ...form, role: r.value })}
                    className={`p-3 rounded-xl border text-right text-sm transition-all ${
                      form.role === r.value
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-border text-muted-foreground hover:border-primary/50"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Full Name */}
            <div className="relative">
              <User className="absolute top-1/2 -translate-y-1/2 right-4 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                required
                placeholder="الاسم الكامل"
                value={form.fullName}
                onChange={e => setForm({ ...form, fullName: e.target.value })}
                className="w-full bg-card border border-border rounded-xl pr-11 pl-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground"
              />
            </div>

            {/* Email */}
            <div className="relative">
              <Mail className="absolute top-1/2 -translate-y-1/2 right-4 w-4 h-4 text-muted-foreground" />
              <input
                type="email"
                required
                placeholder="البريد الإلكتروني"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full bg-card border border-border rounded-xl pr-11 pl-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground"
              />
            </div>

            {/* Phone */}
            <div className="relative">
              <Phone className="absolute top-1/2 -translate-y-1/2 right-4 w-4 h-4 text-muted-foreground" />
              <input
                type="tel"
                placeholder="رقم الهاتف"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                className="w-full bg-card border border-border rounded-xl pr-11 pl-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground"
              />
            </div>

            {/* License (for lawyer/secretary) */}
            {(form.role === "lawyer" || form.role === "sharia_secretary") && (
              <div className="relative">
                <IdCard className="absolute top-1/2 -translate-y-1/2 right-4 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="رقم الترخيص / الإجازة"
                  value={form.licenseNumber}
                  onChange={e => setForm({ ...form, licenseNumber: e.target.value })}
                  className="w-full bg-card border border-border rounded-xl pr-11 pl-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground"
                />
              </div>
            )}

            {/* Password */}
            <div className="relative">
              <Lock className="absolute top-1/2 -translate-y-1/2 right-4 w-4 h-4 text-muted-foreground" />
              <input
                type="password"
                required
                placeholder="كلمة المرور"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full bg-card border border-border rounded-xl pr-11 pl-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground"
              />
            </div>

            {/* Confirm Password */}
            <div className="relative">
              <Lock className="absolute top-1/2 -translate-y-1/2 right-4 w-4 h-4 text-muted-foreground" />
              <input
                type="password"
                required
                placeholder="تأكيد كلمة المرور"
                value={form.confirmPassword}
                onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                className="w-full bg-card border border-border rounded-xl pr-11 pl-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground"
              />
            </div>

            {error && (
              <div className="bg-destructive/10 border border-destructive/30 text-destructive text-sm rounded-xl px-4 py-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 shadow-lg"
            >
              {loading ? "جاري إنشاء الحساب..." : "إنشاء الحساب"}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            لديك حساب بالفعل؟{" "}
            <a href="/login" className="text-primary font-semibold hover:underline">
              تسجيل الدخول
            </a>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
