import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Send, Image as ImageIcon, CheckCheck, MessageSquare, ArrowLeft, ChevronLeft, Loader2, LogIn } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '@/src/contexts/AuthContext';

export default function ChatCenter() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isGuest, logout } = useAuth();

  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(location.state?.conversationId || null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(!isGuest);
  const [uploading, setUploading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isGuest) initChat();
    return () => {
      supabase.removeAllChannels();
    };
  }, []);

  useEffect(() => {
    if (activeConvId) {
      fetchMessages(activeConvId);
      subscribeToMessages(activeConvId);
    }
  }, [activeConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const initChat = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }
    setUser(user);

    const userRole = user.user_metadata?.role || 'buyer';
    
    // Fetch conversations
    const { data: convData, error } = await supabase
      .from('conversations')
      .select(`
        id,
        buyer_id,
        merchant_id,
        product_id,
        created_at,
        products (title)
      `)
      .or(`buyer_id.eq.${user.id},merchant_id.eq.${user.id}`)
      .order('created_at', { ascending: false });

    if (convData && !error) {
      const formattedConvs = [];
      for (const conv of convData) {
        let title = 'Product Inquiry';
        let avatar = '';
        
        if (userRole === 'merchant') {
          // Fetch buyer profile info
          const { data: profile } = await supabase.from('profiles').select('full_name, avatar_url').eq('id', conv.buyer_id).maybeSingle();
          if (profile) {
            title = profile.full_name || 'Buyer Partner';
            avatar = profile.avatar_url || '';
          }
        } else {
          // Fetch merchant info
          const { data: merchant } = await supabase.from('merchants').select('shop_name, logo_url').eq('id', conv.merchant_id).maybeSingle();
          if (merchant) {
            title = merchant.shop_name || 'Premium Workshop';
            avatar = merchant.logo_url || '';
          }
        }
        
        formattedConvs.push({
          id: conv.id,
          title,
          avatar,
          subtitle: (conv.products as any)?.title ? `Inquiry: ${(conv.products as any).title}` : 'General Discussion'
        });
      }
      setConversations(formattedConvs);

      // Auto-activate discussion if one was passed in state or if we have conversations
      if (location.state?.conversationId) {
        setActiveConvId(location.state.conversationId);
      } else if (formattedConvs.length > 0 && !activeConvId) {
        setActiveConvId(formattedConvs[0].id);
      }
    }
    setLoading(false);
  };

  const fetchMessages = async (convId: string) => {
    if (!convId) return;
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', convId)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setMessages(data);
    }
  };

  const subscribeToMessages = (convId: string) => {
    if (!convId) return;
    supabase.channel(`chat_${convId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${convId}`
      }, (payload) => {
        setMessages(prev => {
          // Prevent duplicates
          if (prev.some(m => m.id === payload.new.id || (m.content === payload.new.content && Math.abs(new Date(m.created_at).getTime() - new Date(payload.new.created_at).getTime()) < 5000))) {
            return prev;
          }
          return [...prev, payload.new];
        });
      })
      .subscribe();
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConvId || !user) return;

    const msg = {
      conversation_id: activeConvId,
      sender_id: user.id,
      content: newMessage.trim(),
      image_url: null,
      is_read: false
    };

    setNewMessage('');
    
    // Optimistic append
    const tempId = 'temp-' + Date.now();
    setMessages(prev => [...prev, { 
      ...msg, 
      id: tempId, 
      created_at: new Date().toISOString() 
    }]);

    const { error } = await supabase.from('messages').insert(msg);
    if (error) {
      console.error('Failed to send message', error);
      toast.error('Message send failed. Please ensure Supabase policies are active.');
      // Remove failed optimistic msg
      setMessages(prev => prev.filter(m => m.id !== tempId));
    } else {
      fetchMessages(activeConvId);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeConvId || !user) return;

    try {
      setUploading(true);
      const fileExt = file.name.split('.').pop() || 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${activeConvId}/${fileName}`;

      // Try uploading to 'chat-images' bucket, default to 'user_uploads' if it fails
      let bucketName = 'chat-images';
      let uploadRes = await supabase.storage.from(bucketName).upload(filePath, file);

      if (uploadRes.error) {
        console.warn('chat-images storage bucket failed, trying user_uploads fallback', uploadRes.error);
        bucketName = 'user_uploads';
        uploadRes = await supabase.storage.from(bucketName).upload(filePath, file);
      }

      if (uploadRes.error) {
         throw uploadRes.error;
      }

      const { data: { publicUrl } } = supabase.storage.from(bucketName).getPublicUrl(filePath);

      const msg = {
        conversation_id: activeConvId,
        sender_id: user.id,
        content: '[صورة / Image]',
        image_url: publicUrl,
        is_read: false
      };

      const { error } = await supabase.from('messages').insert(msg);
      if (error) throw error;

      fetchMessages(activeConvId);
      toast.success('Image sent successfully');
    } catch (error: any) {
      console.error('Image upload failed:', error);
      toast.error(`Upload error: ${error.message || 'Please enable row level security bucket permissions.'}`);
    } finally {
      setUploading(false);
    }
  };

  const activeConv = conversations.find(c => c.id === activeConvId);

  if (isGuest) {
    return (
      <div className="flex flex-col h-[calc(100vh-6rem)] md:h-screen items-center justify-center bg-[#FAF9F6] dark:bg-[#1C1816] text-center p-8">
        <div className="w-24 h-24 rounded-full border border-[#C5A059]/20 bg-white dark:bg-[#2A1F1A] flex items-center justify-center mx-auto mb-6 shadow-[0_8px_30px_rgba(197,160,89,0.1)]">
           <MessageSquare className="w-10 h-10 text-[#C5A059]" />
        </div>
        <h3 className="text-2xl font-bold text-[#3E2723] dark:text-[#Fdfbf7] mb-3">Authentication Required</h3>
        <p className="text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 leading-relaxed font-medium mb-8 max-w-sm">Please login or register to communicate with merchants and coordinate orders securely.</p>
        <Button onClick={async () => { await logout(); navigate('/login'); }} className="h-14 bg-[#3E2723] hover:bg-[#2A1F1A] text-white px-8 rounded-full font-bold">
           Login to Continue
        </Button>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-6rem)] md:h-screen bg-[#FAF9F6] dark:bg-[#1C1816] overflow-hidden relative pb-16 md:pb-0 font-sans selection:bg-[#C5A059]/30 w-full">
      {/* Hidden file input */}
      <input 
        type="file" 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleImageUpload} 
      />

      {/* Sidebar: Conv List */}
      <div className={`w-full md:w-80 bg-white/85 dark:bg-[#2A1F1A]/85 backdrop-blur-xl border-r border-[#C5A059]/10 flex flex-col ${activeConvId ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6 pt-10 border-b border-[#C5A059]/10 flex justify-between items-center">
          <h2 className="text-xl font-bold flex items-center gap-2 text-[#3E2723] dark:text-[#Fdfbf7] tracking-tight">
            <MessageSquare className="w-6 h-6 text-[#C5A059]" />
            Inbox
          </h2>
          
          {/* Prominent Back to Home from Inbox */}
          <button 
            onClick={() => {
              const role = user?.user_metadata?.role || 'buyer';
              navigate(role === 'merchant' ? '/merchant/dashboard' : '/home');
            }}
            className="w-10 h-10 rounded-full bg-neutral-100 dark:bg-[#1C1816] flex items-center justify-center hover:scale-105 transition-transform"
          >
            <ChevronLeft className="w-5 h-5 text-[#C5A059]" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-1 p-3">
          {loading ? (
            <div className="p-6 text-center text-[#3E2723]/50 dark:text-[#Fdfbf7]/50 font-medium animate-pulse">
              Loading inbox...
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-6 text-center text-[#3E2723]/50 dark:text-[#Fdfbf7]/50 font-medium">
              No active conversations yet.
            </div>
          ) : (
            conversations.map(conv => (
              <div 
                key={conv.id}
                onClick={() => setActiveConvId(conv.id)}
                className={`p-4 rounded-2xl cursor-pointer transition-all flex items-center gap-3 ${activeConvId === conv.id ? 'bg-[#3E2723] shadow-md text-white' : 'hover:bg-[#C5A059]/5'}`}
              >
                {conv.avatar ? (
                  <img src={conv.avatar} className="w-10 h-10 rounded-full object-cover shrink-0 border border-[#C5A059]/20" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#C5A059]/10 flex items-center justify-center text-[#C5A059] font-bold shrink-0">
                    {(conv.title?.[0] || 'O').toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className={`font-bold text-sm truncate ${activeConvId === conv.id ? 'text-white' : 'text-[#3E2723] dark:text-[#Fdfbf7]'}`}>{conv.title}</h4>
                  <p className={`text-xs truncate ${activeConvId === conv.id ? 'text-white/70' : 'text-[#3E2723]/60 dark:text-[#Fdfbf7]/50'}`}>{conv.subtitle}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      {activeConvId ? (
        <div className={`flex-1 flex flex-col bg-[#FAF9F6] dark:bg-[#1C1816] ${activeConvId ? 'flex' : 'hidden md:flex'}`}>
          {/* Active Chat Header */}
          <div className="h-20 bg-white/80 dark:bg-[#2A1F1A]/80 backdrop-blur-xl border-b border-[#C5A059]/10 flex items-center px-6 shadow-[0_4px_20px_rgba(62,39,35,0.03)] z-10 justify-between">
            <div className="flex items-center gap-4">
              <button 
                className="w-10 h-10 flex items-center justify-center rounded-full bg-[#FAF9F6] dark:bg-[#1C1816] border border-[#C5A059]/10 text-[#3E2723] dark:text-[#Fdfbf7]" 
                onClick={() => setActiveConvId(null)}
              >
                <ArrowLeft className="w-5 h-5 text-[#C5A059]" />
              </button>
              
              {activeConv?.avatar ? (
                <img src={activeConv.avatar} className="w-11 h-11 rounded-full object-cover border border-[#C5A059]/20" />
              ) : (
                <div className="w-11 h-11 rounded-full border border-[#C5A059]/20 bg-[#FAF9F6] dark:bg-[#1C1816] flex items-center justify-center text-[#C5A059] font-bold text-lg">
                  {(activeConv?.title?.[0] || 'O').toUpperCase()}
                </div>
              )}
              
              <div>
                 <h3 className="font-bold text-sm text-[#3E2723] dark:text-[#Fdfbf7]">{activeConv?.title || 'Order Discussion'}</h3>
                 <p className="text-xs text-[#C5A059] font-bold mt-0.5">{activeConv?.subtitle || 'Connected'}</p>
              </div>
            </div>

            {/* Sticky Native Back Trigger to Main Dashboard/Home */}
            <button 
              onClick={() => {
                const role = user?.user_metadata?.role || 'buyer';
                navigate(role === 'merchant' ? '/merchant/dashboard' : '/home');
              }}
              className="px-4 py-2 text-xs font-bold bg-[#3E2723] text-white dark:bg-[#C5A059] dark:text-[#1C1816] rounded-xl flex items-center gap-1 hover:scale-105 active:scale-95 transition-transform"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-10">
                <span className="inline-block px-4 py-2 rounded-full bg-[#C5A059]/10 text-[#C5A059] font-bold text-xs uppercase tracking-widest">Beginning of conversation</span>
              </div>
            )}
            
            {messages.map(msg => {
              const isMine = msg.sender_id === user?.id;
              return (
                <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] rounded-[1.5rem] p-4 ${isMine ? 'bg-[#3E2723] text-white rounded-tr-sm shadow-md' : 'bg-white dark:bg-[#2A1F1A] border border-[#C5A059]/10 text-[#3E2723] dark:text-[#Fdfbf7] shadow-sm rounded-tl-sm'}`}>
                    
                    {/* Render Image Attachment if present */}
                    {msg.image_url && (
                      <div className="mb-3 rounded-xl overflow-hidden max-w-full">
                        <img 
                          src={msg.image_url} 
                          alt="Attachment Upload" 
                          className="max-h-64 object-cover w-full cursor-zoom-in"
                          onClick={() => window.open(msg.image_url, '_blank')}
                        />
                      </div>
                    )}
                    
                    <p className="text-[15px] leading-relaxed">{msg.content}</p>
                    <div className={`text-[10px] mt-2 flex justify-end items-center gap-1 font-bold ${isMine ? 'text-white/60' : 'text-[#3E2723]/40 dark:text-[#Fdfbf7]/40'}`}>
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {isMine && <CheckCheck className="w-3.5 h-3.5 text-[#C5A059]" />}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white/80 dark:bg-[#2A1F1A]/80 backdrop-blur-xl border-t border-[#C5A059]/10 relative z-20 pb-safe">
            <form onSubmit={sendMessage} className="flex gap-3 items-center max-w-4xl mx-auto">
              {/* Image Upload Trigger */}
              <Button 
                type="button" 
                variant="ghost" 
                size="icon" 
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="shrink-0 text-[#C5A059] hover:bg-[#C5A059]/10 rounded-full w-12 h-12"
              >
                {uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ImageIcon className="w-5 h-5" />
                )}
              </Button>
              
              <Input 
                value={newMessage} 
                onChange={e => setNewMessage(e.target.value)} 
                placeholder={uploading ? "Uploading image attachment..." : "Write your message..."}
                disabled={uploading}
                className="flex-1 rounded-[1.5rem] bg-[#FAF9F6] dark:bg-[#1C1816] border-[#C5A059]/20 h-14 px-5 text-[15px] focus-visible:ring-[#C5A059]"
              />
              
              <Button 
                type="submit" 
                size="icon" 
                disabled={!newMessage.trim() || uploading}
                className="shrink-0 rounded-full h-14 w-14 bg-[#3E2723] hover:bg-[#2A1F1A] text-[#C5A059] shadow-md border-none transition-transform active:scale-95"
              >
                <Send className="w-5 h-5 fill-current" />
              </Button>
            </form>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center bg-[#FAF9F6] dark:bg-[#1C1816]">
          <div className="text-center p-8 max-w-sm">
            <div className="w-24 h-24 rounded-full border border-[#C5A059]/20 bg-white dark:bg-[#2A1F1A] flex items-center justify-center mx-auto mb-6 shadow-[0_8px_30px_rgba(197,160,89,0.1)]">
               <MessageSquare className="w-10 h-10 text-[#C5A059]" />
            </div>
            <h3 className="text-2xl font-bold text-[#3E2723] dark:text-[#Fdfbf7] mb-3">DOSRA Secure Comms</h3>
            <p className="text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 leading-relaxed font-medium">Select a conversation from the active threads to start messaging.</p>
          </div>
        </div>
      )}
    </div>
  );
}
