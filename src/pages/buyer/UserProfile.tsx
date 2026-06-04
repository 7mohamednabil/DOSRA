import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { User, LogOut, Moon, Sun, Globe, Image as ImageIcon, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useTheme } from '@/src/lib/ThemeContext';
import { useLanguage } from '@/src/lib/LanguageContext';
import { useAuth } from '@/src/contexts/AuthContext';

export default function UserProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>({ full_name: '', avatar_url: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { language: lang, toggleLanguage: toggleLang, t } = useLanguage();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setUser(user);
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile({
        full_name: data?.full_name || user.user_metadata?.full_name || '',
        avatar_url: data?.avatar_url || '',
        phone: data?.phone || user.user_metadata?.phone || '',
        role: user.user_metadata?.role || 'buyer'
      });
    }
    setLoading(false);
  };

  const handleSaveAvatar = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      avatar_url: profile.avatar_url,
      full_name: profile.full_name,
      updated_at: new Date().toISOString()
    });
    
    if (error) toast.error('Failed to update avatar');
    else toast.success('Profile updated successfully');
    setSaving(false);
  };

  const { logout } = useAuth();
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) return <div className="text-center py-20 min-h-screen bg-[#FAF9F6] dark:bg-[#1C1816]">Loading...</div>;

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6] dark:bg-[#1C1816] pb-32 font-sans selection:bg-[#C5A059]/30">
      <div className="bg-white/80 dark:bg-[#2A1F1A]/80 backdrop-blur-xl px-6 pt-14 pb-6 border-b border-[#C5A059]/10 shadow-sm sticky top-0 z-30">
        <h1 className="text-2xl font-bold flex items-center gap-2 text-[#3E2723] dark:text-[#Fdfbf7] tracking-tight">
          <User className="text-[#C5A059] w-6 h-6" />
          Settings
        </h1>
      </div>

      <div className="p-6 max-w-lg mx-auto w-full mt-2 space-y-6">
         <div className="bg-white dark:bg-[#2A1F1A] p-8 rounded-[2rem] shadow-[0_4px_20px_rgba(62,39,35,0.03)] border border-[#C5A059]/10 text-center relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#C5A059]/10 rounded-full blur-[40px] -mr-10 -mt-10 pointer-events-none transition-transform group-hover:scale-150"></div>
            
            <div className="w-28 h-28 mx-auto mb-5 rounded-full border-4 border-[#F5F5DC] dark:border-[#3E2723] shadow-md overflow-hidden bg-[#FAF9F6] dark:bg-[#1C1816] flex items-center justify-center relative z-10">
               {profile.avatar_url ? (
                  <img src={profile.avatar_url} className="w-full h-full object-cover" />
               ) : (
                  <div className="text-4xl font-bold text-[#C5A059]">
                    {profile.full_name?.[0]?.toUpperCase() || 'U'}
                  </div>
               )}
            </div>
            <h2 className="text-2xl font-bold text-[#3E2723] dark:text-[#Fdfbf7] tracking-tight mb-1 relative z-10">{profile.full_name || 'DOSRA User'}</h2>
            <p className="text-[#C5A059] uppercase tracking-widest text-xs font-bold relative z-10">{profile.role}</p>
         </div>

         <div className="bg-white dark:bg-[#2A1F1A] p-6 rounded-[2rem] shadow-[0_4px_20px_rgba(62,39,35,0.03)] border border-[#C5A059]/10 space-y-5">
            <h3 className="font-bold text-[#3E2723] dark:text-[#Fdfbf7] mb-2 uppercase tracking-widest text-xs">Profile Branding</h3>
            
            <div>
              <label className="text-xs font-semibold text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 mb-2 block uppercase tracking-wider">Avatar Image URL</label>
              <div className="flex gap-3">
                <Input 
                  value={profile.avatar_url || ''} 
                  onChange={e => setProfile({...profile, avatar_url: e.target.value})} 
                  placeholder="https://..."
                  className="h-12 bg-[#FAF9F6] dark:bg-[#1C1816] border-[#C5A059]/20 focus-visible:ring-[#C5A059] text-[15px]" 
                />
                <Button 
                   onClick={handleSaveAvatar} 
                   disabled={saving}
                   className="h-12 bg-[#3E2723] hover:bg-[#2A1F1A] text-white border-none shadow-sm rounded-xl px-5"
                >
                  <Save className="w-4 h-4 text-[#C5A059]" />
                </Button>
              </div>
            </div>
         </div>

         <div className="bg-white dark:bg-[#2A1F1A] p-6 rounded-[2rem] shadow-[0_4px_20px_rgba(62,39,35,0.03)] border border-[#C5A059]/10 space-y-4">
             <h3 className="font-bold text-[#3E2723] dark:text-[#Fdfbf7] mb-2 uppercase tracking-widest text-xs">{t('settings') || 'Preferences'}</h3>
            
            <div className="flex items-center justify-between py-3 border-b border-[#C5A059]/10">
               <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-full bg-[#FAF9F6] dark:bg-[#1C1816] border border-[#C5A059]/20 flex items-center justify-center text-[#C5A059]">
                   {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                 </div>
                 <div>
                   <p className="font-bold text-[#3E2723] dark:text-[#Fdfbf7] text-sm">{t('themeMode') || 'Theme Mode'}</p>
                   <p className="text-xs text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 font-medium">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</p>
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
                   <p className="font-bold text-[#3E2723] dark:text-[#Fdfbf7] text-sm">{t('languageLabel') || 'Language'}</p>
                   <p className="text-xs text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 font-medium">{lang === 'ar' ? 'العربية' : 'English'}</p>
                 </div>
               </div>
               <Button variant="outline" size="sm" className="rounded-full border-[#C5A059]/30 text-[#3E2723] dark:text-[#Fdfbf7] hover:bg-[#C5A059]/10" onClick={toggleLang}>Change</Button>
            </div>
         </div>

         <div className="bg-white dark:bg-[#2A1F1A] p-6 rounded-[2rem] shadow-[0_4px_20px_rgba(62,39,35,0.03)] border border-[#C5A059]/10 space-y-4">
            <h3 className="font-bold text-[#3E2723] dark:text-[#Fdfbf7] mb-2 uppercase tracking-widest text-xs">Personal Information</h3>
            <div>
              <label className="text-xs font-semibold text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 mb-2 block uppercase tracking-wider">Full Name</label>
              <Input value={profile.full_name || ''} readOnly className="h-12 bg-[#FAF9F6] dark:bg-[#1C1816] border-none text-[15px] text-[#3E2723]/60 dark:text-[#Fdfbf7]/60" />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 mb-2 block uppercase tracking-wider">Phone Number</label>
              <Input value={profile.phone || ''} readOnly className="h-12 bg-[#FAF9F6] dark:bg-[#1C1816] border-none text-[15px] text-[#3E2723]/60 dark:text-[#Fdfbf7]/60" />
            </div>
         </div>

         <Button variant="outline" className="w-full text-[#DC3545] border-[#DC3545]/30 hover:bg-[#DC3545] hover:text-white rounded-[1.5rem] h-14 shadow-sm font-bold text-[15px]" onClick={handleLogout}>
            <LogOut className="w-5 h-5 mr-2" /> Secure Logout
         </Button>
      </div>
    </div>
  );
}
