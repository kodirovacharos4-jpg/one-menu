import crypto from 'node:crypto';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_MENU_DATA } from './src/data/defaultMenu.ts';
import type { Dish, MeatType, MenuCategory, MenuData, SpiceLevel, TemplateId } from './src/types/menu.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.resolve(DATA_DIR, 'menu-store.json');
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');

function ensureStorageDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_MENU_DATA, null, 2), 'utf8');
  }
}

function readMenu(): MenuData {
  ensureStorageDirs();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as MenuData;
    if (!parsed?.restaurant || !Array.isArray(parsed.categories) || !Array.isArray(parsed.dishes)) {
      return structuredClone(DEFAULT_MENU_DATA);
    }
    return parsed;
  } catch {
    return structuredClone(DEFAULT_MENU_DATA);
  }
}

function isSafeImagePath(url: unknown): url is string {
  if (typeof url !== 'string' || !url) return false;
  return (
    /^\/src\/assets\/images\/[a-zA-Z0-9_\-./]+$/.test(url) ||
    /^\/uploads\/[a-zA-Z0-9_\-.]+$/.test(url)
  );
}

function sanitizeText(val: unknown, fallback: string, maxLen: number): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function sanitizeMenuPayload(input: unknown): MenuData | null {
  if (!input || typeof input !== 'object') return null;
  const body = input as Partial<MenuData>;
  if (!body.restaurant || !Array.isArray(body.categories) || !Array.isArray(body.dishes)) {
    return null;
  }

  const allowedTemplates: TemplateId[] = ['gourmet-dark', 'cream-bistro', 'editorial-minimal'];
  const allowedMeat: MeatType[] = ['beef', 'lamb', 'poultry', 'fish', 'meatless'];
  const allowedSpice: SpiceLevel[] = ['none', 'medium', 'hot'];

  const r = body.restaurant;
  const restaurant = {
    id: sanitizeText(r.id, DEFAULT_MENU_DATA.restaurant.id, 64),
    name: sanitizeText(r.name, DEFAULT_MENU_DATA.restaurant.name, 80),
    tagline: typeof r.tagline === 'string' ? r.tagline.trim().slice(0, 140) : '',
    address: typeof r.address === 'string' ? r.address.trim().slice(0, 120) : '',
    hours: typeof r.hours === 'string' ? r.hours.trim().slice(0, 80) : '',
    currency: sanitizeText(r.currency, 'сум', 12),
    serviceFeePercent:
      typeof r.serviceFeePercent === 'number' && Number.isFinite(r.serviceFeePercent)
        ? Math.max(0, Math.min(30, Math.round(r.serviceFeePercent)))
        : 10,
    template: allowedTemplates.includes(r.template) ? r.template : 'gourmet-dark',
    hideUnavailableInGuest: Boolean(r.hideUnavailableInGuest),
    updatedAt: new Date().toISOString(),
  };

  const categories: MenuCategory[] = body.categories.slice(0, 50).map((cat, idx) => ({
    id: sanitizeText(cat?.id, `cat-${idx}`, 64),
    name: sanitizeText(cat?.name, `Раздел ${idx + 1}`, 60),
    order: typeof cat?.order === 'number' && Number.isFinite(cat.order) ? cat.order : idx,
  }));

  const dishes: Dish[] = body.dishes.slice(0, 250).map((dish, idx) => ({
    id: sanitizeText(dish?.id, `dish-${idx}`, 64),
    categoryId: sanitizeText(dish?.categoryId, categories[0]?.id ?? 'cat-hot', 64),
    name: sanitizeText(dish?.name, 'Блюдо', 90),
    description: typeof dish?.description === 'string' ? dish.description.trim().slice(0, 320) : '',
    ingredients: typeof dish?.ingredients === 'string' ? dish.ingredients.trim().slice(0, 240) : '',
    price:
      typeof dish?.price === 'number' && Number.isFinite(dish.price)
        ? Math.max(0, Math.min(100_000_000, Math.round(dish.price)))
        : 0,
    weight: sanitizeText(dish?.weight, '250 г', 32),
    imageUrl: isSafeImagePath(dish?.imageUrl) ? dish.imageUrl : '',
    meatType: allowedMeat.includes(dish?.meatType) ? dish.meatType : 'beef',
    spiceLevel: allowedSpice.includes(dish?.spiceLevel) ? dish.spiceLevel : 'none',
    isAvailable: Boolean(dish?.isAvailable),
    isPopular: Boolean(dish?.isPopular),
  }));

  return { restaurant, categories, dishes };
}

function detectImageExtension(buffer: Buffer, mimeType: string): string | null {
  if (buffer.length < 12) return null;
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  if (mimeType === 'image/jpeg' && isJpeg) return '.jpg';
  if (mimeType === 'image/png' && isPng) return '.png';
  if (mimeType === 'image/webp' && isWebp) return '.webp';
  return null;
}

async function startServer(): Promise<void> {
  ensureStorageDirs();
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.use(
    '/uploads',
    (_req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      next();
    },
    express.static(UPLOADS_DIR)
  );

  app.get('/api/menu', (_req, res) => {
    const menu = readMenu();
    res.json(menu);
  });

  app.put('/api/menu', (req, res) => {
    const sanitized = sanitizeMenuPayload(req.body);
    if (!sanitized) {
      res.status(400).json({ error: 'Некорректная структура меню' });
      return;
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(sanitized, null, 2), 'utf8');
    res.json(sanitized);
  });

  app.post('/api/menu/reset', (_req, res) => {
    const fresh = structuredClone(DEFAULT_MENU_DATA);
    fresh.restaurant.updatedAt = new Date().toISOString();
    fs.writeFileSync(DATA_FILE, JSON.stringify(fresh, null, 2), 'utf8');
    res.json(fresh);
  });

  app.post('/api/upload', (req, res) => {
    const { mimeType, base64 } = req.body as { mimeType?: unknown; base64?: unknown };
    if (typeof mimeType !== 'string' || typeof base64 !== 'string') {
      res.status(400).json({ error: 'Некорректные данные изображения' });
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
      res.status(400).json({ error: 'Допустимы только JPG, PNG или WEBP' });
      return;
    }

    const cleanBase64 = base64.replace(/^data:[^;]+;base64,/, '');
    if (cleanBase64.length > 3_600_000) {
      res.status(413).json({ error: 'Размер файла не должен превышать 2.5 МБ' });
      return;
    }

    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length > 2_621_440) {
      res.status(413).json({ error: 'Размер файла не должен превышать 2.5 МБ' });
      return;
    }

    const ext = detectImageExtension(buffer, mimeType);
    if (!ext) {
      res.status(400).json({ error: 'Содержимое файла не соответствует изображению' });
      return;
    }

    const fileName = `dish_${crypto.randomUUID()}${ext}`;
    const resolvedTarget = path.resolve(UPLOADS_DIR, fileName);
    if (!resolvedTarget.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Недопустимый путь сохранения' });
      return;
    }

    fs.writeFileSync(resolvedTarget, buffer);
    res.json({ url: `/uploads/${fileName}` });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ONE MENU server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
