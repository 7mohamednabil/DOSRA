import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

export default function SplashScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/welcome');
    }, 2800);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="flex h-[100dvh] w-full items-center justify-center bg-white dark:bg-[#1C1816] overflow-hidden relative">
      <AnimatePresence>
        <motion.div
          key="splash"
          initial={{ filter: 'blur(20px)', opacity: 0, scale: 0.95 }}
          animate={{ filter: 'blur(0px)', opacity: 1, scale: 1 }}
          exit={{ opacity: 0, filter: 'blur(10px)', scale: 1.05 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex flex-col items-center justify-center"
        >
          <motion.h1 
            initial={{ y: 20 }}
            animate={{ y: 0 }}
            transition={{ delay: 0.2, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontFamily: 'Times New Roman, Times, serif' }}
            className="text-5xl md:text-6xl font-normal tracking-[0.2em] text-[#3E2723] dark:text-[#FAF9F6]"
          >
            DOSRA
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: '40px' }}
            transition={{ delay: 1, duration: 0.8, ease: "easeOut" }}
            className="h-[1px] bg-[#C5A059] mt-6 mb-4"
          />

          <motion.p
            initial={{ opacity: 0, y: 10, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 1.2, duration: 1, ease: "easeOut" }}
            className="text-[11px] md:text-[12px] text-[#3E2723]/60 dark:text-[#FAF9F6]/60 tracking-[0.3em] uppercase font-sans"
          >
            Artisanship & Elegance
          </motion.p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
