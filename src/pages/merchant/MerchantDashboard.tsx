import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Package, 
  MessageSquare, 
  Eye, 
  Plus, 
  Bell,
  Wand2,
  Edit2,
  X,
  Sparkles,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Bot
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { supabase } from '@/src/lib/supabase';
import { useLanguage } from '@/src/lib/LanguageContext';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

export default function MerchantDashboard() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [user, setUser] = useState<any>(null);
  const [shopName, setShopName] = useState('Premium Workshop');
  const [timeFilter, setTimeFilter] = useState('This Week');
  const [stats, setStats] = useState([
    { label: 'Total Products', value: '0', change: 'Uploaded', isPositive: true },
    { label: 'Published', value: '0', change: 'Live Catalog', isPositive: true },
    { label: 'Drafts', value: '0', change: 'Sandbox', isPositive: false },
    { label: 'Inquiries', value: '0', change: 'Chats', isPositive: true },
  ]);
  const [recentProducts, setRecentProducts] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      setUser(user);

      // 1. Fetch Merchant Shop Name simply
      const { data: merchantData } = await supabase
        .from('merchants')
        .select('shop_name')
        .eq('id', user.id)
        .maybeSingle();

      if (merchantData?.shop_name) {
        setShopName(merchantData.shop_name);
      } else {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id)
          .maybeSingle();
        if (profileData?.full_name) {
          setShopName(profileData.full_name);
        } else {
          setShopName(user.user_metadata?.shop_name || 'Damietta Workshop Artisan');
        }
      }

      // 2. Fetch products details for recent products
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select(`
          id,
          title,
          status,
          original_price,
          views,
          product_images (image_url)
        `)
        .eq('merchant_id', user.id)
        .order('created_at', { ascending: false })
        .limit(4);

      // Fetch precise counts using head
      const { count: totalProds } = await supabase.from('products')
        .select('*', { count: 'exact', head: true })
        .eq('merchant_id', user.id);
        
      const { count: publishedProds } = await supabase.from('products')
        .select('*', { count: 'exact', head: true })
        .eq('merchant_id', user.id)
        .eq('status', 'published');
        
      const { count: draftProds } = await supabase.from('products')
        .select('*', { count: 'exact', head: true })
        .eq('merchant_id', user.id)
        .eq('status', 'draft');

      // Fetch aggregated views sum of all merchant's products
      const { data: viewsData } = await supabase
        .from('products')
        .select('views')
        .eq('merchant_id', user.id);
      const totalViews = viewsData?.reduce((acc, curr) => acc + (curr.views || 0), 0) || 0;

      // 3. Fetch precise inquiries conversations count
      const { count: totalInquiries } = await supabase.from('conversations')
        .select('*', { count: 'exact', head: true })
        .eq('merchant_id', user.id);

      setStats([
        { label: 'Total Products', value: (totalProds || 0).toString(), change: 'Uploaded', isPositive: true },
        { label: 'Published', value: (publishedProds || 0).toString(), change: 'Live Catalog', isPositive: true },
        { label: 'Product Views', value: totalViews.toString(), change: 'Total visits', isPositive: true },
        { label: 'Customer Inquiries', value: (totalInquiries || 0).toString(), change: 'Active threads', isPositive: true },
      ]);

      if (productsData && productsData.length > 0) {
        setRecentProducts(
          productsData.map(p => ({
            id: p.id,
            name: p.title,
            status: p.status === 'published' ? 'Published' : 'Draft',
            views: p.views || 0,
            image: p.product_images?.[0]?.image_url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=200'
          }))
        );
      } else {
        setRecentProducts([]);
      }

      // 4. Fetch actual inquiries with buyer custom names
      const { data: convsData } = await supabase
        .from('conversations')
        .select('*')
        .eq('merchant_id', user.id)
        .order('updated_at', { ascending: false })
        .limit(3);

      if (convsData && convsData.length > 0) {
        const formattedInquiries = [];
        for (const conv of convsData.slice(0, 3)) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name, avatar_url')
            .eq('id', conv.buyer_id)
            .maybeSingle();

          // Fetch latest message
          const { data: msgData } = await supabase
            .from('messages')
            .select('content, created_at')
            .eq('conversation_id', conv.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          formattedInquiries.push({
            id: conv.id,
            name: profile?.full_name || 'Buyer Partner',
            avatar: profile?.avatar_url || '',
            content: msgData?.content || 'Sent product discussion request'
          });
        }
        setInquiries(formattedInquiries);
      } else {
        setInquiries([]);
      }

      // 5. Fetch actual unread messages for notifications
      const { data: recentMessages } = await supabase
        .from('messages')
        .select(`
          id,
          content,
          created_at,
          sender_id,
          conversations!inner(merchant_id)
        `)
        .eq('conversations.merchant_id', user.id)
        .neq('sender_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);
        
      if (recentMessages && recentMessages.length > 0) {
        setNotifications(recentMessages.map((msg: any) => ({
          id: msg.id,
          title: 'New Customer Inquiry',
          body: msg.content,
          time: new Date(msg.created_at).toLocaleDateString(),
          unread: true // Assume recent are unread for now
        })));
      } else {
        setNotifications([]);
      }
    } catch (e) {
      console.error('Failed to load merchant dashboard details:', e);
    } finally {
      setLoading(false);
    }
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const hasUnread = notifications.some(n => n.unread);

  return (
    <div className="flex flex-col min-h-screen bg-neutral-100 dark:bg-neutral-900 pb-24 md:pb-8 font-sans selection:bg-[#C5A059]/30">
      {/* Header */}
      <div className="bg-gradient-to-b from-[#FAF9F6] to-white dark:from-[#2A1F1A]/20 dark:to-neutral-900 px-6 pt-12 pb-6 border-b border-[#C5A059]/10 rounded-b-[2rem] mb-4">
        <div className="flex justify-between items-center mb-6 max-w-5xl mx-auto w-full">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C5A059] mb-1 flex items-center gap-1.5">
               {t('damiettaPortal') || 'Damietta Partner Portal'}
            </p>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              {shopName}
              <div className="flex items-center justify-center gap-1 bg-[#55B355]/10 text-[#55B355] px-2 py-0.5 rounded-md text-[10px] uppercase font-bold tracking-wider ml-2 border border-[#55B355]/20">
                <ShieldCheck className="w-3.5 h-3.5" />
                 Verified Workshop
              </div>
            </h1>
          </div>
          <button 
            onClick={() => setIsNotifOpen(true)}
            className="w-12 h-12 rounded-full border border-[#C5A059]/10 bg-white/80 dark:bg-[#2A1F1A]/80 backdrop-blur-md flex items-center justify-center relative shadow-sm hover:scale-105 transition-transform"
          >
            <Bell className="w-5 h-5 text-neutral-900 dark:text-white" />
            {hasUnread && (
              <div className="absolute top-3 right-3 w-3 h-3 bg-[#DC3545] rounded-full border-2 border-white dark:border-neutral-800"></div>
            )}
          </button>
        </div>
        
        {/* Quick Actions Bar */}
        <div className="flex gap-4 max-w-5xl mx-auto w-full mt-2">
          <Button onClick={() => navigate('/merchant/products/new')} className="flex-1 rounded-full bg-[#3E2723] hover:bg-[#2A1F1A] text-white shadow-md shadow-[#3E2723]/15 flex items-center justify-center gap-2 h-14 border-none font-semibold transition-transform active:scale-95">
            <Plus className="w-5 h-5 text-[#C5A059]" />
            <span>{t('newProduct') || 'Add Product'}</span>
          </Button>
          <Button variant="secondary" onClick={() => navigate('/merchant/ai-studio')} className="rounded-full flex items-center justify-center gap-2 h-14 px-6 bg-white dark:bg-[#2A1F1A] hover:bg-neutral-50 dark:hover:bg-[#2A1F1A]/80 text-[#3E2723] dark:text-white backdrop-blur-md shadow-sm border border-[#C5A059]/20 font-semibold transition-transform active:scale-95">
            <Bot className="w-5 h-5 text-[#C5A059]" />
            <span className="hidden sm:inline">{t('aiStudio') || 'AI Assistant'}</span>
          </Button>
          <Button variant="secondary" className="relative rounded-full flex items-center justify-center gap-2 h-14 px-6 bg-white dark:bg-[#2A1F1A] hover:bg-neutral-50 dark:hover:bg-[#2A1F1A]/80 text-[#3E2723] dark:text-white backdrop-blur-md shadow-sm border border-[#C5A059]/20 font-semibold transition-transform active:scale-95">
            <MessageSquare className="w-5 h-5 text-[#C5A059]" />
            <span className="hidden sm:inline">Custom Orders</span>
            <div className="absolute top-2 right-2 w-4 h-4 bg-[#DC3545] text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-[#2A1F1A]">
               2
            </div>
          </Button>
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-8 max-w-5xl mx-auto w-full">
        {/* Time-Range Filters & Stats Header */}
        <div className="flex items-center justify-between">
           <h2 className="text-lg font-bold text-[#3E2723] dark:text-white">{t('workspaceOverview') || 'Workspace Overview'}</h2>
           <div className="flex bg-neutral-200 dark:bg-neutral-800 rounded-full p-1">
              {['Today', 'This Week', 'This Month'].map(range => {
                 const rangeLabelMap: Record<string, string> = {
                   'Today': t('today') || 'Today',
                   'This Week': t('thisWeek') || 'This Week',
                   'This Month': t('thisMonth') || 'This Month'
                 };
                 return (
                   <button 
                     key={range}
                     onClick={() => setTimeFilter(range)}
                     className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${timeFilter === range ? 'bg-white dark:bg-[#2A1F1A] text-[#C5A059] shadow-sm' : 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300'}`}
                   >
                      {rangeLabelMap[range] || range}
                   </button>
                 );
              })}
           </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
          {stats.map((stat, i) => {
             const statLabelMap: Record<string, string> = {
               'Total Products': t('totalProducts') || 'Total Products',
               'Published': t('published') || 'Published',
               'Drafts': t('drafts') || 'Drafts',
               'Inquiries': t('inquiries') || 'Customer Inquiries'
             };
             return (
               <div key={i} className="bg-white dark:bg-[#2A1F1A] rounded-3xl p-5 shadow-[0_4px_25px_rgba(62,39,35,0.02)] border border-[#C5A059]/10 flex flex-col justify-between hover:border-[#C5A059]/30 transition-colors">
                 <div>
                   <p className="text-xs font-bold text-[#3E2723]/50 dark:text-[#Fdfbf7]/50 uppercase tracking-wider mb-2">{statLabelMap[stat.label] || stat.label}</p>
                   <h3 className="text-3xl font-extrabold text-[#3E2723] dark:text-[#Fdfbf7]">{stat.value}</h3>
                 </div>
                 <div className="mt-4 text-[11px] font-bold text-[#C5A059] flex items-center gap-1">
                   <Sparkles className="w-3.5 h-3.5" />
                   {stat.change}
                 </div>
               </div>
             );
          })}
        </div>

        {/* Action Widgets */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Pending Inquiries */}
          <div className="bg-white dark:bg-[#2A1F1A] rounded-[2.5rem] p-6 shadow-[0_8px_30px_rgba(62,39,35,0.04)] border border-[#C5A059]/10 hover:shadow-[0_12px_40px_rgba(197,160,89,0.06)] transition-all">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 text-[#C5A059] flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[#3E2723] dark:text-white">{t('activeBuyerChats') || 'Active Buyer Chats'}</h3>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/merchant/chat')} className="text-[#C5A059] hover:bg-[#C5A059]/10 rounded-full text-xs font-bold gap-1">
                {t('viewAll') || 'View All'} <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-4">
              {loading ? (
                <p className="text-sm text-neutral-400 py-6 text-center animate-pulse">Syncing discussions...</p>
              ) : inquiries.length === 0 ? (
                <div className="py-8 text-center text-xs text-neutral-400 font-medium">
                  No incoming buyer messages yet. Upload products to get inquiries!
                </div>
              ) : (
                inquiries.map((inq) => (
                  <div 
                    key={inq.id} 
                    onClick={() => navigate('/merchant/chat', { state: { conversationId: inq.id } })}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-[#FAF9F6] dark:bg-[#1C1816] border border-[#C5A059]/10 cursor-pointer hover:border-[#C5A059]/30 hover:bg-white dark:hover:bg-[#2A1F1A] transition-all group"
                  >
                    {inq.avatar ? (
                      <img src={inq.avatar} className="w-11 h-11 rounded-full object-cover shrink-0 border border-[#C5A059]/10 group-hover:scale-105 transition-transform" />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-[#C5A059]/10 text-[#C5A059] font-bold flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        {inq.name[0]?.toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-[#3E2723] dark:text-[#Fdfbf7] text-sm group-hover:text-[#C5A059] transition-colors">{inq.name}</h4>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">{inq.content}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#C5A059] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Products */}
          <div className="bg-white dark:bg-[#2A1F1A] rounded-[2.5rem] p-6 shadow-[0_8px_30px_rgba(62,39,35,0.04)] border border-[#C5A059]/10 hover:shadow-[0_12px_40px_rgba(197,160,89,0.06)] transition-all">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 text-[#C5A059] flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-[#3E2723] dark:text-white">{t('recentCatalog') || 'Recent Catalog'}</h3>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/merchant/products')} className="text-[#C5A059] hover:bg-[#C5A059]/10 rounded-full text-xs font-bold gap-1">
                {t('viewAll') || 'Manage'} <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-4">
              {loading ? (
                <p className="text-sm text-neutral-400 py-6 text-center animate-pulse">Syncing catalog...</p>
              ) : recentProducts.length === 0 ? (
                <div className="py-8 text-center text-xs text-neutral-400 font-medium">
                  Add product showcase with high-res photos to start selling!
                </div>
              ) : (
                recentProducts.map((p) => (
                  <div key={p.id} className="flex items-center gap-4 group p-2 -mx-2 rounded-2xl hover:bg-[#FAF9F6] dark:hover:bg-[#1C1816] transition-colors border border-transparent hover:border-[#C5A059]/10">
                    <img src={p.image} className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#C5A059]/10 group-hover:scale-105 transition-transform cursor-pointer" onClick={() => navigate(`/merchant/products/${p.id}`)} alt="" />
                    <div className="flex-1 min-w-0 cursor-pointer" onClick={() => navigate(`/merchant/products/${p.id}`)}>
                      <h4 className="font-bold text-sm truncate text-[#3E2723] dark:text-white group-hover:text-[#C5A059] transition-colors">{p.name}</h4>
                      <div className="flex items-center gap-3 mt-1.5 text-[10px] font-bold">
                        <span className={`px-2 py-0.5 rounded-full ${p.status === 'Published' ? 'bg-[#55B355]/10 text-[#55B355] border border-[#55B355]/20' : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700'}`}>
                          {p.status}
                        </span>
                        <span className="flex items-center text-neutral-500 dark:text-neutral-400">
                          <Eye className="w-3.5 h-3.5 mr-1" /> {p.views} views
                        </span>
                      </div>
                    </div>
                    
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="w-10 h-10 rounded-full bg-[#C5A059]/10 hover:bg-[#C5A059] hover:text-white text-[#C5A059] transition-colors"
                      onClick={(e) => { e.stopPropagation(); navigate(`/merchant/products/${p.id}`) }}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Slide-out Notification Drawer */}
      <AnimatePresence>
        {isNotifOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNotifOpen(false)}
              className="fixed inset-0 bg-black z-50"
            />
            {/* Drawer */}
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white dark:bg-[#1C1816] shadow-2xl z-50 p-6 flex flex-col font-sans border-l border-[#C5A059]/10"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#C5A059]/10 mb-4">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[#C5A059]" />
                  <h3 className="font-bold text-lg text-[#3E2723] dark:text-[#Fdfbf7]">Alert Center</h3>
                </div>
                <button 
                  onClick={() => setIsNotifOpen(false)}
                  className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-[#2A1F1A] flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <X className="w-4 h-4 text-neutral-500" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3">
                {notifications.map(notif => (
                  <div 
                    key={notif.id}
                    className={`p-4 rounded-[1.5rem] border transition-colors ${notif.unread ? 'bg-[#C5A059]/5 border-[#C5A059]/20' : 'bg-[#FAF9F6]/50 dark:bg-[#2A1F1A]/30 border-[#C5A059]/5'}`}
                  >
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h4 className="font-bold text-sm text-[#3E2723] dark:text-[#Fdfbf7]">{notif.title}</h4>
                      <span className="text-[10px] text-neutral-400 font-medium whitespace-nowrap">{notif.time}</span>
                    </div>
                    <p className="text-xs text-[#3E2723]/70 dark:text-[#Fdfbf7]/60 leading-relaxed">{notif.body}</p>
                  </div>
                ))}
                {notifications.length === 0 && (
                   <div className="py-20 text-center text-sm font-bold text-neutral-400">
                     No fresh notifications
                   </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#C5A059]/10 flex gap-2">
                <Button variant="outline" className="flex-1 rounded-full text-xs h-12 font-bold border-[#C5A059]/20 text-[#3E2723] dark:text-[#Fdfbf7] hover:bg-[#C5A059]/5" onClick={markAllRead}>
                  Mark all read
                </Button>
                <Button className="flex-1 rounded-full text-xs h-12 font-bold bg-[#3E2723] hover:bg-[#2A1F1A] text-white" onClick={() => setIsNotifOpen(false)}>
                  Close
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
