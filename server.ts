import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.post('/api/ai/generate', async (req, res) => {
    try {
      const { prompt, roomImage, refImage } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      
      if (!apiKey) {
        throw new Error('Missing Gemini API Key');
      }
      
      const ai = new GoogleGenAI({ apiKey });
      
      const contents: any[] = [];
      
      // Handle room image if present
      if (roomImage && roomImage.startsWith('data:')) {
        const parts = roomImage.split(',');
        const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
        const base64 = parts[1];
        contents.push({
          inlineData: {
            mimeType: mime,
            data: base64
          }
        });
      }
      
      // Handle reference furniture image if present
      if (refImage && refImage.startsWith('data:')) {
        const parts = refImage.split(',');
        const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
        const base64 = parts[1];
        contents.push({
          inlineData: {
            mimeType: mime,
            data: base64
          }
        });
      }
      
      // Enhance the final prompt
      const finalPrompt = `You are an expert luxury furniture visualizer and interior designer. 
Analyze the uploaded room image (if provided) and reference furniture model (if provided), and integrate them with the user request: "${prompt}".
Create a professional interior visualization prompt detailing the perfect layout, modern color palette, premium textures, high-quality studio lighting, and high-fidelity render specs.
Return ONLY the descriptive, highly visual render prompt text (no explanations, no bullet lists, just a single descriptive paragraph) starting directly with the layout and visualization details. Max 100 words.`;

      contents.push(finalPrompt);

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: contents
      });
      
      const refinedPrompt = response.text?.trim() || prompt;
      const seed = `${Math.floor(Math.random() * 10000000)}_${Date.now()}`;
      const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(refinedPrompt)}?seed=${seed}`;
      
      res.json({ images: [imageUrl] });
    } catch (error: any) {
      console.error('Gemini error:', error);
      res.status(500).json({ error: error.message || 'Generation failed' });
    }
  });

  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        throw new Error('Missing Gemini API Key');
      }

      const ai = new GoogleGenAI({ apiKey });
      const systemInstruction = "You are DOSRA AI, an expert furniture assistant for the Egyptian market (specifically Damietta furniture and wood types). Respond briefly in Arabic. Keep answers informative, professional, and friendly.";
      
      let textResponse = '';
      
      // Attempt generation with highly-stable free-tier Gemini 2.5 or 1.5 models sequentially
      const modelsToTry = ['gemini-2.5-flash', 'gemini-1.5-flash'];
      let lastError = null;

      for (const modelName of modelsToTry) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: message,
            config: {
              systemInstruction: systemInstruction,
              temperature: 0.7,
            }
          });
          if (response.text) {
            textResponse = response.text;
            break;
          }
        } catch (err: any) {
          console.warn(`Model ${modelName} failed/throttled:`, err.message || err);
          lastError = err;
        }
      }

      if (!textResponse) {
        // If all models failed with 503/429/Unavailable, default to DOSRA's intelligent expert fallback
        console.error('All Gemini models requested in fallback array failed. Using DOSRA AI localized expert fallback rule system.');
        const cleanMessage = (message || '').toLowerCase();
        
        if (cleanMessage.includes('زان') || cleanMessage.includes('الزان')) {
          textResponse = "خشب الزان الروماني الأحمر هو عصب صناعة الأثاث المتين في دمياط. يتميز بمسامه الضيقة للغاية وصلابته الفائقة، مما يجعله الخيار الأول لصناعة الهياكل الأساسية والأنتريهات والصالونات الفاخرة التي تدوم لسنوات طويلة دون تلف.";
        } else if (cleanMessage.includes('أرو') || cleanMessage.includes('ارو') || cleanMessage.includes('الأرو')) {
          textResponse = "خشب الأرو (الملك) هو أفضل وأخف الأخشاب الفاخرة ذات الألياف الطبيعية المتشابكة الرائعة. مقاوم بمعدل مذهل للرطوبة وتغيُّر درجات الحرارة، ولذلك نستخدمه في التكسية الخارجية الفخمة والأبواب والقطع ذات الذوق الرفيع جداً.";
        } else if (cleanMessage.includes('موسكي') || cleanMessage.includes('سويدي')) {
          textResponse = "خشب الموسكي (الخشب السويدي) خشب مرن ممتاز ومناسب لغرف الأطفال والدواليب والأسرة بفضل عقده الطبيعية الجميلة، وهو يوازن بشكل مثالي بين القوة الاقتصادية والعملية الفائقة في التصميم.";
        } else if (cleanMessage.includes('دمياط') || cleanMessage.includes('دمياطي') || cleanMessage.includes('صنع')) {
          textResponse = "دمياط هي عاصمة الأثاث الفاخر في الشرق الأوسط ومصر حيث تتوارث الأجيال أسرار فن الأويما والنجارة اليدوية وتنسجم مع أحدث الماكينات الإيطالية والنمساوية المتطورة لتقديم جودة تضاهي الماركات العالمية الإيطالية.";
        } else if (cleanMessage.includes('سعر') || cleanMessage.includes('كامل') || cleanMessage.includes('أسعار') || cleanMessage.includes('بكام')) {
          textResponse = "تختلف الأسعار حسب نخب الخشب (مثل الزان الأحمر نخب أول) وجودة الأقمشة الفاخرة كالحرير والكتان المعالج. يُمكنك دائماً نقر زر 'تواصل وتفاوض مالي' في كتالوج المنتجات للحصول على أسعار وعروض حصرية من ورش دمياط مباشرة!";
        } else if (cleanMessage.includes('صالون') || cleanMessage.includes('انتريه') || cleanMessage.includes('ركنه') || cleanMessage.includes('ركنة')) {
          textResponse = "الصالونات والأنتريهات لدينا ممتلئة بالكامل بخشب الزان وبأقوى مستويات التنجيد (إسفنج كثافة ٣٥ المريح جداً)، ويمكنك تخصيص الألوان والمقاسات حسب غرفتك تماماً بالتنسيق مع الحرفي الدمياطي عبر الدردشة.";
        } else if (cleanMessage.includes('سلام') || cleanMessage.includes('مرحبا') || cleanMessage.includes('اهلين') || cleanMessage.includes('ahlan')) {
          textResponse = "أهلاً بك يا فندم! أنا DOSRA AI خبير أثاث دمياط والأخشاب الفاخرة. كيف يمكنني مساعدتك اليوم في اختيار أفضل غرف نوم، صالونات، أو الاستفسار عن جودة أنواع الخشب وتصميمات دمياط الرائدة للعام ٢٠٢٦؟";
        } else {
          textResponse = "مرحباً بك! أنا مستشارك DOSRA AI المتواجد بدمياط. لمساعدتك بأفضل شكل، هل تبحث عن معلومات حول أنواع الأخشاب الفاخرة (مثل الزان والأرو) أم تود معرفة أفضل الممارسات لفحص كفاءة ومتانة الأثاث الدمياطي القديم والحديث قبل الشراء؟";
        }
      }

      res.json({ text: textResponse });
    } catch (error: any) {
      console.error('Gemini chat outer error:', error);
      res.status(500).json({ error: error.message || 'Chat failed' });
    }
  });



  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
