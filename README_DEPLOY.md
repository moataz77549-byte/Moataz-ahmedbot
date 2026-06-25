# تعليمات نشر منصة معتز (Moataz AI Platform)

تم تحديث إعدادات المشروع لضمان نجاح النشر على Railway و Vercel.

## 1. النشر على Railway (للخلفية - Backend)
يتم استخدام Railway لاستضافة خادم API Gateway الآمن.

### الخطوات:
1. اربط مستودع GitHub بـ Railway.
2. سيقوم Railway تلقائياً باستخدام `server/Dockerfile` للبناء.
3. **هام جداً:** أضف المتغيرات البيئية التالية في إعدادات Railway (Variables):
   - `PORT`: `3001`
   - `OPENAI_API_KEY`: (مفتاح OpenAI الخاص بك)
   - `ANTHROPIC_API_KEY`: (مفتاح Anthropic الخاص بك)
   - `GEMINI_API_KEY`: (مفتاح Google Gemini الخاص بك)
   - `GROQ_API_KEY`: (مفتاح Groq الخاص بك)
   - `OPENROUTER_API_KEY`: (مفتاح OpenRouter الخاص بك)
   - `CORS_ORIGIN`: `https://moataz-platform.vercel.app` (أو رابط Vercel الخاص بك)

## 2. النشر على Vercel (للواجهة الأمامية - Frontend)
يتم استخدام Vercel لاستضافة واجهة المستخدم React/Vite.

### الخطوات:
1. اربط مستودع GitHub بـ Vercel.
2. اختر إطار العمل **Vite**.
3. **هام جداً:** أضف المتغير البيئي التالي في إعدادات Vercel:
   - `VITE_API_URL`: `https://moataz-platform-production.up.railway.app/api`
     *(استبدل الرابط برابط Railway الفعلي الخاص بك إذا كان مختلفاً)*.

## التعديلات التي تم إجراؤها:
- **Dockerfile:** تم إصلاح مسارات نسخ الملفات وأمر التشغيل ليشمل `server/dist/index.js`.
- **vercel.json:** تم تحديث الـ Rewrites لتوجيه طلبات `/api/*` مباشرة إلى خادم Railway لتجنب مشاكل CORS والـ 404.
- **package.json:** إضافة أمر `start` لتسهيل التعرف على نقطة انطلاق السيرفر.
- **الأمان:** تم التأكد من أن جميع مفاتيح API تُعالج في الخلفية فقط ولا تظهر في المتصفح.
