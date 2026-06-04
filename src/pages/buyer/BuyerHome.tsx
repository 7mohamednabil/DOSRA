import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Bell, MapPin, Heart, ShoppingBag, Grid, Compass, User, Sofa, Bed, Archive, Armchair as ArmchairIcon, Table, Monitor, Sparkles, Camera, X } from 'lucide-react';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';
import { supabase } from '@/src/lib/supabase';
import { useLanguage } from '@/src/lib/LanguageContext';

export default function BuyerHome() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [dbCategories, setDbCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  const defaultIcons: Record<string, React.ReactNode> = {
    'Sofas': <Sofa className="w-5 h-5 text-[#C5A059]" />,
    'Beds': <Bed className="w-5 h-5 text-[#C5A059]" />,
    'Cabinets': <Archive className="w-5 h-5 text-[#C5A059]" />,
    'Armchairs': <ArmchairIcon className="w-5 h-5 text-[#C5A059]" />,
    'Tables': <Table className="w-5 h-5 text-[#C5A059]" />,
    'Desks': <Monitor className="w-5 h-5 text-[#C5A059]" />
  };

  useEffect(() => {
    async function loadData() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      
      if (user) {
        const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (profileData) setProfile(profileData);
        
        // Fetch real notifications for buyer
        const { data: messageData } = await supabase
          .from('messages')
          .select(`
            id, content, created_at, sender_id,
            conversations!inner(buyer_id)
          `)
          .eq('conversations.buyer_id', user.id)
          .neq('sender_id', user.id)
          .order('created_at', { ascending: false })
          .limit(10);
          
        if (messageData && messageData.length > 0) {
          setNotifications(messageData.map((m: any) => ({
            id: m.id,
            title: 'Message from Workshop',
            body: m.content,
            time: new Date(m.created_at).toLocaleDateString(),
            unread: true
          })));
        }
      }
      
      const { data: dbProducts } = await supabase
        .from('products')
        .select(`
          id,
          title,
          original_price,
          category_id,
          categories ( name ),
          product_images ( image_url )
        `)
        .eq('status', 'published')
        .limit(20);
        
      if (dbProducts && dbProducts.length > 0) {
         setProducts(dbProducts.map(p => {
           const cat = p.categories;
           const categoryName = Array.isArray(cat) 
             ? (cat[0] as any)?.name 
             : (cat as any)?.name;
           return {
             id: p.id,
             title: p.title,
             price: p.original_price,
             categoryId: p.category_id,
             categoryName: categoryName || '',
             image: p.product_images?.[0]?.image_url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1000'
           };
         }));
      } else {
         setProducts([]);
      }
      
      const { data: dbCategoriesData } = await supabase.from('categories').select('*');
      if (dbCategoriesData && dbCategoriesData.length > 0) {
        setDbCategories(dbCategoriesData.map(c => ({
          ...c,
          icon: defaultIcons[c.name] || <Archive className="w-5 h-5 text-[#C5A059]" />
        })));
      } else {
        // Fallback for visual testing if DB empty
        setDbCategories([
          { id: '1', name: 'Sofas', icon: defaultIcons['Sofas'] },
          { id: '2', name: 'Beds', icon: defaultIcons['Beds'] },
          { id: '3', name: 'Cabinets', icon: defaultIcons['Cabinets'] },
        ]);
      }
      
      setLoading(false);
    }
    loadData();
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6] dark:bg-[#1C1816] pb-32 font-sans selection:bg-[#C5A059]/30">
      {/* Premium Header */}
      <div className="px-6 pt-14 pb-8 flex items-start justify-between bg-white/70 dark:bg-[#2A1F1A]/70 backdrop-blur-2xl rounded-b-[2.5rem] shadow-sm sticky top-0 z-30 border-b border-[#C5A059]/10">
        <div className="flex flex-col gap-6 w-full">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#C5A059] uppercase tracking-widest mb-1 font-semibold">{t('welcomeBack') || 'Welcome back'}</p>
              <h1 className="text-2xl font-bold text-[#3E2723] dark:text-[#Fdfbf7] tracking-tight">
                {profile?.full_name || user?.email?.split('@')[0] || 'Guest'}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsNotifOpen(true)}
                className="w-12 h-12 rounded-[1.2rem] border border-[#C5A059]/10 bg-white dark:bg-[#1C1816] flex items-center justify-center relative shadow-sm hover:scale-105 transition-transform shrink-0"
              >
                <Bell className="w-5 h-5 text-[#3E2723] dark:text-[#Fdfbf7]" />
                {notifications.some(n => n.unread) && (
                  <div className="absolute top-3.5 right-3.5 w-2 h-2 bg-[#DC3545] rounded-full"></div>
                )}
              </button>

              <div 
                className="w-12 h-12 rounded-[1.2rem] bg-[#F5F5DC] dark:bg-[#3E2723] overflow-hidden border border-[#C5A059]/20 shadow-sm flex items-center justify-center shrink-0 cursor-pointer hover:scale-105 transition-transform"
                onClick={() => navigate('/profile')}
              >
                 {profile?.avatar_url ? (
                   <img src={profile.avatar_url} className="w-full h-full object-cover" />
                 ) : (
                   <User className="w-5 h-5 text-[#C5A059]" />
                 )}
              </div>
            </div>
          </div>
          
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              navigate('/discover', { state: { query: searchQuery } });
            }}
            className="relative w-full"
          >
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#3E2723]/40 dark:text-[#Fdfbf7]/40" />
            <Input 
              type="text" 
              placeholder={t('discoverLuxury') || 'Discover luxury pieces...'} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-14 pr-16 bg-white dark:bg-[#3E2723]/30 border-none h-14 rounded-full shadow-[0_4px_20px_rgba(62,39,35,0.05)] dark:shadow-none placeholder:text-[#3E2723]/40 dark:placeholder:text-[#Fdfbf7]/40 font-medium w-full text-[#3E2723] dark:text-[#Fdfbf7] focus-visible:ring-1 focus-visible:ring-[#C5A059]"
            />
            <button 
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#3E2723] dark:bg-[#C5A059] hover:bg-[#2A1F1A] dark:hover:bg-[#b5914a] rounded-full flex items-center justify-center transition-transform active:scale-95 shadow-md border-none cursor-pointer"
            >
              <Grid className="w-4 h-4 text-white" />
            </button>
          </form>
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
              className="fixed inset-0 bg-black z-50 pointer-events-auto"
            />
            {/* Drawer */}
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white dark:bg-[#1C1816] shadow-2xl z-50 p-6 flex flex-col font-sans"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#C5A059]/10 mb-4">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[#C5A059]" />
                  <h3 className="font-bold text-lg text-[#3E2723] dark:text-[#Fdfbf7]">Buyer Alerts</h3>
                </div>
                <button 
                  type="button"
                  onClick={() => setIsNotifOpen(false)}
                  className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-[#2A1F1A] flex items-center justify-center hover:scale-105 transition-transform border-none cursor-pointer"
                >
                  <X className="w-4 h-4 text-neutral-500" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3">
                {notifications.map(notif => (
                  <div 
                    key={notif.id}
                    className={`p-4 rounded-2xl border transition-colors ${notif.unread ? 'bg-[#C5A059]/5 border-[#C5A059]/20' : 'bg-[#FAF9F6]/50 dark:bg-[#2A1F1A]/30 border-[#C5A059]/5'}`}
                  >
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h4 className="font-bold text-sm text-[#3E2723] dark:text-[#Fdfbf7]">{notif.title}</h4>
                      <span className="text-[10px] text-neutral-400 font-medium whitespace-nowrap">{notif.time}</span>
                    </div>
                    <p className="text-xs text-[#3E2723]/70 dark:text-[#Fdfbf7]/60 leading-relaxed">{notif.body}</p>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#C5A059]/10 flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1 rounded-full text-xs h-11 font-bold border-[#C5A059]/20 text-[#3E2723] dark:text-[#Fdfbf7]" 
                  onClick={() => setNotifications(prev => prev.map(n => ({ ...n, unread: false })))}
                >
                  Mark all read
                </Button>
                <Button className="flex-1 rounded-full text-xs h-11 font-bold bg-[#3E2723]" onClick={() => setIsNotifOpen(false)}>
                  Close
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>


      {/* Luxury Categories */}
      <div className="mt-8">
        <div className="flex justify-between items-center px-6 mb-5">
           <h3 className="text-lg font-bold text-[#3E2723] dark:text-[#Fdfbf7] tracking-tight">{t('luxuryCategories') || 'Luxury Categories'}</h3>
        </div>
        <div className="flex overflow-x-auto gap-4 px-6 pb-2 scrollbar-hide">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0 }}
            onClick={() => setSelectedCategory(null)}
            className="flex flex-col items-center gap-3 min-w-[76px] cursor-pointer"
          >
            <div className={`w-[76px] h-[76px] rounded-2xl border flex flex-col items-center justify-center shadow-[0_8px_16px_rgba(62,39,35,0.03)] transition duration-300 relative overflow-hidden group ${!selectedCategory ? 'bg-[#3E2723] dark:bg-[#C5A059] border-[#C5A059] scale-105' : 'bg-white dark:bg-[#2A1F1A] border-[#C5A059]/10 hover:shadow-[0_12px_24px_rgba(197,160,89,0.15)]'}`}>
              <span className={`text-2xl relative z-10 transition-colors ${!selectedCategory ? 'text-[#C5A059] dark:text-white' : 'text-[#C5A059]'}`}><Grid className="w-5 h-5" /></span>
            </div>
            <span className={`text-[11px] font-semibold tracking-wide uppercase ${!selectedCategory ? 'text-[#C5A059] font-bold' : 'text-[#3E2723]/80 dark:text-[#Fdfbf7]/80'}`}>All</span>
          </motion.div>
          {dbCategories.map((cat, index) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (index + 1) * 0.05 }}
                key={cat.id} 
                onClick={() => setSelectedCategory(isSelected ? null : cat.id)}
                className="flex flex-col items-center gap-3 min-w-[76px] cursor-pointer"
              >
                <div className={`w-[76px] h-[76px] rounded-2xl border flex flex-col items-center justify-center shadow-[0_8px_16px_rgba(62,39,35,0.03)] transition duration-300 relative overflow-hidden group ${isSelected ? 'bg-[#3E2723] dark:bg-[#C5A059] border-[#C5A059] scale-105' : 'bg-white dark:bg-[#2A1F1A] border-[#C5A059]/10 hover:shadow-[0_12px_24px_rgba(197,160,89,0.15)]'}`}>
                  <div className="absolute inset-0 bg-gradient-to-br from-[#C5A059]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <span className={`text-2xl relative z-10 transition-colors ${isSelected ? 'text-[#C5A059] dark:text-white' : 'text-[#C5A059]'}`}>{cat.icon}</span>
                </div>
                <span className={`text-[11px] font-semibold tracking-wide uppercase ${isSelected ? 'text-[#C5A059] font-bold' : 'text-[#3E2723]/80 dark:text-[#Fdfbf7]/80'}`}>{cat.name}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* AI Design Assistant Card */}
      <div className="mt-10 px-6">
         <div 
           onClick={() => navigate('/ai-studio')}
           className="relative overflow-hidden w-full rounded-[2.5rem] bg-[#3E2723] p-8 shadow-xl cursor-pointer hover:shadow-2xl transition"
         >
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#C5A059] rounded-full blur-[80px] opacity-20 -mr-20 -mt-20 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#D4AF37] rounded-full blur-[60px] opacity-10 -ml-20 -mb-20 pointer-events-none"></div>
            
            <div className="relative z-10">
               <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center mb-5 border border-white/10">
                  <Camera className="w-5 h-5 text-[#C5A059]" />
               </div>
               <h3 className="text-2xl font-bold text-white mb-2 tracking-tight">
                 {t('aiRoomVis') || 'AI Room Visualization'}
               </h3>
               <p className="text-[#Fdfbf7]/70 text-sm mb-6 max-w-[200px] font-medium leading-relaxed">
                 {t('aiRoomDesc') || 'See how luxury furniture looks in your space before buying.'}
               </p>
               
               <div className="inline-flex items-center text-sm font-bold text-[#C5A059] uppercase tracking-widest group">
                  {t('tryItNow') || 'Try it now'} 
                  <span className="ml-2 transform group-hover:translate-x-1 transition">→</span>
               </div>
            </div>
         </div>
      </div>

      {/* Dynamic Products Grid with Category Filter */}
      {selectedCategory && (
        <div className="mt-8 px-6">
          <p className="text-xs font-bold text-[#C5A059] uppercase tracking-wider mb-2">{t('filterActive') || 'Category Filter Active'}</p>
          <div className="flex items-center gap-2">
            <span className="px-4 py-1.5 rounded-full bg-[#C5A059]/10 text-[#C5A059] text-xs font-bold uppercase">{selectedCategory}</span>
            <button onClick={() => setSelectedCategory(null)} className="text-xs text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 underline">{t('showAll') || 'Show all'}</button>
          </div>
        </div>
      )}

      {/* Featured Products */}
      <div className="mt-12">
        <div className="flex justify-between items-center px-6 mb-6">
          <h3 className="text-xl font-bold text-[#3E2723] dark:text-[#Fdfbf7] tracking-tight">
            {selectedCategory ? `${selectedCategory} Collection` : (t('featuredCol') || 'Featured Collections')}
          </h3>
        </div>
        
        {selectedCategory && products.filter(p => p.categoryId === selectedCategory).length === 0 ? (
          <div className="px-6 py-8 text-center bg-[#C5A059]/5 border border-[#C5A059]/10 rounded-[2rem] mx-6">
            <p className="text-sm text-[#3E2723]/60 dark:text-[#Fdfbf7]/65">No premium pieces uploaded under '{selectedCategory}' yet.</p>
          </div>
        ) : (
          <div className="flex overflow-x-auto gap-5 px-6 pb-6 pt-2 scrollbar-hide snap-x">
            {(selectedCategory 
              ? products.filter(p => p.categoryId === selectedCategory)
              : products
            ).map((product, i) => (
              <motion.div 
                 initial={{ opacity: 0, scale: 0.95 }}
                 animate={{ opacity: 1, scale: 1 }}
                 transition={{ delay: i * 0.1 }}
                 key={`featured-${product.id}`} 
                 className="min-w-[280px] snap-center cursor-pointer group" 
                 onClick={() => navigate(`/product/${product.id}`)}
              >
                <div className="relative aspect-[4/5] bg-neutral-200 dark:bg-neutral-800 rounded-[2rem] overflow-hidden shadow-[0_12px_32px_rgba(62,39,35,0.08)] group-hover:shadow-[0_16px_40px_rgba(197,160,89,0.15)] transition-all">
                  <img src={product.image} alt={product.title} className="w-full h-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2A1F1A]/80 via-transparent to-transparent opacity-90"></div>
                  <div className="absolute bottom-0 left-0 p-6 w-full">
                     <h4 className="font-bold text-white text-xl mb-1 line-clamp-1">{product.title}</h4>
                     <p className="text-[#C5A059] font-bold">EGP {product.price.toLocaleString()}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Recommended for You */}
      <div className="mt-6 px-6 pb-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-[#3E2723] dark:text-[#Fdfbf7] tracking-tight">{t('myDesigns') || 'Curated for You'}</h3>
        </div>
        
        {(selectedCategory 
          ? products.filter(p => p.categoryId === selectedCategory)
          : products
        ).length === 0 ? (
          <div className="py-12 text-center text-neutral-400">
            No premium furniture found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {(selectedCategory 
              ? products.filter(p => p.categoryId === selectedCategory)
              : products
            ).map((product) => (
              <div key={product.id} className="group cursor-pointer bg-white dark:bg-[#2A1F1A] rounded-[2rem] p-3 shadow-sm border border-[#C5A059]/10 hover:shadow-md transition-shadow" onClick={() => navigate(`/product/${product.id}`)}>
                <div className="relative aspect-square bg-[#FAF9F6] rounded-[1.5rem] overflow-hidden mb-4">
                  <img src={product.image} alt={product.title} className="w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal transition duration-500 group-hover:scale-105" />
                </div>
                <div className="px-2 pb-2">
                  <h4 className="font-bold text-sm text-[#3E2723] dark:text-[#Fdfbf7] leading-tight mb-2 line-clamp-1 group-hover:text-[#C5A059] transition-colors">{product.title}</h4>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#C5A059] text-sm">EGP {product.price.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

