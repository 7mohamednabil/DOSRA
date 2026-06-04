import React, { useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Lock, ShieldCheck, Key, LogOut } from 'lucide-react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/src/contexts/AuthContext';

export default function AdminSettings() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updating, setUpdating] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    setUpdating(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      toast.success('Superadmin password updated successfully!');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update password.');
    } finally {
      setUpdating(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex flex-col min-h-screen bg-neutral-100 dark:bg-neutral-900 pb-24 font-sans text-neutral-800 dark:text-white">
      <div className="bg-white dark:bg-neutral-800 px-8 pt-8 pb-6 border-b border-neutral-200 dark:border-neutral-800 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Settings</h1>
          <p className="text-neutral-500 mt-1">Manage global platform credentials and controls.</p>
        </div>
        <Button onClick={handleLogout} variant="outline" className="border-red-500/30 text-red-500 bg-red-100/10 hover:bg-red-500 hover:text-white rounded-full">
           <LogOut className="w-4 h-4 mr-1.5" /> Sign Out
        </Button>
      </div>

      <div className="p-8 max-w-xl mx-auto w-full mt-6 space-y-6">
         <div className="bg-white dark:bg-neutral-800 p-8 rounded-3xl shadow-sm border border-neutral-100 dark:border-neutral-800">
             <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-500 flex items-center justify-center">
                   <Key className="w-5 h-5" />
                </div>
                <div>
                   <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Security Override</h2>
                   <p className="text-xs text-neutral-400 font-medium">Bypass legacy default passwords to harden your control panel.</p>
                </div>
             </div>

             <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-neutral-500 dark:text-neutral-400 mb-2 block uppercase tracking-wider">New Secure Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <Input 
                      type="password" 
                      placeholder="Minimum 6 characters" 
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className="pl-12 h-12 bg-neutral-50/50 dark:bg-neutral-900/50 border-neutral-200 dark:border-neutral-800"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-500 dark:text-neutral-400 mb-2 block uppercase tracking-wider">Confirm New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <Input 
                      type="password" 
                      placeholder="Repeat secure password" 
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      className="pl-12 h-12 bg-neutral-50/50 dark:bg-neutral-900/50 border-neutral-200 dark:border-neutral-800"
                      required
                    />
                  </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={updating}
                  className="w-full h-12 rounded-full font-bold bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:opacity-90 flex items-center justify-center gap-2 mt-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {updating ? 'Securing account...' : 'Commit Password Change'}
                </Button>
             </form>
         </div>
      </div>
    </div>
  );
}
