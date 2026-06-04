import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, Package, MessageSquare, Wand2, Settings, Cuboid } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useLanguage } from '@/src/lib/LanguageContext';

export default function MerchantLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const navItems = [
    { name: t('navDashboard') || 'Dashboard', path: '/merchant/dashboard', icon: LayoutDashboard },
    { name: t('navProducts') || 'Products', path: '/merchant/products', icon: Package },
    { name: t('navAIStudio') || 'Studio', path: '/merchant/ai-studio', icon: Wand2, special: true },
    { name: t('nav3DStudio') || '3D', path: '/merchant/3d-studio', icon: Cuboid },
    { name: t('navChatHub') || 'Chat', path: '/merchant/chat', icon: MessageSquare },
  ];

  return (
    <div className="flex h-screen bg-[#FAF9F6] dark:bg-[#1C1816] font-sans selection:bg-[#C5A059]/30">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 flex-col py-8 px-6 bg-white dark:bg-[#2A1F1A] border-r border-[#C5A059]/10 shadow-[4px_0_24px_rgba(62,39,35,0.02)] z-10">
        <div className="flex items-center gap-3 px-2 mb-12">
          <span style={{ fontFamily: 'Times New Roman, Times, serif' }} className="text-2xl tracking-[0.2em] text-[#3E2723] dark:text-[#FAF9F6] drop-shadow-sm">DOSRA</span>
        </div>
        <nav className="flex flex-col gap-3 flex-1">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                className={cn(
                  "flex items-center gap-4 px-4 h-14 rounded-2xl transition-all group w-full text-left font-bold tracking-wide",
                  isActive 
                    ? "bg-[#3E2723] dark:bg-[#C5A059]/10 text-white dark:text-[#C5A059] shadow-md shadow-[#3E2723]/10 dark:shadow-none" 
                    : "text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 hover:bg-[#FAF9F6] dark:hover:bg-[#1C1816]"
                )}
              >
                <Icon className={cn("w-5 h-5", item.special && !isActive && "text-[#C5A059]", isActive && "text-white dark:text-[#C5A059]")} />
                <span>{item.name}</span>
              </button>
            )
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-24 md:pb-0 relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#C5A059] rounded-full blur-[150px] opacity-[0.03] pointer-events-none" />
        <Outlet />
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 pointer-events-none px-6 pb-6">
        <div className="mx-auto w-full max-w-sm relative pointer-events-auto mt-10">
          
          {/* Floating Center Button */}
          <div className="absolute left-1/2 -top-6 -translate-x-1/2 z-20">
            <button 
              onClick={() => navigate('/merchant/ai-studio')}
              className={cn(
                "w-[56px] h-[56px] rounded-full flex items-center justify-center transition-transform active:scale-95 shadow-[0_10px_25px_rgba(197,160,89,0.5)]",
                location.pathname.startsWith('/merchant/ai-studio') 
                  ? "bg-[#3E2723] text-white" 
                  : "bg-gradient-to-tr from-[#C5A059] to-[#D4AF37] text-white"
              )}
            >
              <Wand2 className="w-[22px] h-[22px]" strokeWidth={2.5} />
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
              
              if (item.name === 'Studio') {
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
                      layoutId="merchantNavDot"
                      className="w-1.5 h-1.5 rounded-full bg-[#3E2723] dark:bg-[#C5A059] absolute bottom-2"
                    />
                  ) : (
                     <div className="w-1.5 h-1.5 absolute bottom-2" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
