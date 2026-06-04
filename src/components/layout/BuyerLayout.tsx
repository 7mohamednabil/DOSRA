import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Search, LayoutGrid, Cuboid, User, MessageCircle } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import FloatingDosraAI from '../chat/FloatingDosraAI';
import { useLanguage } from '@/src/lib/LanguageContext';

export default function BuyerLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const navItems = [
    { name: t('navHome'), path: '/home', icon: Home },
    { name: t('navExplore'), path: '/discover', icon: Search },
    { name: t('navAIStudio'), path: '/ai-studio', icon: LayoutGrid },
    { name: t('nav3DStudio'), path: '/3d-studio', icon: Cuboid },
    { name: t('navProfile'), path: '/profile', icon: User },
  ];

  const hideBottomNav = location.pathname.includes('/product/') || location.pathname.includes('/chat/') || location.pathname === '/chat' || location.pathname.includes('/store/') || location.pathname.includes('/3d-studio');

  return (
    <div className="flex flex-col h-[100dvh] bg-[#FAF9F6] dark:bg-[#1C1816] font-sans overflow-hidden">
      
      {/* Top Desktop Navigation */}
      <header className="hidden md:flex justify-between items-center px-12 py-5 bg-white/90 dark:bg-[#2A1F1A]/90 backdrop-blur-xl border-b border-[#C5A059]/10 shadow-[0_4px_24px_rgba(62,39,35,0.02)] sticky top-0 z-50">
        <div style={{ fontFamily: 'Times New Roman, Times, serif' }} className="text-2xl font-bold tracking-[0.2em] text-[#3E2723] dark:text-[#FAF9F6] cursor-pointer" onClick={() => navigate('/home')}>
          DOSRA
        </div>
        <nav className="flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all font-bold text-sm",
                  isActive 
                    ? "bg-[#3E2723] text-white dark:bg-[#C5A059] dark:text-[#1C1816] shadow-sm" 
                    : "text-[#7A7265] dark:text-[#FAF9F6]/60 hover:bg-[#FAF9F6] dark:hover:bg-[#1C1816]"
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </button>
            );
          })}
          
          {/* Custom chat routing on desktop bar */}
          <button
            onClick={() => navigate('/chat')}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all font-bold text-sm",
              location.pathname.startsWith('/chat')
                ? "bg-[#3E2723] text-white dark:bg-[#C5A059] dark:text-[#1C1816] shadow-sm"
                : "text-[#7A7265] dark:text-[#FAF9F6]/60 hover:bg-[#FAF9F6] dark:hover:bg-[#1C1816]"
            )}
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t('navChatHub')}</span>
          </button>
        </nav>
      </header>

      {/* Optional Top Logo Brand Bar (Fixed on Mobile Only) */}
      {!hideBottomNav && (
        <div className="md:hidden absolute top-0 left-0 right-0 z-50 pointer-events-none flex justify-center pt-10">
           <span style={{ fontFamily: 'Times New Roman, Times, serif' }} className="text-xl tracking-[0.2em] text-[#3E2723] dark:text-[#FAF9F6] drop-shadow-md">DOSRA</span>
        </div>
      )}

      {/* Main Content */}
      <div className={cn("flex-1 overflow-y-auto no-scrollbar", hideBottomNav ? "pb-0" : "pb-28 md:pb-0")}>
        <Outlet />
      </div>

      {/* Floating Free AI Chatbot Widget */}
      <FloatingDosraAI />

      {/* Luxury Bottom Navigation */}
      <AnimatePresence>
        {!hideBottomNav && (
          <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 pointer-events-none pb-6 px-6">
            <motion.div 
               initial={{ y: 100, opacity: 0 }}
               animate={{ y: 0, opacity: 1 }}
               exit={{ y: 100, opacity: 0 }}
               transition={{ type: 'spring', stiffness: 300, damping: 30 }}
               className="mx-auto w-full max-w-sm relative pointer-events-auto mt-10"
            >
               {/* Floating Center Button */}
              <div className="absolute left-1/2 -top-6 -translate-x-1/2 z-20">
                <button 
                  onClick={() => navigate('/ai-studio')}
                  className={cn(
                    "w-[56px] h-[56px] rounded-full flex items-center justify-center transition-transform active:scale-95 shadow-[0_10px_25px_rgba(197,160,89,0.5)]",
                    location.pathname.startsWith('/ai-studio') 
                      ? "bg-[#3E2723] text-white" 
                      : "bg-gradient-to-tr from-[#C5A059] to-[#D4AF37] text-white"
                  )}
                >
                  <LayoutGrid className="w-[22px] h-[22px]" strokeWidth={2.5} />
                </button>
              </div>

               {/* The Curving Glass Bar */}
              <div 
                className="bg-white/60 dark:bg-[#2A1F1A]/70 backdrop-blur-2xl border-t border-white/50 dark:border-[#C5A059]/20 shadow-[0_-8px_30px_rgb(0,0,0,0.06)] rounded-[2rem] px-2 h-[72px] flex justify-between items-center relative"
                style={{
                  WebkitMaskImage: 'radial-gradient(circle at 50% 12px, transparent 36px, black 37px)',
                  maskImage: 'radial-gradient(circle at 50% 12px, transparent 36px, black 37px)'
                }}
              >
                {navItems.map((item) => {
                  const isActive = location.pathname.startsWith(item.path);
                  const Icon = item.icon;
                  
                  if (item.name === t('navAIStudio')) {
                     return <div key="spacer" className="w-[60px]" />;
                  }

                  return (
                    <button
                      key={item.name}
                      onClick={() => navigate(item.path)}
                      className="relative flex flex-col items-center justify-center w-[60px] h-full transition-all active:scale-95"
                    >
                      <Icon 
                        className={cn("w-6 h-6 mb-1 relative z-10 transition-colors duration-300", 
                          isActive ? "text-[#3E2723] dark:text-[#C5A059]" : "text-[#7A7265] dark:text-[#FAF9F6]/40"
                        )} 
                        strokeWidth={isActive ? 2.5 : 2}
                      />
                      {isActive ? (
                        <motion.div 
                          layoutId="buyerNavDot"
                          className="w-1.5 h-1.5 rounded-full bg-[#3E2723] dark:bg-[#C5A059] absolute bottom-2"
                        />
                      ) : (
                         <div className="w-1.5 h-1.5 absolute bottom-2" />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
