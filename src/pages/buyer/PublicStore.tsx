import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/src/lib/supabase';
import { ArrowLeft, Share2, Grid, Star } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { motion } from 'motion/react';
import { toast } from 'react-toastify';

export default function PublicStore() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [merchant, setMerchant] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStoreData();
  }, [id]);

  const fetchStoreData = async () => {
    if (!id) return;
    
    // Fetch merchant details (Assuming merchant logic overlaps with profile/custom fetching)
    const { data: merchantData, error: merchantError } = await supabase
      .from('merchants')
      .select('*')
      .eq('id', id)
      .single();

    if (merchantError || !merchantData) {
      toast.error('Store not found');
      navigate(-1);
      return;
    }
    
    setMerchant(merchantData);

    const { data: productData } = await supabase
      .from('products')
      .select(`
        id,
        title,
        original_price,
        product_images (image_url)
      `)
      .eq('merchant_id', id)
      .eq('status', 'published');

    if (productData) {
      setProducts(productData.map((p: any) => ({
        id: p.id,
        title: p.title,
        price: p.original_price,
        image: p.product_images?.[0]?.image_url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1000'
      })));
    }
    
    setLoading(false);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-900">Loading...</div>;

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50 dark:bg-neutral-900 pb-32 font-sans selection:bg-[#C5A059]/30">
      {/* Cover Image */}
      <div className="relative h-64 bg-neutral-200 dark:bg-neutral-800 rounded-b-[2rem] overflow-hidden">
        {merchant.cover_url ? (
          <img src={merchant.cover_url} className="w-full h-full object-cover" alt="Cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-[#2A1F1A] to-[#3E2723]" />
        )}
        <div className="absolute inset-0 bg-black/30 pointer-events-none" />
        <button 
          onClick={() => navigate(-1)}
          className="absolute top-12 left-6 z-20 w-11 h-11 rounded-full border border-white/20 bg-white/30 backdrop-blur-md flex items-center justify-center text-white shadow-sm transition-transform active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      </div>

      {/* Profile Section */}
      <div className="px-6 relative -mt-16 z-20 mb-8">
        <div className="flex items-end justify-between">
          <div className="w-32 h-32 rounded-[1.5rem] bg-white border-4 border-neutral-50 dark:border-neutral-900 overflow-hidden shadow-lg">
             {merchant.logo_url ? (
               <img src={merchant.logo_url} className="w-full h-full object-cover" alt="Logo" />
             ) : (
               <div className="w-full h-full bg-[#3E2723] flex items-center justify-center text-3xl font-bold text-[#C5A059]">
                  {merchant.shop_name?.charAt(0) || 'M'}
               </div>
             )}
          </div>
          <Button 
            variant="outline" 
            className="rounded-full shadow-sm gap-2 h-10 border-[#C5A059]/20 text-[#3E2723] dark:text-white font-bold" 
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: merchant.shop_name,
                  text: 'Check out this premium Damietta workshop on DOSRA',
                  url: window.location.href,
                }).catch(console.error);
              } else {
                navigator.clipboard.writeText(window.location.href);
                toast.success('Store link copied to clipboard!');
              }
            }}
          >
            <Share2 className="w-4 h-4" /> Share
          </Button>
        </div>
        
        <div className="mt-4">
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white">{merchant.shop_name || 'Premium Vendor'}</h1>
          <div className="flex items-center gap-2 mt-1">
             <Star className="w-4 h-4 text-[#C5A059] fill-current" />
             <span className="font-bold text-neutral-900 dark:text-white text-sm">4.9</span>
             <span className="text-neutral-500 text-sm">(120+ Reviews)</span>
          </div>
          <p className="mt-4 text-neutral-600 dark:text-neutral-300 font-medium">
             {merchant.description || 'Discover our exclusive luxury collection crafted with premium materials and exceptional attention to detail.'}
          </p>
        </div>
      </div>

      <div className="px-6 mb-6">
         <h2 className="text-xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
            <Grid className="w-5 h-5 text-[#C5A059]" /> Published Collections
         </h2>
      </div>

      {/* Grid */}
      <div className="px-6 grid grid-cols-2 gap-4">
        {products.map((product, index) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            key={product.id} 
            className="group cursor-pointer bg-white dark:bg-neutral-800 rounded-3xl p-3 shadow-sm border border-neutral-100 dark:border-neutral-700/50 hover:shadow-md transition-shadow" 
            onClick={() => navigate(`/product/${product.id}`)}
          >
            <div className="relative aspect-square bg-[#FAF9F6] rounded-2xl overflow-hidden mb-3">
              <img src={product.image} alt={product.title} className="w-full h-full object-cover transition duration-500 group-hover:scale-105" />
            </div>
            <div className="px-1 text-center">
              <h4 className="font-bold text-sm text-neutral-900 dark:text-white leading-tight mb-1 line-clamp-1 group-hover:text-[#C5A059] transition-colors">{product.title}</h4>
              <span className="font-bold text-[#C5A059] text-sm">EGP {product.price.toLocaleString()}</span>
            </div>
          </motion.div>
        ))}
        {products.length === 0 && (
           <div className="col-span-2 py-10 text-center text-neutral-500 font-medium">
              No products found for this vendor.
           </div>
        )}
      </div>
    </div>
  );
}
