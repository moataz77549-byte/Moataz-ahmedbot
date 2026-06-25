FROM node:20-slim

WORKDIR /app

# تثبيت pnpm
RUN npm install -g pnpm

# نسخ ملفات التبعيات من الجذر ومن مجلد السيرفر
COPY package.json pnpm-lock.yaml* ./
COPY server/package.json ./server/

# تثبيت التبعيات للسيرفر فقط لتقليل حجم الحاوية
RUN cd server && pnpm install

# نسخ بقية ملفات المشروع
COPY . .

# بناء السيرفر (تحويل TypeScript إلى JavaScript)
RUN cd server && pnpm run build

# تحديد المنفذ
EXPOSE 3001

# تشغيل السيرفر
CMD ["node", "server/dist/index.js"]
