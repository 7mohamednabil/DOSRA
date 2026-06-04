import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/src/lib/supabase';
import { Search, Filter, Heart, MessageSquare, Wand2, Share2 } from 'lucide-react';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';
import { toast } from 'react-toastify';
import { motion } from 'motion/react';

export default function Discover() {
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(location.state?.query || '');
  const [activeChip, setActiveChip] = useState<string | null>(null);

  const quickFilters = ['Beech Wood', 'Oak Wood', 'Modern Furniture', 'Available Now', 'Special Offers'];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);

    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        product_images (image_url)
      `)
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (!error && data) {
      const formatted = data.map(p => ({
        ...p,
        image: p.product_images?.[0]?.image_url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=400'
      }));
      setProducts(formatted);
    }
    
    if (user) {
      const { data: favData } = await supabase
        .from('favorites')
        .select('product_id')
        .eq('user_id', user.id);
        
      if (favData) {
        setFavorites(favData.map(f => f.product_id));
      }
    }
    
    setLoading(false);
  };
  
  const toggleFavorite = async (e: React.MouseEvent, productId: string) => {
    e.stopPropagation();
    if (!user) {
      toast.error('Please login to save favorites');
      return;
    }
    
    if (favorites.includes(productId)) {
      setFavorites(prev => prev.filter(id => id !== productId));
      await supabase.from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId);
    } else {
      setFavorites(prev => [...prev, productId]);
      await supabase.from('favorites')
        .insert({ user_id: user.id, product_id: productId });
    }
  };

  const handleAskExpert = (e: React.MouseEvent, product: any) => {
    e.stopPropagation();
    // Normally this would navigate with product intent, we can just navigate to chat or product details and init chat
    navigate(`/product/${product.id}`, { state: { openChat: true } });
  };

  const handleVisualize = (e: React.MouseEvent, product: any) => {
    e.stopPropagation();
    navigate('/ai-studio', { state: { refImage: product.image } });
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    toast.success('Link copied to clipboard!');
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesChip = activeChip ? p.title.toLowerCase().includes(activeChip.toLowerCase().split(' ')[0]) : true;
    return matchesSearch && matchesChip;
  });

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6] dark:bg-[#1C1816] pb-32">
      <div className="sticky top-0 z-20 bg-white/90 dark:bg-[#2A1F1A]/90 backdrop-blur-3xl px-6 pt-12 pb-4 shadow-sm border-b border-[#C5A059]/10">
        <h1 className="text-2xl font-bold text-[#3E2723] dark:text-[#Fdfbf7] mb-4 tracking-tight">Discover Premium Collections</h1>
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#C5A059]" />
            <Input 
              type="text" 
              placeholder="Search furniture, styles..." 
              className="pl-12 bg-white dark:bg-[#1C1816] border-[#C5A059]/20 focus-visible:ring-[#C5A059] h-12 rounded-2xl shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" className="w-12 h-12 rounded-2xl border-[#C5A059]/20 text-[#3E2723] dark:text-white bg-white dark:bg-[#1C1816]">
            <Filter className="w-5 h-5" />
          </Button>
        </div>
        
        {/* Horizontal Quick Filters */}
        <div className="flex overflow-x-auto gap-3 pb-2 scrollbar-hide">
          {quickFilters.map((filter, idx) => (
            <motion.button
              key={idx}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveChip(activeChip === filter ? null : filter)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-colors border shadow-sm ${
                activeChip === filter 
                ? 'bg-[#3E2723] text-[#C5A059] dark:bg-[#C5A059] dark:text-white border-transparent' 
                : 'bg-white dark:bg-[#1C1816] border-[#C5A059]/20 text-[#3E2723]/70 dark:text-white/70 hover:border-[#C5A059]/40'
              }`}
            >
              {filter}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="p-6">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C5A059]" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-neutral-500 font-medium">No premium pieces found matching your criteria.</p>
            <Button variant="ghost" onClick={() => {setSearchQuery(''); setActiveChip(null)}} className="mt-4 text-[#C5A059]">Reset Filters</Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map(product => (
              <div 
                key={product.id} 
                onClick={() => navigate(`/product/${product.id}`)}
                className="bg-white dark:bg-[#2A1F1A] rounded-[2rem] overflow-hidden shadow-sm border border-[#C5A059]/10 group cursor-pointer hover:shadow-lg hover:border-[#C5A059]/30 transition-all duration-300"
              >
                <div className="relative h-48 bg-neutral-100 dark:bg-neutral-900 border-b border-[#C5A059]/10 overflow-hidden">
                  <img src={product.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="" />
                  
                  {/* Overlay Gradient on Hover */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                     <button 
                       onClick={(e) => handleAskExpert(e, product)}
                       className="w-10 h-10 rounded-full bg-white/90 backdrop-blur text-[#3E2723] flex items-center justify-center hover:scale-110 hover:text-[#C5A059] transition-all shadow-md"
                       title="Ask Expert"
                     >
                       <MessageSquare className="w-4 h-4" />
                     </button>
                     <button 
                       onClick={(e) => handleVisualize(e, product)}
                       className="w-10 h-10 rounded-full bg-white/90 backdrop-blur text-[#3E2723] flex items-center justify-center hover:scale-110 hover:text-[#C5A059] transition-all shadow-md"
                       title="Visualize in Room"
                     >
                       <Wand2 className="w-4 h-4" />
                     </button>
                     <button 
                       onClick={handleShare}
                       className="w-10 h-10 rounded-full bg-white/90 backdrop-blur text-[#3E2723] flex items-center justify-center hover:scale-110 hover:text-[#C5A059] transition-all shadow-md"
                       title="Share"
                     >
                       <Share2 className="w-4 h-4" />
                     </button>
                  </div>

                  <button 
                    onClick={(e) => toggleFavorite(e, product.id)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-[#3E2723] hover:bg-white transition-colors shadow-sm"
                  >
                    <Heart className={`w-4 h-4 transition-colors ${favorites.includes(product.id) ? 'fill-[#DC3545] text-[#DC3545]' : 'text-[#3E2723]'}`} />
                  </button>
                </div>
                <div className="p-4 bg-gradient-to-b from-white to-[#FAF9F6] dark:from-[#2A1F1A] dark:to-[#1C1816]">
                  <h3 className="font-bold text-[#3E2723] dark:text-[#Fdfbf7] truncate mb-1 text-sm">{product.title}</h3>
                  <div className="flex flex-col">
                    <span className="text-[13px] font-bold text-[#C5A059]">EGP {product.original_price}</span>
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
