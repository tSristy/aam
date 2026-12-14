import 'dotenv/config';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import morgan from 'morgan';
import multer from 'multer';

import authRoutes from './routes/auth.routes.js';
import contentRoutes from './routes/content.routes.js';
import recordsRoutes from './routes/records.routes.js';
import siteRoutes from './routes/site.routes.js';
import { INVALID_TYPE_MESSAGE } from './middleware/upload.js';
import { UPLOAD_ROOT } from './config/storage.js';
import { HttpError } from './utils/http.js';
import { initDatabase } from './models/index.js';
import fs from 'fs/promises';
import { SERVER_STORAGE_DIR } from './config/storage.js';

async function ensureUploadDirs() {
  await fs.mkdir(SERVER_STORAGE_DIR, { recursive: true });
}

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const isProduction = process.env.NODE_ENV === 'production';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be configured and should be at least 32 characters.');
}

// Required when Express is behind Nginx/Cloudflare so req.protocol and client IP
// are resolved correctly. Keep TRUST_PROXY=0 locally unless you need it.
if (process.env.TRUST_PROXY === '1') {
  app.set('trust proxy', 1);
}

app.disable('x-powered-by');

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map((value) => value.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Server-to-server calls and tools such as curl/Postman may have no Origin.
      if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ''))) {
        return callback(null, true);
      }
      return callback(new Error('Origin is not allowed by CORS.'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    // Lets the admin panel read the Excel export's file name.
    exposedHeaders: ['Content-Disposition'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
if (!isProduction) app.use(morgan('dev'));

const staticUploads = express.static(UPLOAD_ROOT, {
  maxAge: isProduction ? '1y' : 0,
  immutable: isProduction,
  etag: true,
  index: false,
  dotfiles: 'deny',
  setHeaders(res) {
    // Filenames are unique, so production browsers/CDNs can safely cache them for a year.
    if (isProduction) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
    // Allows the frontend to display media when API and website use different subdomains.
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  }
});

// /uploads is what the API returns and what the Next.js rewrite proxies to;
// /api/uploads is kept for deployments that only forward /api to this server.
app.use('/uploads', staticUploads);
app.use('/api/uploads', staticUploads);

app.get('/api/health', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ ok: true, service: 'AAMF CMS API' });
});

app.use('/api/auth', authRoutes);
app.use('/api', contentRoutes);
app.use('/api', recordsRoutes);
app.use('/api', siteRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

app.use((err, _req, res, _next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, ...(err.details ? { errors: err.details } : {}) });
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ message: `Image is too large. Maximum size is ${process.env.IMAGE_UPLOAD_MAX_MB || 15} MB per image.` });
    }
    if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ message: 'Too many images in one upload, or an unexpected file field.' });
    }
    return res.status(400).json({ message: err.message });
  }

  if (err?.message === INVALID_TYPE_MESSAGE || err?.code === 'IMAGE_OPTIMIZATION_FAILED') {
    return res.status(400).json({ message: err.message });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Malformed JSON body.' });
  }

  if (err?.original?.code === 'ER_DATA_TOO_LONG') {
    return res.status(400).json({ message: 'One of the fields is too long.' });
  }

  if (err?.message === 'Origin is not allowed by CORS.') {
    return res.status(403).json({ message: err.message });
  }

  console.error(err);
  const message = isProduction ? 'Something went wrong.' : err.message || 'Something went wrong.';
  return res.status(500).json({ message });
});

async function startServer() {
  await initDatabase();
  await ensureUploadDirs();

  app.listen(PORT, () => {
    console.log(`AAMF CMS API running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
