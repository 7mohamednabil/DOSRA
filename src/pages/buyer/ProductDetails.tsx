import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/src/lib/supabase';
import { ArrowLeft, Share2, Camera, Heart, Store } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'react-toastify';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteId, setFavoriteId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    if (!id) return;
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUser(user);

    // Fetch product with merchant
    const { data: productData, error: productError } = await productQuery;
    
    // Increment view count if it exists
    if (!productError && productData) {
      // Background increment logic
      try {
        await supabase
          .from('products')
          .update({ views: (productData.views || 0) + 1 })
          .eq('id', id);
      } catch (err) {
        // Ignore background tracking errors
      }

      setProduct({
        ...productData,
        images: productData.product_images?.length > 0 ? productData.product_images.map((i: any) => i.image_url) : [
           'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1000'
        ]
      });

      if (user) {
        const { data: favData } = await supabase
          .from('favorites')
          .select('id')
          .eq('user_id', user.id)
          .eq('product_id', id)
          .maybeSingle(); // safer than single()
        if (favData) {
          setIsFavorite(true);
          setFavoriteId(favData.id);
        }
      }
    } else {
       toast.error('Product not found');
       navigate(-1);
    }
    setLoading(false);
  };
  
  const productQuery = supabase
    .from('products')
    .select(`
       *,
       product_images (image_url),
       merchant:merchants (shop_name, logo_url, id)
    `)
    .eq('id', id)
    .single();

  const toggleFavorite = async () => {
    if (!currentUser) return toast.error('Please login first');
    
    // Optimistic toggle
    const newFavoriteState = !isFavorite;
    setIsFavorite(newFavoriteState);
    
    if (!newFavoriteState) {
      if (favoriteId) {
        await supabase.from('favorites').delete().eq('id', favoriteId);
        setFavoriteId(null);
      } else {
        await supabase.from('favorites').delete().eq('user_id', currentUser.id).eq('product_id', id);
      }
    } else {
      const { data, error } = await supabase.from('favorites').insert({
        user_id: currentUser.id,
        product_id: id
      }).select().single();
      if (!error && data) {
        setFavoriteId(data.id);
      } else {
        setIsFavorite(false); // Revert on failure
        console.error('Favorite insert failed:', error);
      }
    }
  };

  const handleContactMerchant = async () => {
    if (!currentUser) return toast.error('Please login first');
    
    const merchantId = product.merchant_id || product.merchant?.id;
    if (!merchantId) return toast.error('Merchant unavailable');
    
    try {
      // Check if conversation exists
      const { data: existingConv } = await supabase.from('conversations')
        .select('id')
        .eq('buyer_id', currentUser.id)
        .eq('merchant_id', merchantId)
        .eq('product_id', product.id)
        .maybeSingle();
        
      if (existingConv) {
        navigate('/chat', { state: { conversationId: existingConv.id } });
        return;
      }
      
      // Create new conversation
      const { data: newConv, error } = await supabase.from('conversations').insert({
        buyer_id: currentUser.id,
        merchant_id: merchantId,
        product_id: product.id
      }).select().single();
      
      if (error) throw error;
      
      if (newConv) {
        // Create initial system/introduction message
        await supabase.from('messages').insert({
          conversation_id: newConv.id,
          sender_id: currentUser.id,
          content: `Hi! I'm interested in "${product.title}" and would like to know more about it.`
        });
        navigate('/chat', { state: { conversationId: newConv.id } });
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      toast.error('Could not start conversation: ' + error.message);
    }
  };

  if (loading) return <div className="min-h-screen bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center">Loading...</div>;
  if (!product) return <div>Product not found</div>;

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50 dark:bg-neutral-900 pb-32 font-sans">
      {/* Visual Header / Main Image */}
      <div className="relative h-[55vh] bg-neutral-200 dark:bg-neutral-800 rounded-b-[2.5rem] overflow-hidden shadow-sm">
        <button 
          onClick={() => navigate(-1)}
          className="absolute top-12 left-6 z-20 w-11 h-11 rounded-full border border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl flex items-center justify-center text-neutral-900 dark:text-white shadow-glass transition-transform active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button 
          onClick={() => {
            if (navigator.share) {
              navigator.share({
                title: product.title,
                text: 'Check out this luxury piece on DOSRA',
                url: window.location.href,
              }).catch(console.error);
            } else {
              navigator.clipboard.writeText(window.location.href);
              toast.success('Link copied to clipboard!');
            }
          }}
          className="absolute top-12 right-6 z-20 w-11 h-11 rounded-full border border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl flex items-center justify-center text-neutral-900 dark:text-white shadow-glass transition-transform active:scale-95"
        >
          <Share2 className="w-5 h-5" />
        </button>

        <AnimatePresence mode="wait">
          <motion.img 
            key={activeImage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            src={product.images[activeImage] || "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1000"} 
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1000";
            }}
            className="w-full h-full object-cover" 
            alt={product.title} 
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10 pointer-events-none" />
      </div>

      {/* Thumbnail Navigation under image */}
      <div className="px-6 py-5 flex items-center gap-3 overflow-x-auto scrollbar-hide">
        {product.images.map((img: string, i: number) => (
          <button 
            key={i}
            onClick={() => setActiveImage(i)}
            className={`w-16 h-16 rounded-2xl overflow-hidden shrink-0 border-2 transition-all ${activeImage === i ? "border-primary dark:border-primary shadow-md" : "border-transparent opacity-70 hover:opacity-100"}`}
          >
            <img 
              src={img || "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1000"} 
              onError={(e) => {
                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1000";
              }}
              className="w-full h-full object-cover" 
              alt="" 
            />
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="px-6 mt-2 relative z-20">
        <div className="flex justify-between items-start mb-2">
            <h1 className="text-3xl font-bold text-neutral-900 dark:text-white leading-tight">{product.title}</h1>
        </div>
        <div className="flex items-center gap-3 mb-6">
          <p className="font-bold text-primary dark:text-[#C5A059] text-2xl">
             EGP {product.discount_price ? product.discount_price.toLocaleString() : (product.original_price?.toLocaleString() || 125000)}
          </p>
          {product.discount_price && (
             <p className="text-neutral-500 line-through text-md">
               EGP {product.original_price?.toLocaleString()}
             </p>
          )}
        </div>

        <p className="text-base text-neutral-600 dark:text-neutral-300 leading-relaxed mb-8 font-medium">
          {product.description || 'Exquisite modern design, featuring legendary craftsmanship and premium upholstery.'}
        </p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white dark:bg-neutral-800 p-4 rounded-3xl shadow-sm border border-neutral-100 dark:border-neutral-700/50">
            <h4 className="font-bold text-sm text-neutral-900 dark:text-white mb-2 uppercase tracking-wider opacity-80">Materials</h4>
            <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1">{product.wood_type || 'Solid Oak'}</p>
            <p className="text-sm text-neutral-500">{product.material || 'Velvet'}</p>
          </div>
          <div className="bg-white dark:bg-neutral-800 p-4 rounded-3xl shadow-sm border border-neutral-100 dark:border-neutral-700/50">
             <h4 className="font-bold text-sm text-neutral-900 dark:text-white mb-2 uppercase tracking-wider opacity-80">Dimensions</h4>
             <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-1">W: {product.width || 240}cm</p>
             <p className="text-sm text-neutral-500">D: {product.length || 100}cm  H: {product.height || 85}cm</p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-5 bg-white dark:bg-neutral-800 rounded-[2rem] shadow-sm border border-neutral-100 dark:border-neutral-700/50 mb-8">
           <div className="w-14 h-14 rounded-full bg-neutral-100 dark:bg-neutral-700 shrink-0 overflow-hidden border border-neutral-200 dark:border-neutral-600">
             <img 
               src={product.merchant?.logo_url || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300"} 
               onError={(e) => {
                 (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300";
               }}
               className="w-full h-full object-cover" 
               alt="Merchant Logo"
             />
           </div>
           <div className="flex-1">
             <p className="text-xs text-neutral-500 font-medium mb-1 uppercase tracking-wider">Crafted by</p>
             <p className="font-bold text-base text-neutral-900 dark:text-white">{product.merchant?.shop_name || 'Premium Workshop'}</p>
           </div>
           <Button 
             size="sm" 
             variant="outline" 
             className="rounded-full text-xs font-bold h-10 px-5 border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800"
             onClick={() => navigate(`/store/${product.merchant_id}`)}
           >
             <Store className="w-4 h-4 mr-2" /> View Store
           </Button>
        </div>
      </div>

      {/* Floating Action Stack */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-2xl border-t border-neutral-200 dark:border-neutral-800 z-50 flex flex-col gap-3 pb-safe pt-5">
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="w-14 h-14 rounded-2xl shrink-0 border-neutral-200 dark:border-neutral-700 pointer-events-auto flex items-center justify-center transition-transform active:scale-90 bg-white/50 dark:bg-neutral-800/50"
            onClick={toggleFavorite}
          >
            <motion.div animate={isFavorite ? { scale: [1, 1.2, 1] } : {}}>
              <Heart className={`w-6 h-6 transition-colors ${isFavorite ? 'fill-[#DC3545] text-[#DC3545]' : 'text-neutral-900 dark:text-white'}`} />
            </motion.div>
          </Button>
          <Button 
            className="flex-1 h-14 rounded-2xl text-base font-bold bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 shadow-md transition-transform active:scale-95"
            onClick={handleContactMerchant}
          >
            Contact Merchant
          </Button>
        </div>
        <Button 
           className="w-full h-14 rounded-2xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] hover:from-[#b5914a] hover:to-[#c5a059] pointer-events-auto text-white font-bold text-base shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-95 border-none"
           onClick={() => navigate('/ai-studio')}
        >
           <Camera className="w-5 h-5" />
           AI Design Studio
        </Button>
      </div>
    </div>
  );
}
