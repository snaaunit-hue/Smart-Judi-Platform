import { useState } from "react";
import Layout from "@/components/Layout";
import { useAuthStore } from "@/lib/store";
import { MessageSquareText, Send, Bot, User, Loader2, Scale, BookOpen, FileText, Gavel } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  sources?: { type: string; reference: string; excerpt: string }[];
  timestamp: Date;
}

const QUICK_QUESTIONS = [
  { label: "كيف أحسب المواريث؟", icon: Scale },
  { label: "ما هي إجراءات رفع الدعوى؟", icon: Gavel },
  { label: "ما هي شروط عقد الزواج؟", icon: FileText },
  { label: "أحكام الطلاق والخلع", icon: BookOpen },
];

export default function AiAssistant() {
  const { token } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "assistant",
      content: "السلام عليكم ورحمة الله وبركاته\n\nأنا المساعد القانوني الذكي لمنصة القضاء الذكية. يمكنني مساعدتك في:\n\n• الأسئلة القانونية المتعلقة بالتشريعات اليمنية\n• أحكام الشريعة الإسلامية والفقه\n• إجراءات التقاضي والمرافعات\n• أحكام الأحوال الشخصية (الزواج، الطلاق، الميراث)\n\nكيف يمكنني مساعدتك اليوم؟",
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [queryType, setQueryType] = useState<"legal" | "sharia" | "procedure" | "general">("general");

  const sendMessage = async (question: string) => {
    if (!question.trim() || isLoading) return;

    const userMessage: Message = {
      id: messages.length,
      role: "user",
      content: question,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/ai/query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ question, queryType }),
      });

      const data = await res.json();
      const assistantMessage: Message = {
        id: messages.length + 1,
        role: "assistant",
        content: data.answer || "عذراً، لم أتمكن من معالجة سؤالك. يرجى المحاولة مرة أخرى.",
        sources: data.sources,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch {
      setMessages(prev => [...prev, {
        id: prev.length,
        role: "assistant",
        content: "عذراً، حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.",
        timestamp: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-lg">
              <MessageSquareText className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">المساعد القانوني الذكي</h1>
              <p className="text-sm text-muted-foreground">يجيب على أسئلتك القانونية والشرعية</p>
            </div>
          </div>
          <select
            value={queryType}
            onChange={(e) => setQueryType(e.target.value as any)}
            className="border border-border rounded-xl px-4 py-2 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="general">عام</option>
            <option value="legal">قانوني</option>
            <option value="sharia">شرعي</option>
            <option value="procedure">إجراءات</option>
          </select>
        </div>

        {/* Quick Questions */}
        {messages.length === 1 && (
          <div className="grid grid-cols-2 gap-3 mb-4">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q.label}
                onClick={() => sendMessage(q.label)}
                className="flex items-center gap-3 p-4 bg-card border border-border rounded-xl text-sm text-right hover:bg-primary/5 hover:border-primary/30 transition-colors text-foreground"
              >
                <q.icon className="w-5 h-5 text-primary flex-shrink-0" />
                {q.label}
              </button>
            ))}
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-gold/20 text-primary"
                }`}>
                  {msg.role === "user" ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                <div className={`max-w-[75%] ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col`}>
                  <div className={`rounded-2xl px-5 py-4 whitespace-pre-wrap text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-md"
                      : "bg-card border border-border text-foreground rounded-tl-md"
                  }`}>
                    {msg.content}
                  </div>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {msg.sources.map((s, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 border border-border/50">
                          <BookOpen className="w-3 h-3 mt-0.5 flex-shrink-0 text-primary" />
                          <div>
                            <span className="font-medium text-foreground">{s.reference}</span>
                            {s.excerpt && <span className="block mt-0.5">{s.excerpt}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <span className="text-xs text-muted-foreground mt-1">
                    {msg.timestamp.toLocaleTimeString("ar-YE", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {isLoading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
              <div className="w-9 h-9 rounded-full bg-gold/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div className="bg-card border border-border rounded-2xl rounded-tl-md px-5 py-4 flex items-center gap-2 text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">جاري التفكير...</span>
              </div>
            </motion.div>
          )}
        </div>

        {/* Input */}
        <div className="flex gap-3 items-end">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder="اكتب سؤالك القانوني أو الشرعي هنا..."
              rows={2}
              className="w-full bg-card border border-border rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
            className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 hover:opacity-90 transition-opacity disabled:opacity-40 shadow-lg"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </Layout>
  );
}
