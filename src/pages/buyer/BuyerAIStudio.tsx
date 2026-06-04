import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/src/components/ui/button';
import { Textarea } from '@/src/components/ui/textarea';
import { ArrowLeft, Camera, Sparkles, Image as ImageIcon, Save, CheckCircle, Wand2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'react-toastify';

export default function BuyerAIStudio() {
  const navigate = useNavigate();
  const location = useLocation();
  const [generating, setGenerating] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [roomImg, setRoomImg] = useState<string | null>(null);
  const [refImg, setRefImg] = useState<string | null>(location.state?.refImage || null);
  const [prompt, setPrompt] = useState('');
  
  // Advanced Controls State
  const [aspectRatio, setAspectRatio] = useState('1024x1024');
  const [creativity, setCreativity] = useState(50);
  const [hdUpscale, setHdUpscale] = useState(true);

  // Debug Terminal State
  const [debugLogs, setDebugLogs] = useState<string[]>([]);
  const [isTerminalOpen, setIsTerminalOpen] = useState(true);
  const addLog = (msg: string) => setDebugLogs(prev => [...prev, `${new Date().toLocaleTimeString()} - ${msg}`]);

  const quickChips = ['Warm Modern Style', 'Calm Colors', 'Cinematic Lighting', 'Luxury Damietta Salon'];

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please describe what you want to visualize');
      return;
    }
    
    setDebugLogs([]); // Clear old logs
    addLog("1. Initiating direct fetch via AllOrigins CORS Proxy...");
    setGenerating(true);
    setImageLoading(true);
    setGeneratedImage(null);

    try {
      const safePrompt = prompt.trim().substring(0, 60);
      const upscaleString = hdUpscale || creativity > 70 ? 'detailed, 8k, ' : '';
      const finalPrompt = `${upscaleString}${safePrompt}, luxury furniture, modern`;
      const seed = Math.floor(Math.random() * 10000);

      // 1. Construct the true Pollinations URL
      const targetUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(finalPrompt)}?seed=${seed}`;

      // 2. Wrap it in the AllOrigins CORS proxy
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`;
      
      addLog("2. Fetching real AI image through bridge...");

      // 3. Fetch the image as a Blob to ensure it fully downloads before displaying natively
      const response = await fetch(proxyUrl);
      if (!response.ok) throw new Error(`Proxy/API Error: ${response.status}`);

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      addLog("3. SUCCESS: Real AI Image downloaded completely!");
      setGeneratedImage(objectUrl);
      setImageLoading(false);
    } catch (err: any) {
      addLog(`FATAL ERROR: ${err.message}`);
      toast.error(err.message || 'Failed to generate image');
      setImageLoading(false);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    try {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.target = '_blank';
      link.download = `damietta-ai-design-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      toast.error('Failed to download image.');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6] dark:bg-[#1C1816] font-sans selection:bg-[#C5A059]/30">
      <div className="bg-white/80 dark:bg-[#2A1F1A]/80 backdrop-blur-xl px-6 pt-12 pb-6 border-b border-[#C5A059]/10 shadow-sm sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full border border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-md flex items-center justify-center text-[#3E2723] dark:text-white shadow-sm transition-transform active:scale-95"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-[#3E2723] dark:text-[#Fdfbf7] tracking-tight">
            <Sparkles className="text-[#C5A059] w-6 h-6" />
            AI Design Studio
          </h1>
        </div>
        <p className="text-sm text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 mt-3 font-medium">Create breathtaking visualization spaces.</p>
      </div>

      <div className="p-6 pb-32 max-w-2xl mx-auto w-full space-y-6">
        
        {/* Workspace Areas */}
        <div className="grid grid-cols-2 gap-4">
           <div 
             onClick={() => document.getElementById('room-upload')?.click()}
             className="bg-white dark:bg-[#2A1F1A] p-4 rounded-[2rem] shadow-[0_4px_20px_rgba(62,39,35,0.03)] border border-[#C5A059]/10 text-center flex flex-col items-center justify-center min-h-[160px] cursor-pointer hover:shadow-md transition relative overflow-hidden"
           >
              {roomImg ? (
                <img src={roomImg} className="absolute inset-0 w-full h-full object-cover" alt="Room preview" />
              ) : (
                <>
                  <Camera className="w-8 h-8 text-[#C5A059] mb-3" />
                  <h4 className="text-sm font-bold text-[#3E2723] dark:text-[#Fdfbf7] mb-1">Room Photo</h4>
                  <p className="text-xs text-[#3E2723]/50 dark:text-[#Fdfbf7]/50">Upload space</p>
                </>
              )}
           </div>
           
           <input 
             type="file" 
             id="room-upload" 
             className="hidden" 
             accept="image/*" 
             onChange={(e) => {
               const file = e.target.files?.[0];
               if (file) {
                 const reader = new FileReader();
                 reader.onload = (event) => setRoomImg(event.target?.result as string);
                 reader.readAsDataURL(file);
               }
             }}
           />
           
           <div 
             onClick={() => document.getElementById('ref-upload')?.click()}
             className="bg-white dark:bg-[#2A1F1A] p-4 rounded-[2rem] shadow-[0_4px_20px_rgba(62,39,35,0.03)] border border-[#C5A059]/10 text-center flex flex-col items-center justify-center min-h-[160px] cursor-pointer hover:shadow-md transition relative overflow-hidden"
           >
              {refImg ? (
                <img src={refImg} className="absolute inset-0 w-full h-full object-cover" alt="Reference preview" />
              ) : (
                <>
                  <ImageIcon className="w-8 h-8 text-[#C5A059] mb-3" />
                  <h4 className="text-sm font-bold text-[#3E2723] dark:text-[#Fdfbf7] mb-1">Reference</h4>
                  <p className="text-xs text-[#3E2723]/50 dark:text-[#Fdfbf7]/50">Select furniture</p>
                </>
              )}
           </div>
           
           <input 
             type="file" 
             id="ref-upload" 
             className="hidden" 
             accept="image/*" 
             onChange={(e) => {
               const file = e.target.files?.[0];
               if (file) {
                 const reader = new FileReader();
                 reader.onload = (event) => setRefImg(event.target?.result as string);
                 reader.readAsDataURL(file);
               }
             }}
           />
        </div>

        <div className="bg-white dark:bg-[#2A1F1A] p-6 rounded-[2rem] shadow-[0_4px_20px_rgba(62,39,35,0.03)] border border-[#C5A059]/10 space-y-5">
           <div>
             <label className="text-xs font-bold text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 mb-2 block uppercase tracking-wider">Design Prompt</label>
             <Textarea 
               value={prompt}
               onChange={e => setPrompt(e.target.value)}
               placeholder="e.g., A minimalist Scandinavian living room with warm lighting, centered around the selected sofa..." 
               className="min-h-[100px] bg-[#FAF9F6] dark:bg-[#1C1816] border-[#C5A059]/20 focus-visible:ring-[#C5A059] text-[15px] resize-none mb-3 rounded-2xl"
             />
             
             {/* Quick Prompt Chips */}
             <div className="flex flex-wrap gap-2 mb-2">
                {quickChips.map((chip, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setPrompt(prev => prev ? `${prev}, ${chip}` : chip)}
                    className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#C5A059]/10 text-[#C5A059] hover:bg-[#C5A059]/20 transition-colors"
                  >
                    + {chip}
                  </button>
                ))}
             </div>
           </div>
           
           {/* Advanced Controls */}
           <div className="pt-4 border-t border-[#C5A059]/10 space-y-4">
              <div className="flex justify-between items-center">
                 <label className="text-sm font-bold text-[#3E2723] dark:text-[#Fdfbf7] flex items-center gap-2">
                    <Wand2 className="w-4 h-4 text-[#C5A059]" /> Advanced Controls
                 </label>
                 <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#C5A059]">HD Upscale</span>
                    <button 
                      onClick={() => setHdUpscale(!hdUpscale)}
                      className={`w-10 h-6 rounded-full p-1 transition-colors ${hdUpscale ? 'bg-[#C5A059]' : 'bg-neutral-200 dark:bg-neutral-800'}`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white transition-transform ${hdUpscale ? 'translate-x-4' : 'translate-x-0'}`}></div>
                    </button>
                 </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="text-[11px] font-bold text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 block mb-2 uppercase">Aspect Ratio</label>
                    <select 
                      value={aspectRatio}
                      onChange={(e) => setAspectRatio(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] dark:bg-[#1C1816] border border-[#C5A059]/20 text-sm font-semibold text-[#3E2723] dark:text-white outline-none focus:ring-1 focus:ring-[#C5A059]"
                    >
                       <option value="1024x1024">1:1 Square</option>
                       <option value="1024x576">16:9 Landscape</option>
                       <option value="576x1024">9:16 Story</option>
                    </select>
                 </div>
                 <div>
                    <label className="text-[11px] font-bold text-[#3E2723]/60 dark:text-[#Fdfbf7]/60 block mb-2 uppercase">Creativity ({creativity}%)</label>
                    <input 
                      type="range" 
                      min="0" max="100" 
                      value={creativity}
                      onChange={(e) => setCreativity(parseInt(e.target.value))}
                      className="w-full h-2 bg-[#C5A059]/20 rounded-lg appearance-none cursor-pointer mt-3 outline-none"
                    />
                 </div>
              </div>
           </div>
           
           <Button 
              onClick={handleGenerate} 
              disabled={generating} 
              className="w-full h-14 rounded-2xl bg-[#3E2723] hover:bg-[#2A1F1A] text-white border-none shadow-sm shadow-[#3E2723]/20 flex items-center justify-center gap-2 font-bold text-base transition-transform active:scale-95 mt-4"
           >
             {generating ? <Sparkles className="w-5 h-5 animate-pulse" /> : <Sparkles className="w-5 h-5 text-[#C5A059]" />}
             {generating ? 'Rendering Space...' : 'Generate Premium Design'}
           </Button>
        </div>

        {/* AI Generated Preview (Glass Card) */}
        <AnimatePresence>
          {(imageLoading || generatedImage) && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative overflow-hidden rounded-[2.5rem] bg-white/60 dark:bg-[#2A1F1A]/60 backdrop-blur-2xl border border-white/40 dark:border-[#C5A059]/20 shadow-[0_12px_40px_rgba(62,39,35,0.1)] p-4 pt-16 flex flex-col"
            >
               <div className="absolute top-5 left-6 bg-white/80 dark:bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/30 text-xs font-bold text-[#3E2723] dark:text-[#Fdfbf7] flex items-center gap-1.5 shadow-sm">
                 {imageLoading ? (
                   <Loader2 className="w-3.5 h-3.5 text-[#C5A059] animate-spin" />
                 ) : (
                   <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                 )}
                 <span>{imageLoading ? 'Designing with AI...' : 'Masterpiece Ready'}</span>
               </div>
               
               <div className="aspect-square rounded-[1.5rem] overflow-hidden bg-neutral-200 dark:bg-neutral-850 mb-5 relative group min-h-[300px] flex items-center justify-center">
                  {imageLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FAF9F6]/20 dark:bg-[#1C1816]/50">
                      <Loader2 className="w-8 h-8 animate-spin text-[#C5A059] mb-3" />
                      <p className="text-xs text-neutral-400 font-bold uppercase tracking-wider animate-pulse">Rendering Space...</p>
                    </div>
                  )}
                  {generatedImage && !imageLoading && (
                    <img 
                      src={generatedImage} 
                      alt="DOSRA AI Design"
                      className="block w-full h-full object-cover"
                    />
                  )}
               </div>
               
               {!imageLoading && generatedImage && (
                 <div className="flex gap-3">
                   <Button onClick={handleDownload} className="flex-1 h-12 rounded-[1.2rem] bg-white dark:bg-[#3E2723] text-[#3E2723] dark:text-[#Fdfbf7] border border-[#C5A059]/30 hover:bg-[#FAF9F6] font-bold text-sm shadow-sm transition-transform active:scale-95">
                       <Save className="w-4 h-4 mr-2 text-[#C5A059]" /> Save Design
                   </Button>
                   <Button className="bg-gradient-to-r from-[#C5A059] to-[#D4AF37] hover:from-[#b5914a] hover:to-[#c5a059] text-white h-12 rounded-[1.2rem] px-6 font-bold shadow-md border-none transition-transform active:scale-95">
                     Request Custom Order
                   </Button>
                 </div>
               )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Floating System Terminal (Debug) */}
      <div className={`fixed bottom-4 right-4 bg-black/90 text-green-400 rounded-xl w-[320px] sm:w-[400px] z-50 shadow-2xl border border-green-500/30 font-mono transition-all duration-300 ${isTerminalOpen ? 'h-64 p-4' : 'h-11 p-2 overflow-hidden'}`} dir="ltr">
        <div className="flex justify-between items-center mb-2 border-b border-gray-700 pb-1">
          <h4 className="text-white font-semibold text-xs flex items-center gap-2">
            <span>⚙️ System Terminal (Debug)</span>
          </h4>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setDebugLogs([])} 
              className="text-gray-400 hover:text-white px-1.5 py-0.5 rounded bg-gray-800 hover:bg-gray-700 text-[10px]"
            >
              Clear
            </button>
            <button 
              onClick={() => setIsTerminalOpen(!isTerminalOpen)} 
              className="text-gray-300 hover:text-white px-1.5 py-0.5 text-[10px] bg-gray-800 rounded hover:bg-gray-700"
            >
              {isTerminalOpen ? '▼ Minimize' : '▲ Expand'}
            </button>
          </div>
        </div>
        {isTerminalOpen && (
          <div className="overflow-y-auto h-48 text-[11px] pb-4">
            {debugLogs.length === 0 && <p className="text-gray-500">Waiting for commands...</p>}
            {debugLogs.map((log, index) => (
              <div key={index} className="mb-1 break-all">{log}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
