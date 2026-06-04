import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShoppingBag, Store } from 'lucide-react';
import { Button } from '@/src/components/ui/button';

export default function ChooseRoleScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen flex-col bg-neutral-100 dark:bg-neutral-900 px-6 py-12">
      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-3">Choose Your Path</h1>
          <p className="text-neutral-500 dark:text-neutral-400">How would you like to use DOSRA?</p>
        </motion.div>

        <div className="space-y-4">
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            onClick={() => navigate('/register', { state: { role: 'buyer' } })}
            className="w-full flex items-center p-6 border-2 border-transparent bg-white dark:bg-neutral-800 rounded-3xl shadow-glass hover:border-primary transition-all active:scale-95 group text-left"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mr-6 group-hover:bg-primary/20 transition-colors">
              <ShoppingBag className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-neutral-900 dark:text-white mb-1">Buy Furniture</h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">Browse categories and interact with AI tools</p>
            </div>
          </motion.button>

          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            onClick={() => navigate('/register', { state: { role: 'merchant' } })}
            className="w-full flex items-center p-6 border-2 border-transparent bg-white dark:bg-neutral-800 rounded-3xl shadow-glass hover:border-primary transition-all active:scale-95 group text-left"
          >
            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center mr-6 group-hover:bg-purple-500/20 transition-colors">
              <Store className="w-7 h-7 text-purple-500" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-neutral-900 dark:text-white mb-1">Sell Furniture</h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">Manage a workshop and showcase products</p>
            </div>
          </motion.button>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center"
        >
          <p className="text-neutral-500 dark:text-neutral-400">
            Already have an account?{' '}
            <button onClick={() => navigate('/login')} className="text-primary font-semibold hover:underline">
              Log In
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
