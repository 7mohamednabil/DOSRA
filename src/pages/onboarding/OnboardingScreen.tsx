import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/src/components/ui/button';
import { ChevronRight } from 'lucide-react';

const onboardingData = [
  {
    id: 1,
    title: "Visualize Before You Buy",
    description: "Use our advanced AI to see how furniture looks in your own room before making a decision.",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1000",
  },
  {
    id: 2,
    title: "Direct from Workshops",
    description: "Connect directly with Damietta's skilled craftsmen and authentic furniture merchants.",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1000",
  },
  {
    id: 3,
    title: "Custom Requests",
    description: "Design your dream furniture and receive competitive offers from multiple workshops.",
    image: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=1000",
  }
];

export default function OnboardingScreen() {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    if (currentIndex < onboardingData.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      navigate('/choose-role');
    }
  };

  const handleSkip = () => {
    navigate('/choose-role');
  };

  return (
    <div className="flex h-screen flex-col bg-neutral-100 dark:bg-neutral-900 overflow-hidden">
      <div className="flex justify-end p-6">
        <Button variant="ghost" onClick={handleSkip} className="text-neutral-500 font-medium">Skip</Button>
      </div>

      <div className="flex-1 relative flex flex-col items-center justify-center px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center text-center w-full max-w-sm"
          >
            <div className="w-64 h-64 mb-10 overflow-hidden rounded-[2.5rem] shadow-glass relative">
              <img 
                src={onboardingData[currentIndex].image} 
                alt="Onboarding" 
                className="w-full h-full object-cover"
              />
            </div>
            
            <h2 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white mb-4">
              {onboardingData[currentIndex].title}
            </h2>
            <p className="text-neutral-500 dark:text-neutral-400 text-lg">
              {onboardingData[currentIndex].description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="p-8 flex flex-col items-center gap-8 mb-4">
        {/* Pagination Dots */}
        <div className="flex gap-2">
          {onboardingData.map((_, index) => (
            <div 
              key={index} 
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentIndex ? 'w-8 bg-primary' : 'w-2 bg-neutral-300 dark:bg-neutral-700'
              }`}
            />
          ))}
        </div>

        <Button size="lg" className="w-full max-w-sm rounded-full h-14 text-lg" onClick={handleNext}>
          {currentIndex === onboardingData.length - 1 ? 'Get Started' : 'Next'}
        </Button>
      </div>
    </div>
  );
}
