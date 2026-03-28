import { useState } from "react";
import { useLocation } from "wouter";
import { useLoginUser } from "@workspace/api-client-react";
import { useAuthStore } from "@/lib/store";
import { motion } from "framer-motion";
import { Scale, Loader2, Lock, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [, navigate] = useLocation();
  const { setAuth } = useAuthStore();
  const { toast } = useToast();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const loginMutation = useLoginUser();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(
      { data: { email, password } },
      {
        onSuccess: (data) => {
          setAuth(data.token, data.user);
          toast({
            title: "تم تسجيل الدخول بنجاح",
            description: `أهلاً بك، ${data.user.fullName}`,
          });
          navigate("/dashboard");
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "فشل تسجيل الدخول",
            description: "تأكد من صحة البريد الإلكتروني وكلمة المرور",
          });
        }
      }
    );
  };

  return (
    <div dir="rtl" className="min-h-screen bg-primary flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0 opacity-20 mix-blend-overlay">
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
          alt="Islamic Geometric Background" 
          className="w-full h-full object-cover"
        />
      </div>
      
      {/* Radial Gradient overlay */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/50 via-primary to-primary"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
          className="flex justify-center"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-gold to-yellow-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-gold/20 mb-6">
            <Scale className="w-10 h-10 text-primary" />
          </div>
        </motion.div>
        <h2 className="text-center text-3xl font-extrabold text-white">
          منصة القضاء الذكية
        </h2>
        <p className="mt-2 text-center text-sm text-gold/80">
          النظام المتكامل لإدارة الشؤون القانونية والشرعية
        </p>
      </div>

      <motion.div 
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10"
      >
        <div className="bg-card py-8 px-4 shadow-2xl sm:rounded-3xl sm:px-10 border border-white/10 backdrop-blur-xl">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pr-10 pl-3 py-3 border-2 border-border rounded-xl focus:ring-gold focus:border-gold bg-background text-foreground transition-all placeholder:text-muted-foreground"
                  placeholder="name@example.com"
                  dir="ltr"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                كلمة المرور
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-muted-foreground" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pr-10 pl-3 py-3 border-2 border-border rounded-xl focus:ring-gold focus:border-gold bg-background text-foreground transition-all"
                  placeholder="••••••••"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-gold focus:ring-gold border-border rounded cursor-pointer"
                />
                <label htmlFor="remember-me" className="mr-2 block text-sm text-foreground cursor-pointer">
                  تذكرني
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-semibold text-gold hover:text-gold/80 transition-colors">
                  نسيت كلمة المرور؟
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loginMutation.isPending}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg shadow-gold/20 text-sm font-bold text-primary bg-gradient-to-r from-gold to-yellow-500 hover:from-yellow-400 hover:to-gold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gold transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:transform-none"
              >
                {loginMutation.isPending ? (
                  <Loader2 className="animate-spin w-5 h-5 text-primary" />
                ) : (
                  "تسجيل الدخول"
                )}
              </button>
            </div>
          </form>
          
          <div className="mt-6 text-center text-sm">
             <span className="text-muted-foreground">ليس لديك حساب؟ </span>
             <a href="#" className="font-bold text-gold hover:underline">إنشاء حساب جديد</a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
