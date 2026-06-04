import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Textarea } from '@/src/components/ui/textarea';
import { Settings, LogOut, Save, Image as ImageIcon, Sun, Moon, Globe, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useTheme } from '@/src/lib/ThemeContext';
import { useLanguage } from '@/src/lib/LanguageContext';
import { useAuth } from '@/src/contexts/AuthContext';

export default function StoreSettings() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { language: lang, toggleLanguage: toggleLang } = useLanguage();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>({ shop_name: '', address: '', description: '', logo_url: '', cover_url: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setUser(user);
      const { data } = await supabase.from('merchants').select('*').eq('id', user.id).single();
      setProfile({
        shop_name: data?.shop_name || user.user_metadata?.shop_name || '',
        address: data?.address || '',
        description: data?.description || '',
        logo_url: data?.logo_url || '',
        cover_url: data?.cover_url || ''
      });
    }
    setLoading(false);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    
    const updates = {
      id: user.id,
      shop_name: profile.shop_name,
      address: profile.address,
      description: profile.description,
      logo_url: profile.logo_url,
      cover_url: profile.cover_url,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('merchants').upsert(updates);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Store profile updated successfully!');
    }
    setSaving(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) return <div className="min-h-screen bg-neutral-100 dark:bg-[#1C1816] flex items-center justify-center">Loading...</div>;

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6] dark:bg-[#1C1816] pb-24 md:pb-8 font-sans">
      <div className="bg-white/80 dark:bg-[#2A1F1A]/80 backdrop-blur-xl px-6 pt-10 pb-6 border-b border-[#C5A059]/10 sticky top-0 z-10 shadow-sm flex justify-between items-center">
        <h1 className="text-2xl font-bold flex items-center gap-2 text-[#3E2723] dark:text-[#Fdfbf7]">
          <Settings className="text-[#C5A059] w-6 h-6" />
          Store Identity
        </h1>
        <Button onClick={handleSave} disabled={saving} className="rounded-full bg-[#3E2723] hover:bg-[#2A1F1A] text-white border-none shadow-sm h-10 px-5">
           <Save className="w-4 h-4 mr-2" /> Save
        </Button>
      </div>

      <div className="p-6 max-w-2xl mx-auto w-full space-y-6 mt-4">
        <div className="bg-white dark:bg-[#2A1F1A] p-6 rounded-3xl shadow-[0_4px_20px_rgba(62,39,35,0.03)] border border-[#C5A059]/10 space-y-5">
           <h2 className="text-lg font-bold text-[#3E2723] dark:text-[#Fdfbf7] tracking-tight mb-2">Public Branding</h2>
           
           <div>
             <label className="text-xs font-semibold text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 mb-2 block uppercase tracking-wider">Shop Name</label>
             <Input 
               value={profile.shop_name} 
               onChange={e => setProfile({...profile, shop_name: e.target.value})} 
               className="h-12 bg-[#FAF9F6] dark:bg-[#1C1816] border-[#C5A059]/20 focus-visible:ring-[#C5A059] text-[15px]"
             />
           </div>

           <div>
             <label className="text-xs font-semibold text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 mb-2 block uppercase tracking-wider">Logo URL</label>
             <div className="flex gap-3">
               <Input 
                 value={profile.logo_url} 
                 onChange={e => setProfile({...profile, logo_url: e.target.value})} 
                 placeholder="https://..."
                 className="h-12 bg-[#FAF9F6] dark:bg-[#1C1816] border-[#C5A059]/20 focus-visible:ring-[#C5A059] text-[15px]"
               />
               <div className="w-12 h-12 rounded-xl bg-[#FAF9F6] dark:bg-[#1C1816] border border-[#C5A059]/20 flex items-center justify-center shrink-0 overflow-hidden">
                  {profile.logo_url ? <img src={profile.logo_url} className="w-full h-full object-cover" /> : <ImageIcon className="w-5 h-5 text-neutral-400" />}
               </div>
             </div>
           </div>

           <div>
             <label className="text-xs font-semibold text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 mb-2 block uppercase tracking-wider">Cover Image URL</label>
             <div className="flex gap-3">
               <Input 
                 value={profile.cover_url} 
                 onChange={e => setProfile({...profile, cover_url: e.target.value})} 
                 placeholder="https://..."
                 className="h-12 bg-[#FAF9F6] dark:bg-[#1C1816] border-[#C5A059]/20 focus-visible:ring-[#C5A059] text-[15px]"
               />
             </div>
             {profile.cover_url && (
               <div className="mt-3 aspect-[3/1] rounded-2xl overflow-hidden border border-[#C5A059]/20">
                 <img src={profile.cover_url} className="w-full h-full object-cover" />
               </div>
             )}
           </div>
           
           <div>
             <label className="text-xs font-semibold text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 mb-2 block uppercase tracking-wider">Address / Location</label>
             <Input 
               value={profile.address} 
               onChange={e => setProfile({...profile, address: e.target.value})} 
               placeholder="e.g. Damietta Furniture City" 
               className="h-12 bg-[#FAF9F6] dark:bg-[#1C1816] border-[#C5A059]/20 focus-visible:ring-[#C5A059] text-[15px]"
             />
           </div>
           
           <div>
             <label className="text-xs font-semibold text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 mb-2 block uppercase tracking-wider">Store Description</label>
             <Textarea 
               value={profile.description} 
               onChange={e => setProfile({...profile, description: e.target.value})} 
               placeholder="Tell buyers about your workshop..." 
               className="min-h-[100px] bg-[#FAF9F6] dark:bg-[#1C1816] border-[#C5A059]/20 focus-visible:ring-[#C5A059] text-[15px] resize-none"
             />
           </div>
        </div>

        <div className="bg-white dark:bg-[#2A1F1A] p-6 rounded-3xl shadow-[0_4px_20px_rgba(62,39,35,0.03)] border border-[#C5A059]/10 space-y-4">
            <h3 className="font-bold text-[#3E2723] dark:text-[#Fdfbf7] mb-2 uppercase tracking-widest text-xs">Preferences</h3>
            
            <div className="flex items-center justify-between py-3 border-b border-[#C5A059]/10">
               <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-full bg-[#FAF9F6] dark:bg-[#1C1816] border border-[#C5A059]/20 flex items-center justify-center text-[#C5A059]">
                   {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                 </div>
                 <div>
                   <p className="font-bold text-[#3E2723] dark:text-[#Fdfbf7] text-sm">Theme Mode</p>
                   <p className="text-xs text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 font-medium">{theme === 'dark' ? 'Dark' : 'Light'}</p>
                 </div>
               </div>
               <Button variant="outline" size="sm" className="rounded-full border-[#C5A059]/30 text-[#3E2723] dark:text-[#Fdfbf7] hover:bg-[#C5A059]/10" onClick={toggleTheme}>Toggle</Button>
            </div>

            <div className="flex items-center justify-between py-3">
               <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-full bg-[#FAF9F6] dark:bg-[#1C1816] border border-[#C5A059]/20 flex items-center justify-center text-[#C5A059]">
                   <Globe className="w-5 h-5" />
                 </div>
                 <div>
                   <p className="font-bold text-[#3E2723] dark:text-[#Fdfbf7] text-sm">Language</p>
                   <p className="text-xs text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 font-medium">{lang === 'ar' ? 'العربية' : 'English'}</p>
                 </div>
               </div>
               <Button variant="outline" size="sm" className="rounded-full border-[#C5A059]/30 text-[#3E2723] dark:text-[#Fdfbf7] hover:bg-[#C5A059]/10" onClick={toggleLang}>Change</Button>
            </div>
         </div>

         <div className="bg-white dark:bg-[#2A1F1A] p-6 rounded-3xl shadow-[0_4px_20px_rgba(62,39,35,0.03)] border border-[#C5A059]/10 space-y-4">
             <h3 className="font-bold text-[#3E2723] dark:text-[#Fdfbf7] mb-2 uppercase tracking-widest text-xs">Trust & Verification</h3>
             <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#55B355]/10 border border-[#55B355]/20 flex items-center justify-center text-[#55B355]">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-[#3E2723] dark:text-[#Fdfbf7] text-sm">Account Status</p>
                    <p className="text-xs text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 font-medium">Standard Account</p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="rounded-full border-[#C5A059] text-[#C5A059] hover:bg-[#C5A059] hover:text-white font-bold" 
                  onClick={() => toast.success('Verification request submitted successfully. Our team will review your account.')}
                >
                  Request Verification
                </Button>
             </div>
         </div>

        <div className="bg-white dark:bg-[#2A1F1A] p-6 rounded-3xl shadow-[0_4px_20px_rgba(62,39,35,0.03)] border border-[#C5A059]/10 space-y-4">
           <h2 className="text-lg font-bold text-[#DC3545]">System</h2>
           <Button variant="outline" className="w-full text-[#DC3545] border-[#DC3545]/30 hover:bg-[#DC3545] hover:text-white rounded-full h-12 font-bold" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" /> Secure Logout
           </Button>
        </div>
      </div>
    </div>
  );
}
