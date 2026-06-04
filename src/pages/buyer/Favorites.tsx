import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/src/lib/supabase';
import { Heart, Trash2, LogIn } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { toast } from 'react-toastify';
import { useAuth } from '@/src/contexts/AuthContext';

export default function Favorites() {
  const navigate = useNavigate();
  const { isGuest, logout } = useAuth();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(!isGuest);

  useEffect(() => {
    if (!isGuest) fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data, error } = await supabase
        .from('favorites')
        .select(`
          id,
          product_id,
          products (
            id,
            title,
            original_price,
            product_images (image_url)
          )
        `)
        .eq('user_id', user.id);

      if (error) {
        console.error("Favorites fetch error:", error);
        toast.error("Failed to load favorites.");
      }

      if (!error && data) {
        setFavorites(data.map(f => ({
          favorite_id: f.id,
          product: f.products,
          image: (f.products as any)?.product_images?.[0]?.image_url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=400'
        })));
      }
    }
    setLoading(false);
  };

  const removeFavorite = async (favoriteId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await supabase.from('favorites').delete().eq('id', favoriteId);
      setFavorites(prev => prev.filter(f => f.favorite_id !== favoriteId));
      toast.success('Removed from favorites');
    } catch (error) {
      toast.error('Error removing favorite');
    }
  };

  if (isGuest) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center bg-[#FAF9F6] dark:bg-[#1C1816] text-center p-8 pb-32">
        <div className="w-24 h-24 rounded-full border border-[#C5A059]/20 bg-white dark:bg-[#2A1F1A] flex items-center justify-center mx-auto mb-6 shadow-[0_8px_30px_rgba(197,160,89,0.1)]">
           <Heart className="w-10 h-10 text-[#C5A059]" />
        </div>
        <h3 className="text-2xl font-bold text-[#3E2723] dark:text-[#Fdfbf7] mb-3">Authentication Required</h3>
        <p className="text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 leading-relaxed font-medium mb-8 max-w-sm">Please login or register to save your favorite premium items.</p>
        <Button onClick={async () => { await logout(); navigate('/login'); }} className="h-14 bg-[#3E2723] hover:bg-[#2A1F1A] text-white px-8 rounded-full font-bold">
           Login to Continue
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6] dark:bg-[#1C1816] pb-[120px] font-sans selection:bg-[#C5A059]/30">
      <div className="bg-white/80 dark:bg-[#2A1F1A]/80 backdrop-blur-3xl px-6 pt-12 pb-6 border-b border-[#C5A059]/10 shadow-sm sticky top-0 z-30">
        <h1 className="text-2xl font-bold flex items-center gap-2 text-[#3E2723] dark:text-[#Fdfbf7] tracking-tight">
          <Heart className="text-[#C5A059] w-6 h-6 fill-[#C5A059]" />
          Saved Pieces
        </h1>
        <p className="text-sm text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 mt-1 font-medium">Your curated collection of premium furniture.</p>
      </div>

      <div className="px-6 mt-6">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C5A059]" />
          </div>
        ) : favorites.length === 0 ? (
          <div className="bg-white dark:bg-[#2A1F1A] rounded-[2.5rem] p-10 text-center border border-[#C5A059]/10 shadow-sm mt-6 group">
            <div className="w-16 h-16 bg-[#C5A059]/10 text-[#C5A059] rounded-2xl flex items-center justify-center mx-auto mb-5 rotate-12 group-hover:rotate-0 transition-transform duration-500">
              <Heart className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-[#3E2723] dark:text-[#Fdfbf7]">No pieces curated yet</h3>
            <p className="text-sm text-[#3E2723]/60 dark:text-neutral-400 mb-8 font-medium">Explore the gallery and save the designs that inspire your space.</p>
            <Button onClick={() => navigate('/buyer/discover')} className="rounded-[1.2rem] h-12 px-8 bg-[#3E2723] hover:bg-[#2A1F1A] text-white font-bold border-none shadow-md shadow-[#3E2723]/20 transition-transform active:scale-95">Discover Gallery</Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {favorites.map(({ favorite_id, product, image }) => (
              <div 
                key={favorite_id} 
                onClick={() => navigate(`/product/${product.id}`)}
                className="bg-white dark:bg-[#2A1F1A] rounded-[2rem] overflow-hidden shadow-sm border border-[#C5A059]/10 group cursor-pointer hover:shadow-lg hover:border-[#C5A059]/30 transition-all duration-300"
              >
                <div className="relative h-48 bg-neutral-100 dark:bg-neutral-900 border-b border-[#C5A059]/10 overflow-hidden">
                  <img src={image} alt={product?.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <button 
                    onClick={(e) => removeFavorite(favorite_id, e)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-md flex items-center justify-center text-[#DC3545] hover:bg-white transition-colors shadow-sm"
                  >
                    <Heart className="w-4 h-4 fill-[#DC3545]" />
                  </button>
                </div>
                <div className="p-4 bg-gradient-to-b from-white to-[#FAF9F6] dark:from-[#2A1F1A] dark:to-[#1C1816]">
                  <h4 className="font-bold text-[#3E2723] dark:text-[#Fdfbf7] truncate mb-1 text-sm">{product?.title || 'Premium Product'}</h4>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-[13px] font-bold text-[#C5A059]">EGP {product?.original_price?.toLocaleString() || 0}</span>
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
