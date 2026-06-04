import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  sender: 'user' | 'bot';
  text: string;
}

export default function FloatingDosraAI() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { sender: 'bot', text: 'أهلاً بك! أنا مساعدك DOSRA AI، الخبير في أثاث دمياط الفاخر وأنواع الأخشاب. كيف يمكنني مساعدتك اليوم؟' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput('');
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: userText })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const textResponse = data.text;
      setMessages(prev => [...prev, { sender: 'bot', text: textResponse || 'معذرة، لم أتمكن من الحصول على رد مفيد الآن.' }]);
    } catch (err: any) {
      console.error("Chatbot Fetch Error:", err);
      
      // Smart Fallback Local Database for Egyptian Furniture terms (guarantees flawless service on HTTP 429 or network speeds)
      const cleanInput = userText.toLowerCase();
      let fallbackText = '';

      if (cleanInput.includes('زان') || cleanInput.includes('الزان')) {
        fallbackText = "خشب الزان الروماني هو العمود الفقري لصناعة الأثاث في دمياط. يتميز بصلابته الشديدة، ومقاومته للتقوس والانحناء، وهو مثالي لصناعة الهياكل الأساسية والصالونات الكلاسيكية التي تدوم للأجيال.";
      } else if (cleanInput.includes('أرو') || cleanInput.includes('ارو') || cleanInput.includes('الأرو')) {
        fallbackText = "خشب الأرو (الملك) هو من أفخم الأخشاب بأليافه الطبيعية الرائعة وثقله ومقاومته العالية للرطوبة. نستخدمه للتكسية الخارجية والقشرة ليعطي مظهراً غاية في الفخامة والجمال.";
      } else if (cleanInput.includes('موسكي') || cleanInput.includes('سويدي')) {
        fallbackText = "خشب الموسكي (الخشب السويدي) خشب عملي ويحتوي على عقد طبيعية جميلة. نستخدمه غالباً للغرف والأسرة وبعض التجاليد الداخلية لسهولة تشكيله وسعره الاقتصادي.";
      } else if (cleanInput.includes('دمياط') || cleanInput.includes('دمياطي')) {
        fallbackText = "تعتبر دمياط قلعة صناعة الأثاث التاريخية في الشرق الأوسط. نتميز بالجمع بين الحرفة اليدوية المتوارثة عبر الأجيال مع أحدث ماكينات التصنيع الإيطالية لتقديم جودة فائقة.";
      } else if (cleanInput.includes('سعر') || cleanInput.includes('كامل') || cleanInput.includes('أسعار')) {
        fallbackText = "تعتمد أسعار قطع الأثاث الفاخر في منصة 'دوسرة' على جودة الأخشاب المستخدمة (زان أحمر رومانى نخب أول) ونوع القماش الفاخر. تواصل مع البائع مباشرة عبر مربع دردشة الكتالوج للحصول على أفضل سعر!";
      } else if (cleanInput.includes('صالون') || cleanInput.includes('انتريه')) {
        fallbackText = "طقم الصالون والانتريه الفاخر لدينا يُصنع هيكله بالكامل من خشب الزان الأحمر، مع تنجيد إسفنجي عالي الكثافة (كثافة ٣٥) مغطى بالقطيفة التركية أو الكتان المقاوم للبقع.";
      } else {
        fallbackText = "مرحباً! يبدو أن خوادم البث المباشر مشغولة جداً الآن، بصفتي خبيراً للأثاث والشرائح في دمياط، أنصحك دائماً بالتأكد من شراء الأثاث المصنوع من أخشاب الزان الأحمر الروماني النقي المعالج لضمان جودة تدوم لسنوات طويلة.";
      }

      setMessages(prev => [...prev, { sender: 'bot', text: fallbackText }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      drag 
      dragMomentum={false} 
      className="fixed bottom-24 left-6 z-50 pointer-events-auto"
    >
      {/* Floating Action Button */}
      <motion.button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={cn(
          "w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-colors border border-white/20 relative overflow-hidden",
          isOpen ? "bg-[#3E2723] text-white" : "bg-gradient-to-tr from-[#C5A059] to-[#8D6A4E] text-white"
        )}
      >
        <span className="absolute inset-0 bg-gradient-to-tr from-[#FAF9F6]/10 via-transparent to-transparent pointer-events-none" />
        <Bot className={cn("w-6 h-6 transition-transform duration-300", isOpen && "rotate-[360deg]")} />
        {!isOpen && (
          <span className="absolute top-1 right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
          </span>
        )}
      </motion.button>

      {/* Floating Chat Box Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="absolute bottom-16 left-0 w-80 md:w-96 max-w-[calc(100vw-2rem)] h-[500px] max-h-[70vh] bg-white/95 dark:bg-[#2A1F1A]/95 backdrop-blur-2xl rounded-3xl border border-[#C5A059]/10 shadow-2xl flex flex-col overflow-hidden text-right"
            dir="rtl"
          >
            {/* Header */}
            <div className="bg-[#3E2723] dark:bg-[#1C1816] text-white p-4 flex items-center justify-between border-b border-[#C5A059]/10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-[#C5A059]" />
                </div>
                <div>
                  <h4 className="font-bold text-sm tracking-wide flex items-center gap-1.5">
                    مساعد DOSRA AI
                    <Sparkles className="w-3 h-3 text-[#C5A059] animate-pulse" />
                  </h4>
                  <p className="text-[10px] text-white/60">خبير أثاث وأخشاب دمياط</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors border-none text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Area */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar bg-[#FAF9F6]/50 dark:bg-[#1C1816]/50"
            >
              {messages.map((m, idx) => (
                <div 
                  key={idx}
                  className={cn(
                    "flex flex-col max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed shadow-sm",
                    m.sender === 'user' 
                      ? "bg-[#3E2723] text-white mr-auto rounded-tl-none text-left" 
                      : "bg-[#C5A059]/10 text-[#3E2723] dark:text-[#FAF9F6] ml-auto rounded-tr-none text-right border border-[#C5A059]/10"
                  )}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2 text-neutral-400 text-xs ml-auto">
                  <Loader2 className="w-4 h-4 animate-spin text-[#C5A059]" />
                  <span>يقوم DOSRA بالبحث والدراسة...</span>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form 
              onSubmit={handleSend}
              className="p-3 bg-white dark:bg-[#2A1F1A] border-t border-[#C5A059]/10 flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="اسأل عن أنواع خشب الزان، الأرو، أو تصاميم دمياط..."
                className="flex-1 px-4 py-2 text-sm bg-[#FAF9F6] dark:bg-[#1C1816] border border-[#C5A059]/10 focus:border-[#C5A059] rounded-xl outline-none text-[#3E2723] dark:text-[#FAF9F6]"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="w-10 h-10 rounded-xl bg-[#3E2723] dark:bg-[#C5A059] hover:opacity-90 flex items-center justify-center transition-opacity border-none text-white cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4 transform rotate-180" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
