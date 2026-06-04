import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { supabase } from '@/src/lib/supabase';
import { ArrowLeft, Mail, Lock, User, Phone } from 'lucide-react';

export default function RegisterScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const role = location.state?.role || 'buyer'; // default to buyer if not specified
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
            phone: formData.phone,
            role: role,
            approved: role === 'buyer' // Buyers are approved immediately, merchants are pending
          }
        }
      });

      if (signUpError) throw signUpError;
      
      // Navigate to success or check email page
      // For now, redirect to login
      navigate('/login', { state: { message: 'Registration successful! Please login.' } });

    } catch (err: any) {
      setError(err.message || 'An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-neutral-100 dark:bg-neutral-900 px-6 py-8">
      <button 
        onClick={() => navigate(-1)}
        className="w-10 h-10 flex items-center justify-center rounded-full bg-white dark:bg-neutral-800 shadow-sm mb-8"
      >
        <ArrowLeft className="w-5 h-5 text-neutral-900 dark:text-neutral-100" />
      </button>

      <div className="flex-1 max-w-md mx-auto w-full">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">Create Account</h1>
          <p className="text-neutral-500 dark:text-neutral-400 mb-8">
            Register as a <span className="font-semibold text-primary capitalize">{role}</span> to join DOSRA.
          </p>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <Input 
                name="fullName"
                type="text" 
                placeholder="Full Name" 
                className="pl-12 bg-white/80 dark:bg-neutral-800/80" 
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>
            
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <Input 
                name="email"
                type="email" 
                placeholder="Email Address" 
                className="pl-12 bg-white/80 dark:bg-neutral-800/80" 
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <Input 
                name="phone"
                type="tel" 
                placeholder="Phone Number" 
                className="pl-12 bg-white/80 dark:bg-neutral-800/80" 
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
              <Input 
                name="password"
                type="password" 
                placeholder="Password" 
                className="pl-12 bg-white/80 dark:bg-neutral-800/80" 
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
              />
            </div>

            {error && <p className="text-error text-sm mt-2">{error}</p>}

            <Button type="submit" size="lg" className="w-full mt-8 rounded-full" disabled={loading}>
              {loading ? 'Creating Account...' : 'Sign Up'}
            </Button>
          </form>
          
          <p className="mt-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
            By creating an account, you agree to DOSRA's <br/>
            <a href="#" className="font-semibold text-neutral-900 dark:text-white underline">Terms</a> and <a href="#" className="font-semibold text-neutral-900 dark:text-white underline">Privacy Policy</a>.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
