import React, { useState } from 'react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Textarea } from '@/src/components/ui/textarea';
import { ImageUpload } from '@/src/components/ui/ImageUpload';
import { supabase } from '@/src/lib/supabase';
import { toast } from 'react-toastify';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function CustomRequests() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dimensions: '',
    budget_range: '',
    images: [] as string[]
  });

  const handleChange = (e: any) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      toast.error('Title and description are required');
      return;
    }
    
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not logged in');

      const { error } = await supabase.from('custom_requests').insert({
        buyer_id: user.id,
        title: formData.title,
        description: formData.description,
        dimensions: formData.dimensions,
        budget_range: formData.budget_range,
        reference_image_url: formData.images[0] || null, // take first image as reference
        status: 'open'
      });

      if (error) throw error;
      
      toast.success('Custom request submitted to merchants!');
      navigate('/home'); // Or to a 'my requests' list page
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-neutral-100 dark:bg-neutral-900 pb-32">
      <div className="bg-white dark:bg-neutral-800 px-6 pt-12 pb-6 border-b border-neutral-200 dark:border-neutral-800 sticky top-0 z-10 shadow-sm">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <PlusCircle className="text-primary w-6 h-6" />
          Request Custom Furniture
        </h1>
        <p className="text-neutral-500 mt-1">Submit your design ideas and get offers from verified workshops.</p>
      </div>

      <div className="p-6 max-w-2xl mx-auto w-full">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white dark:bg-neutral-800 p-6 rounded-3xl shadow-sm border border-neutral-100 dark:border-neutral-800">
            <h2 className="text-lg font-bold mb-4">Reference Images</h2>
            <ImageUpload 
              bucketName="user_uploads"
              folderPath="custom_requests"
              value={formData.images}
              onChange={(urls) => setFormData(p => ({ ...p, images: urls }))}
            />
          </div>

          <div className="bg-white dark:bg-neutral-800 p-6 rounded-3xl shadow-sm border border-neutral-100 dark:border-neutral-800 space-y-4">
            <h2 className="text-lg font-bold mb-4">Request Details</h2>
            
            <div>
              <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1 block">Title</label>
              <Input name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Custom Oak Dining Table for 8" required />
            </div>

            <div>
              <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1 block">Detailed Description</label>
              <Textarea 
                name="description" 
                value={formData.description} 
                onChange={handleChange} 
                placeholder="Describe exactly what you want manufactured, preferred materials, style, etc..." 
                required 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div>
                  <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1 block">Required Dimensions</label>
                  <Input name="dimensions" value={formData.dimensions} onChange={handleChange} placeholder="e.g. 200x100x75 cm" />
               </div>
               <div>
                  <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1 block">Budget Range (EGP)</label>
                  <Input name="budget_range" value={formData.budget_range} onChange={handleChange} placeholder="e.g. 15,000 - 20,000" />
               </div>
            </div>
          </div>

          <Button type="submit" className="w-full h-14 rounded-full text-lg shadow-lg" disabled={loading}>
            {loading ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : null}
            {loading ? 'Submitting...' : 'Submit Request to Workshops'}
          </Button>
        </form>
      </div>
    </div>
  );
}
