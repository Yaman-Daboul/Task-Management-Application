# ---------- المرحلة 1: بناء تطبيق Angular ----------
FROM node:22-alpine AS build
WORKDIR /app

COPY package*.json ./
# npm ci إذا وُجد package-lock.json (أسرع وأدق)، وإلا npm install
RUN if [ -f package-lock.json ]; then npm ci --no-audit --no-fund; else npm install --no-audit --no-fund; fi

COPY . .

# رابط الـ API وقت البناء:
#  - فارغ (الافتراضي): نفس النطاق، أي /api (يمرّره nginx إلى الباك إند)  ← الأنسب للإنتاج
#  - أو رابط كامل مثل https://api.example.com إن كان الباك إند على نطاق آخر
ARG API_BASE_URL=""
ENV API_BASE_URL=${API_BASE_URL}

RUN npm run build -- --configuration production

# ---------- المرحلة 2: تقديم الملفات الثابتة عبر nginx ----------
FROM nginx:1.27-alpine

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/task-management-frontend/browser /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
