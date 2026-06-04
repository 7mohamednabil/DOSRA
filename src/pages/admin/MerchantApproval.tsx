import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Button } from '@/src/components/ui/button';
import { CheckCircle, XCircle, Clock, ShieldAlert, Store } from 'lucide-react';
import { toast } from 'react-toastify';

export default function MerchantApproval() {
  const [merchants, setMerchants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingMerchants();
  }, []);

  const fetchPendingMerchants = async () => {
    setLoading(true);
    // Join profiles and merchants tables
    const { data, error } = await supabase
      .from('merchants')
      .select(`
        *,
        profiles!inner ( id, full_name, phone )
      `)
      .eq('status', 'pending');

    if (!error && data) {
      setMerchants(data);
    }
    setLoading(false);
  };

  const handleAction = async (merchantId: string, action: 'approved' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('merchants')
        .update({ status: action })
        .eq('id', merchantId);

      if (error) throw error;

      toast.success(`Merchant ${action} successfully`);
      setMerchants(prev => prev.filter(m => m.id !== merchantId));
    } catch (err: any) {
      toast.error('Error updating status');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-neutral-100 dark:bg-neutral-900">
      <div className="bg-white dark:bg-neutral-800 px-8 pt-8 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Store className="w-6 h-6 text-primary" />
          Pending Merchants
        </h1>
        <p className="text-neutral-500 mt-1">Review and approve new workshop registrations.</p>
      </div>

      <div className="p-8">
        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : merchants.length === 0 ? (
          <div className="bg-white dark:bg-neutral-800 rounded-3xl p-12 text-center shadow-sm border border-neutral-100 dark:border-neutral-800">
            <div className="w-16 h-16 bg-success/10 text-success rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">All Caught Up!</h3>
            <p className="text-neutral-500">There are no pending merchants waiting for approval right now.</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {merchants.map((merchant) => (
              <div key={merchant.id} className="bg-white dark:bg-neutral-800 rounded-3xl p-6 shadow-sm border border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                <div className="flex items-center gap-6">
                   <div className="w-16 h-16 bg-neutral-100 dark:bg-neutral-700 rounded-full flex items-center justify-center">
                      <Store className="w-8 h-8 text-neutral-400" />
                   </div>
                   <div>
                     <h3 className="text-xl font-bold">{merchant.profiles.full_name}</h3>
                     <p className="text-neutral-500">Phone: {merchant.profiles.phone}</p>
                     <div className="flex items-center gap-2 mt-2 font-medium text-sm text-neutral-600 dark:text-neutral-400">
                        <Clock className="w-4 h-4 text-accent" />
                        Pending Approval
                     </div>
                   </div>
                </div>
                
                <div className="flex gap-3">
                  <Button 
                    variant="outline" 
                    className="border-error text-error hover:bg-error hover:text-white"
                    onClick={() => handleAction(merchant.id, 'rejected')}
                  >
                    <XCircle className="w-4 h-4 mr-2" /> Reject
                  </Button>
                  <Button 
                    className="bg-success hover:bg-success/90"
                    onClick={() => handleAction(merchant.id, 'approved')}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" /> Approve
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
