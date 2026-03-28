import { ReactNode } from "react";
import { useLocation, Link } from "wouter";
import { useAuthStore } from "@/lib/store";
import { motion } from "framer-motion";
import { 
  Scale, 
  LayoutDashboard, 
  FolderOpen, 
  Calculator, 
  FileSignature, 
  BookOpen, 
  MessageSquareText, 
  LogOut,
  Menu,
  X,
  GraduationCap,
  Users
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const { user, logout } = useAuthStore();
  const [, navigate] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { href: "/dashboard", label: "لوحة القيادة", icon: LayoutDashboard },
    { href: "/cases", label: "القضايا", icon: FolderOpen },
    { href: "/inheritance", label: "حاسبة المواريث", icon: Calculator },
    { href: "/contracts", label: "العقود الذكية", icon: FileSignature },
    { href: "/laws", label: "المكتبة القانونية", icon: BookOpen },
    { href: "/ai", label: "المساعد الذكي", icon: MessageSquareText },
    { href: "/training", label: "التدريب القانوني", icon: GraduationCap },
    { href: "/directory", label: "دليل المحامين", icon: Users },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-primary text-primary-foreground">
        <div className="flex items-center gap-2">
          <Scale className="w-8 h-8 text-gold" />
          <span className="font-bold text-lg">منصة القضاء الذكية</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 right-0 z-40 w-72 bg-primary text-primary-foreground shadow-2xl flex flex-col transition-transform duration-300 ease-in-out md:relative md:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
      )}>
        <div className="p-6 flex items-center gap-3 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold to-yellow-600 flex items-center justify-center shadow-lg shadow-gold/20">
            <Scale className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="font-bold text-xl leading-tight">القضاء الذكي</h1>
            <p className="text-xs text-gold/80">SmartJudi Platform</p>
          </div>
        </div>

        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center font-bold text-xl text-gold border border-gold/30">
              {user?.fullName?.charAt(0) || "م"}
            </div>
            <div>
              <p className="font-semibold">{user?.fullName || "مستخدم"}</p>
              <p className="text-sm text-muted-foreground capitalize">{user?.role === 'sharia_secretary' ? 'أمين شرعي' : user?.role || 'محامي'}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href || (location.startsWith(item.href) && item.href !== '/dashboard');
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                  isActive 
                    ? "bg-gold/15 text-gold font-semibold shadow-inner border border-gold/20" 
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                )}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <item.icon className={cn("w-5 h-5 transition-transform duration-200", isActive ? "scale-110" : "group-hover:scale-110")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-white/70 hover:bg-destructive/20 hover:text-destructive transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden relative">
        {/* Subtle background decoration */}
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-primary/5 to-transparent -z-10 pointer-events-none" />
        
        <div className="p-6 md:p-8 lg:p-10 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {children}
          </motion.div>
        </div>
      </main>
      
      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}
