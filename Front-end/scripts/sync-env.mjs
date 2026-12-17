/**
 * يقرأ المتغير APP_URL فقط من ملف .env الخاص بالباك إند
 * ويولّد منه ملف src/environments/environment.ts.
 *
 * لا يتم قراءة أو نسخ أي متغير آخر (كلمات المرور والمفاتيح تبقى في الباك إند).
 *
 * لتغيير مسار ملف .env يمكنك تعيين المتغير BACKEND_ENV_PATH:
 *   BACKEND_ENV_PATH="C:\path\to\.env" npm run sync-env
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));

const backendEnvPath =
  process.env.BACKEND_ENV_PATH ?? resolve(currentDir, '../../Task-Management/.env');
const outputPath = resolve(currentDir, '../src/environments/environment.ts');

const FALLBACK_BASE_URL = 'http://127.0.0.1:8000';
const API_PREFIX = '/api';

function readAppUrl() {
  if (!existsSync(backendEnvPath)) {
    console.warn(`[sync-env] لم يتم العثور على: ${backendEnvPath}\n[sync-env] سيتم استخدام ${FALLBACK_BASE_URL}`);
    return FALLBACK_BASE_URL;
  }

  const lines = readFileSync(backendEnvPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^\s*APP_URL\s*=\s*(.*?)\s*$/);
    if (match) {
      const value = match[1].replace(/^["']|["']$/g, '').replace(/\/+$/, '');
      if (value) {
        return value;
      }
    }
  }

  console.warn(`[sync-env] APP_URL غير موجود، سيتم استخدام ${FALLBACK_BASE_URL}`);
  return FALLBACK_BASE_URL;
}

/**
 * 1) المتغير API_BASE_URL هو الأولوية (يُستخدم في بناء Docker). القيمة الفارغة تعني "نفس النطاق"
 *    أي أن الطلبات تذهب إلى /api على نفس السيرفر الذي يخدم الواجهة.
 * 2) وإلا تُقرأ APP_URL من .env الخاص بالباك إند.
 */
function resolveApiBaseUrl() {
  if (process.env.API_BASE_URL !== undefined) {
    return process.env.API_BASE_URL.replace(/\/+$/, '');
  }
  return readAppUrl();
}

const apiBaseUrl = resolveApiBaseUrl();

const fileContent = `// ملف مُولَّد تلقائياً بواسطة scripts/sync-env.mjs — لا تعدّله يدوياً.
export const environment = {
  production: false,
  apiBaseUrl: '${apiBaseUrl}',
  apiPrefix: '${API_PREFIX}',
} as const;
`;

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, fileContent, 'utf8');
console.log(`[sync-env] تم ضبط apiBaseUrl = ${apiBaseUrl}`);
