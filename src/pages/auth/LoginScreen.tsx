import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { supabase } from '@/src/lib/supabase';
import { Eye, EyeOff, Sofa } from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';

export default function LoginScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const message = location.state?.message;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { setGuest } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    // Mock login bypassing for visual showcase if needed, but keeping actual supabase
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw signInError;
      
      const role = data.user?.user_metadata?.role;
          if (data.user?.email === 'dosra@dosra.com') {
            navigate('/admin/dashboard');
          } else if (role === 'merchant') {
             navigate('/merchant/dashboard');
          } else {
             navigate('/home');
          }

        } catch (err: any) {
          // If admin fails to login, perhaps they're not registered yet, we could auto-register them but standard error handling is fine.
          setError(err.message || 'Invalid email or password.');
        } finally {
          setLoading(false);
        }
      };

      const handleGuestLogin = () => {
        setGuest(true);
        navigate('/');
      };

  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center overflow-hidden font-sans">
      {/* Background Image */}
      <img 
        src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200" 
        className="absolute inset-0 w-full h-full object-cover brightness-[0.6] grayscale-[20%]"
        alt="Background" 
      />
      
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20"></div>

      <div className="relative z-10 w-full max-w-sm px-6 flex flex-col items-center">
        
        {/* Logo and Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-col items-center mb-8"
        >
          <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-4 border border-white/20">
             <Sofa className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-wider text-white mb-6">DOSRA</h1>
          <h2 className="text-2xl font-semibold text-white">Welcome back</h2>
          {message && <p className="mt-2 text-[#8DE0E6] font-medium text-sm">{message}</p>}
        </motion.div>

        {/* Login Card */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="w-full bg-white/20 backdrop-blur-xl rounded-[2.5rem] border border-white/30 p-8 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] mb-6"
        >
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="relative">
              <Input 
                type="text" 
                placeholder="Email or Username" 
                className="w-full h-14 bg-white/20 border border-white/30 text-white placeholder:text-white/70 rounded-full px-6 focus-visible:ring-1 focus-visible:ring-white/50 backdrop-blur-md" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="relative">
              <Input 
                type={showPassword ? "text" : "password"} 
                placeholder="Password" 
                className="w-full h-14 bg-white/20 border border-white/30 text-white placeholder:text-white/70 rounded-full px-6 pr-12 focus-visible:ring-1 focus-visible:ring-white/50 backdrop-blur-md" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button 
                type="button" 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white transition-colors"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            {error && <p className="text-red-400 text-sm px-2">{error}</p>}

            <Button type="submit" className="w-full h-14 mt-4 rounded-full bg-gradient-to-r from-white via-white to-[#e0f7fa] text-neutral-900 font-bold text-lg hover:opacity-90 shadow-lg border-none" disabled={loading}>
              {loading ? '...' : 'Login'}
            </Button>
            
            <Button type="button" onClick={handleGuestLogin} className="w-full h-14 mt-2 rounded-full bg-transparent border border-white/40 text-white font-bold text-lg hover:bg-white/10 transition-colors">
              Continue as Guest
            </Button>
          </form>
        </motion.div>

        {/* Footer Link */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          onClick={() => navigate('/choose-role')}
          className="text-white hover:text-[#e0f7fa] font-medium transition-colors"
        >
          Register for an Account
        </motion.button>
      </div>
    </div>
  );
}
