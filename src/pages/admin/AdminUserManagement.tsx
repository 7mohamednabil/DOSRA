import React, { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Users, Shield, ShieldAlert, CheckCircle, Ban, RefreshCw, Star, UserCheck } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { toast } from 'react-toastify';

export default function AdminUserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState<'all' | 'buyer' | 'merchant'>('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (err: any) {
      toast.error('Failed to load user records.');
    } finally {
      setLoading(false);
    }
  };

  const toggleBan = async (user: any) => {
    const nextBanStatus = !user.is_banned;
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_banned: nextBanStatus })
        .eq('id', user.id);

      if (error) throw error;
      
      toast.success(nextBanStatus ? 'User successfully banned.' : 'User successfully unbanned.');
      setUsers(users.map(u => u.id === user.id ? { ...u, is_banned: nextBanStatus } : u));
    } catch (err: any) {
      toast.error('Action failed: Insufficient SQL permissions.');
    }
  };

  const toggleVerification = async (user: any) => {
    const nextVerifyStatus = !user.is_verified;
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_verified: nextVerifyStatus })
        .eq('id', user.id);

      if (error) throw error;
      
      toast.success(nextVerifyStatus ? 'Merchant verified badge granted!' : 'Merchant verified badge removed.');
      setUsers(users.map(u => u.id === user.id ? { ...u, is_verified: nextVerifyStatus } : u));
    } catch (err: any) {
      toast.error('Action failed: Insufficient SQL permissions.');
    }
  };

  const filteredUsers = users.filter(u => filterRole === 'all' || u.role === filterRole);

  return (
    <div className="flex flex-col min-h-screen bg-neutral-100 dark:bg-neutral-900 pb-24 font-sans text-neutral-800 dark:text-white">
      <div className="bg-white dark:bg-neutral-800 px-8 pt-8 pb-6 border-b border-neutral-200 dark:border-neutral-800 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-neutral-500 mt-1">Review accounts, moderate status, and grant verification badges.</p>
        </div>
        <div className="flex bg-neutral-100 dark:bg-neutral-900 p-1 rounded-xl self-start md:self-auto border border-neutral-200 dark:border-neutral-800">
          <button 
            onClick={() => setFilterRole('all')} 
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${filterRole === 'all' ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm' : 'text-neutral-500'}`}
          >
            All Accounts
          </button>
          <button 
            onClick={() => setFilterRole('buyer')} 
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${filterRole === 'buyer' ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm' : 'text-neutral-500'}`}
          >
            Buyers
          </button>
          <button 
            onClick={() => setFilterRole('merchant')} 
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${filterRole === 'merchant' ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm' : 'text-neutral-500'}`}
          >
            Merchants
          </button>
        </div>
      </div>

      <div className="p-8 max-w-6xl w-full mx-auto">
        {loading ? (
          <div className="text-center py-20 flex flex-col items-center gap-3">
             <RefreshCw className="w-8 h-8 animate-spin text-neutral-400" />
             <p className="font-semibold text-neutral-500 text-sm">Synchronizing profiles...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="bg-white dark:bg-neutral-800 rounded-3xl p-12 text-center border border-neutral-200 dark:border-neutral-800">
             <Users className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
             <h3 className="text-lg font-bold">No accounts found</h3>
             <p className="text-neutral-500 max-w-sm mx-auto mt-1">There are no user profiles registered matching the selected filters right now.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-neutral-800 rounded-3xl overflow-hidden shadow-sm border border-neutral-200 dark:border-neutral-800">
             <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead>
                      <tr className="border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/50 text-xs font-bold text-neutral-500 uppercase tracking-wider">
                         <th className="px-6 py-4">User Details</th>
                         <th className="px-6 py-4">Contact</th>
                         <th className="px-6 py-4">Status & Permissions</th>
                         <th className="px-6 py-4">Joined On</th>
                         <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800 text-sm font-medium">
                      {filteredUsers.map((u) => (
                         <tr key={u.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/20 transition-all">
                            <td className="px-6 py-4 flex items-center gap-3">
                               <div className="w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-700 font-bold flex items-center justify-center text-[#C5A059] text-base shadow-inner">
                                  {u.avatar_url ? (
                                     <img src={u.avatar_url} className="w-full h-full object-cover rounded-full" />
                                  ) : (
                                     u.full_name?.[0]?.toUpperCase() || 'U'
                                  )}
                               </div>
                               <div>
                                  <div className="font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                                     {u.full_name || 'Anonymous User'}
                                     {u.is_verified && (
                                        <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#C5A059] text-white text-[9px]">✔</span>
                                     )}
                                  </div>
                                  <div className="text-xs text-neutral-400 capitalize">{u.role || 'buyer'}</div>
                               </div>
                            </td>
                            <td className="px-6 py-4">
                               <div className="text-neutral-700 dark:text-neutral-300 font-bold">{u.email || 'No email registered'}</div>
                               <div className="text-xs text-neutral-400">{u.phone || 'No phone registered'}</div>
                            </td>
                            <td className="px-6 py-4">
                               <div className="flex gap-2">
                                  {u.is_banned ? (
                                     <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800">
                                        <Ban className="w-3 h-3" /> Banned
                                     </span>
                                  ) : (
                                     <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800">
                                        Active
                                     </span>
                                  )}
                               </div>
                            </td>
                            <td className="px-6 py-4 text-neutral-400 text-xs">
                               {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}
                            </td>
                            <td className="px-6 py-4 text-right">
                               <div className="flex gap-2 justify-end">
                                  {u.role === 'merchant' && (
                                     <Button 
                                        size="sm" 
                                        variant="outline" 
                                        className={`rounded-full ${u.is_verified ? 'text-[#C5A059] border-[#C5A059] hover:bg-[#C5A059]/5' : 'text-neutral-400 border-neutral-200'}`}
                                        onClick={() => toggleVerification(u)}
                                     >
                                        <Star className="w-3.5 h-3.5 mr-1 fill-current" />
                                        {u.is_verified ? 'Verified Badge' : 'Verify'}
                                     </Button>
                                  )}
                                  <Button 
                                     size="sm" 
                                     variant={u.is_banned ? 'outline' : 'destructive'} 
                                     className="rounded-full shadow-sm"
                                     onClick={() => toggleBan(u)}
                                  >
                                     {u.is_banned ? 'Revoke Ban' : 'Ban Account'}
                                  </Button>
                               </div>
                            </td>
                         </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
