import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ar';

const translations: Record<Language, Record<string, string>> = {
  en: {
    welcome: 'Welcome back',
    settings: 'Settings',
    themeMode: 'Theme Mode',
    languageLabel: 'Language',
    discover: 'Discover Products',
    aiStudio: 'AI Design Studio',
    searchPlaceholder: 'Search furniture, styles...',
    category: 'Category',
    productTitle: 'Product Title',
    description: 'Description',
    contactMerchant: 'Contact Merchant',
    saveDesign: 'Save Design',
    generateDesign: 'Generate Design',
    renderingSpace: 'Rendering Space...',
    designPrompt: 'Design Prompt',
    logout: 'Secure Logout',
    totalProducts: 'Total Products',
    published: 'Published',
    drafts: 'Drafts',
    inquiries: 'Customer Inquiries',
    newProduct: 'New Product',
    luxuryCategories: 'Luxury Categories',
    favoritesUrl: 'Favorites',
    storeSettings: 'Store Settings',
    damiettaPortal: 'Damietta Partner Portal',
    myInbox: 'My Inbox',
    myDesigns: 'My Designs',
    navHome: 'Home',
    navExplore: 'Explore',
    navAIStudio: 'AI Studio',
    nav3DStudio: '3D Studio',
    navProfile: 'Profile',
    navChatHub: 'Chat Hub',
    navDashboard: 'Dashboard',
    navProducts: 'Products',
    navStore: 'Store Settings',
    workspaceOverview: 'Workspace Overview',
    activeBuyerChats: 'Active Buyer Chats',
    recentCatalog: 'Recent Catalog',
    alertCenter: 'Alert Center',
    today: 'Today',
    thisWeek: 'This Week',
    thisMonth: 'This Month',
    viewAll: 'View All',
    aiRoomVis: 'AI Room Visualization',
    aiRoomDesc: 'See how luxury furniture looks in your space before buying.',
    tryItNow: 'Try it now',
    featuredCol: 'Featured Collections',
    curatedForYou: 'Curated for You',
    welcomeBack: 'Welcome back',
    discoverLuxury: 'Discover luxury pieces...',
    filterActive: 'Category Filter Active',
    showAll: 'Show all'
  },
  ar: {
    welcome: 'مرحباً بك مجدداً',
    settings: 'الإعدادات',
    themeMode: 'وضع السمة',
    languageLabel: 'اللغة',
    discover: 'اكتشف المنتجات',
    aiStudio: 'استوديو تصميم الذكاء الاصطناعي',
    searchPlaceholder: 'ابحث عن الأثاث، الطراز...',
    category: 'الفئة',
    productTitle: 'اسم المنتج',
    description: 'الوصف',
    contactMerchant: 'اتصل بالورشة',
    saveDesign: 'حفظ التصميم',
    generateDesign: 'إنشاء التصميم',
    renderingSpace: 'جاري رندر المساحة...',
    designPrompt: 'وصف التصميم',
    logout: 'تسجيل خروج آمن',
    totalProducts: 'إجمالي المنتجات',
    published: 'المنشور',
    drafts: 'المسودات',
    inquiries: 'استفسارات العملاء',
    newProduct: 'منتج جديد',
    luxuryCategories: 'فئات الأثاث الفاخر',
    favoritesUrl: 'المفضلة',
    storeSettings: 'إعدادات المتجر',
    damiettaPortal: 'بوابة شركاء دمياط',
    myInbox: 'صندوق الرسائل',
    myDesigns: 'تصميماتي',
    navHome: 'الرئيسية',
    navExplore: 'اكتشف',
    navAIStudio: 'ستوديو الذكاء الاصطناعي',
    nav3DStudio: 'التصميم 3D',
    navProfile: 'حسابي',
    navChatHub: 'المحادثات',
    navDashboard: 'لوحة التحكم',
    navProducts: 'منتجاتي',
    navStore: 'إعدادات المتجر',
    workspaceOverview: 'نظرة عامة على مساحة العمل',
    activeBuyerChats: 'المحادثات النشطة للعملاء',
    recentCatalog: 'المنتجات المضافة حديثاً',
    alertCenter: 'مركز التنبيهات',
    today: 'اليوم',
    thisWeek: 'هذا الأسبوع',
    thisMonth: 'هذا الشهر',
    viewAll: 'عرض الكل',
    aiRoomVis: 'معاينة الغرفة بالذكاء الاصطناعي',
    aiRoomDesc: 'شاهد كيف تبدو قطع الأثاث الفاخر في مساحتك قبل الشراء.',
    tryItNow: 'جرب الآن',
    featuredCol: 'المجموعات المتميزة',
    curatedForYou: 'مختارات مخصصة لك',
    welcomeBack: 'مرحباً بك مجدداً',
    discoverLuxury: 'اكتشف قطع الأثاث الفاخر...',
    filterActive: 'تصفية الفئة نشطة',
    showAll: 'عرض الكل'
  }
};

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    if (saved === 'ar' || saved === 'en') return saved;
    return 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = () => {
    setLanguage(l => (l === 'en' ? 'ar' : 'en'));
  };

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
