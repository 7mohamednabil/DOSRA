import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

export default function WelcomeScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-[100dvh] bg-[#FAF9F6] selection:bg-[#C5A059]/30 relative overflow-hidden">
      {/* Background Image Setup */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=2000" 
          alt="Premium Architecture" 
          className="w-full h-full object-cover object-center scale-105"
        />
        {/* Soft white overlay at the top, fading into Deep Walnut Brown at the bottom */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-[#3E2723]" />
      </div>

      {/* Top Text / Logo Replacement */}
      <div className="absolute top-0 left-0 right-0 z-20 pt-16 flex justify-center pointer-events-none">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          style={{ fontFamily: 'Times New Roman, Times, serif' }}
          className="text-2xl tracking-[0.2em] text-[#3E2723] font-normal drop-shadow-xl"
        >
          DOSRA
        </motion.h1>
      </div>
      
      {/* Bottom Content Area */}
      <div className="absolute bottom-0 left-0 right-0 z-20 px-8 pb-12 pt-32 bg-gradient-to-t from-[#3E2723] via-[#3E2723]/90 to-transparent flex flex-col items-center">
        
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-8"
        >
           <h2 className="text-[2.2rem] leading-tight font-extrabold text-white tracking-tight drop-shadow-lg">
             Discover Your <br/>
             <span className="font-serif italic font-normal tracking-wide">Dream Home</span>
           </h2>
           <p className="mt-4 text-[13px] text-white/80 font-medium max-w-xs mx-auto drop-shadow-md">
             Your Journey to Finding the Ideal Place to Live Starts Here.
           </p>
        </motion.div>

        {/* Carousel indicators (visual mockup) */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex gap-2 mb-10"
        >
          <div className="w-6 h-1.5 rounded-full bg-white"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-white/30"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-white/30"></div>
        </motion.div>

        {/* Custom Pill Button strictly matching reference */}
        <motion.button
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
          onClick={() => navigate('/onboarding')}
          className="relative flex items-center justify-between w-full max-w-[300px] h-16 bg-[#FAF9F6] rounded-full pl-8 pr-2 shadow-[0_12px_30px_rgba(62,39,35,0.4)] active:scale-[0.98] transition-transform"
        >
          <span className="text-[#3E2723] font-bold text-[15px]">Get started</span>
          <div className="w-12 h-12 rounded-full bg-[#8D6A4E] text-white flex items-center justify-center shadow-inner">
            <ArrowRight strokeWidth={2} className="w-5 h-5" />
          </div>
        </motion.button>
        
        {/* Subtle Sign in */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          onClick={() => navigate('/login')}
          className="mt-6 text-xs text-white/70 font-semibold"
        >
          Already have an account? <span className="text-white hover:underline pointer-events-auto">Sign In</span>
        </motion.button>

      </div>
    </div>
  );
}
