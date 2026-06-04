import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Users, Building2, Package, HelpCircle, Activity, ShoppingCart } from 'lucide-react';
import { toast } from 'react-toastify';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalMerchants: 0,
    approvedMerchants: 0,
    pendingMerchants: 0,
    totalProducts: 0,
    publishedProducts: 0,
    draftProducts: 0,
    totalRequests: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        // Since we may hit RLS, we simulate fetching these securely. 
        // In reality, admin should have a service role or specific RLS pass.
        
        // Profiles
        const { count: totalUsers } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
        
        // Merchants
        const { data: merchants } = await supabase.from('merchants').select('status');
        const approved = merchants?.filter(m => m.status === 'approved').length || 0;
        const pending = merchants?.filter(m => m.status === 'pending').length || 0;
        
        // Products
        const { data: products } = await supabase.from('products').select('status');
        const published = products?.filter(p => p.status === 'published').length || 0;
        const drafts = products?.filter(p => p.status === 'draft').length || 0;
        
        // Requests
        const { count: requests } = await supabase.from('custom_requests').select('*', { count: 'exact', head: true });

        // Build stats natively
        setStats({
          totalUsers: totalUsers || 0,
          totalMerchants: merchants?.length || 0,
          approvedMerchants: approved,
          pendingMerchants: pending,
          totalProducts: products?.length || 0,
          publishedProducts: published,
          draftProducts: drafts,
          totalRequests: requests || 0,
        });

      } catch (e: any) {
        toast.error('Failed to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-500', bg: 'bg-blue-100' },
    { label: 'Total Merchants', value: stats.totalMerchants, icon: Building2, color: 'text-indigo-500', bg: 'bg-indigo-100' },
    { label: 'Pending Merchants', value: stats.pendingMerchants, icon: Activity, color: 'text-orange-500', bg: 'bg-orange-100' },
    { label: 'Published Products', value: stats.publishedProducts, icon: Package, color: 'text-green-500', bg: 'bg-green-100' },
    { label: 'Custom Requests', value: stats.totalRequests, icon: HelpCircle, color: 'text-purple-500', bg: 'bg-purple-100' },
    { label: 'Draft Products', value: stats.draftProducts, icon: ShoppingCart, color: 'text-neutral-500', bg: 'bg-neutral-100' },
  ];

  if (loading) return <div className="p-8">Loading dashboard metrics...</div>;

  return (
    <div className="flex flex-col min-h-screen bg-neutral-100 dark:bg-neutral-900 pb-24 font-sans space-y-6">
      <div className="bg-white dark:bg-neutral-800 px-8 pt-8 pb-6 border-b border-neutral-200 dark:border-neutral-800 shadow-sm">
        <h1 className="text-3xl font-bold text-neutral-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-neutral-500 mt-1">Platform oversight and live global metrics.</p>
      </div>

      <div className="px-8 max-w-6xl mx-auto w-full">
         <h2 className="text-xl font-bold mb-4 text-neutral-900 dark:text-white">Platform Health</h2>
         
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {statCards.map((s, i) => (
              <div key={i} className="bg-white dark:bg-neutral-800 p-6 rounded-2xl shadow-sm border border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                <div>
                   <p className="text-sm text-neutral-500 font-medium mb-1">{s.label}</p>
                   <p className="text-3xl font-bold text-neutral-900 dark:text-white">{s.value}</p>
                </div>
                <div className={`w-14 h-14 rounded-full flex items-center justify-center ${s.bg} dark:bg-opacity-20`}>
                   <s.icon className={`w-6 h-6 ${s.color}`} />
                </div>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
}
