import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/src/lib/supabase';
import { Button } from '@/src/components/ui/button';
import { Search, Plus, MoreVertical, Edit2, Trash2, Eye } from 'lucide-react';
import { Input } from '@/src/components/ui/input';

export default function MerchantProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'archived'>('all');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // We do a join to get the primary image
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        product_images (image_url)
      `)
      .eq('merchant_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
    } else {
      // Format the data
      const formatted = data.map(p => ({
        ...p,
        image: p.product_images?.[0]?.image_url || 'https://via.placeholder.com/150'
      }));
      setProducts(formatted);
    }
    setLoading(false);
  };

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    
    // Attempt deletion
    const { error } = await supabase.from('products').delete().eq('id', deleteId);
    
    if (error) {
      console.error('Failed to delete product', error);
      alert('Failed to delete product');
    } else {
      // Remove from state
      setProducts(prev => prev.filter(p => p.id !== deleteId));
    }
    setDeleteId(null);
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status?.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col min-h-screen bg-neutral-100 dark:bg-neutral-900 pb-24 md:pb-8">
      <div className="bg-white dark:bg-neutral-800 px-6 pt-10 pb-6 border-b border-neutral-200 dark:border-neutral-800 sticky top-0 z-10">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Products</h1>
          <Button onClick={() => navigate('/merchant/products/new')} className="rounded-full shadow-glass gap-2">
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Add Product</span>
          </Button>
        </div>
        
        <div className="flex flex-col gap-3">
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <Input 
              type="text" 
              placeholder="Search your products..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 bg-neutral-100 dark:bg-neutral-900 border-none"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {(['all', 'published', 'draft', 'archived'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition duration-200 shrink-0 ${statusFilter === filter ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-sm' : 'bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border border-neutral-200/50 dark:border-neutral-800'}`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-6">
        {deleteId && (
           <div className="fixed inset-0 bg-black/50 z-50 flex flex-col items-center justify-center p-4">
               <div className="bg-white dark:bg-neutral-800 p-6 rounded-3xl w-full max-w-sm flex flex-col gap-4">
                  <h3 className="text-xl font-bold">Delete Product</h3>
                  <p className="text-neutral-500 text-sm">Are you sure you want to delete this product? This action cannot be undone and will remove it from all buyer dashboards.</p>
                  <div className="flex gap-2 justify-end mt-2">
                     <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
                     <Button variant="destructive" onClick={handleDeleteConfirm}>Delete</Button>
                  </div>
               </div>
           </div>
        )}
        {loading ? (
          <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white dark:bg-neutral-800 rounded-[2rem] p-12 text-center shadow-sm border border-neutral-100 dark:border-neutral-800">
            <div className="w-20 h-20 bg-neutral-100 dark:bg-neutral-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="w-10 h-10 text-neutral-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">No products yet</h3>
            <p className="text-neutral-500 mb-6 max-w-sm mx-auto">
              Start adding your amazing furniture to your DOSRA catalog to attract buyers.
            </p>
            <Button onClick={() => navigate('/merchant/products/new')}>Create First Product</Button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white dark:bg-neutral-800 rounded-[2rem] p-12 text-center shadow-sm border border-neutral-100 dark:border-neutral-800">
            <h3 className="text-xl font-bold mb-2">No matching products</h3>
            <p className="text-neutral-500 mb-6 max-w-sm mx-auto">
              Adjust your filter or search query to find your items.
            </p>
            <Button variant="outline" onClick={() => { setSearch(''); setStatusFilter('all'); }}>Clear Search & Filters</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map(product => (
              <div key={product.id} className="bg-white dark:bg-neutral-800 rounded-3xl overflow-hidden shadow-sm border border-neutral-100 dark:border-neutral-800 group">
                <div className="relative h-48 bg-neutral-100 dark:bg-neutral-900 outline-none">
                  <img src={product.image} className="w-full h-full object-cover" alt="" />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-xs font-semibold shadow-sm text-neutral-900 border border-neutral-200">
                    {product.status}
                  </div>
                  <button className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md text-neutral-600 flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-neutral-900 dark:text-white truncate mb-1">{product.title}</h3>
                  <div className="flex justify-between items-end mb-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-primary">EGP {product.original_price}</span>
                      {product.discount_price && (
                        <span className="text-xs text-neutral-400 line-through">EGP {product.original_price}</span>
                      )}
                    </div>
                    <span className="text-xs text-neutral-500 flex items-center">
                      <Eye className="w-3 h-3 mr-1" /> {product.views || 0} views
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 border-t border-neutral-100 dark:border-neutral-700 pt-4">
                    <Button variant="secondary" size="sm" className="w-full h-10 text-xs" onClick={() => navigate(`/merchant/products/${product.id}`)}>
                      <Edit2 className="w-3 h-3 mr-2" /> Edit
                    </Button>
                    <Button variant="destructive" size="sm" className="w-full h-10 text-xs bg-error/10 text-error hover:bg-error/20" onClick={() => handleDelete(product.id)}>
                      <Trash2 className="w-3 h-3 mr-2" /> Delete
                    </Button>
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

// Ensure Package imported correctly
import { Package } from 'lucide-react';
