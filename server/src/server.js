import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { api } from './routes.js';
import { loadDb } from './db.js';

// Load server/.env (dev only — Render/production uses dashboard env vars)
try {
  process.loadEnvFile(new URL('../.env', import.meta.url));
} catch { /* no .env — fine in production */ }

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// CORS: allow the Vite dev server and any FRONTEND_URL set in production
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
  'https://krishivanni.netlify.app',
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
];

loadDb();

const app = express();

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return cb(null, true);
    if (allowedOrigins.some(o => origin.startsWith(o))) return cb(null, true);
    cb(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
}));

app.use(express.json({ limit: '1mb' }));

app.use('/api', api);

// In production, serve the Vite build from the frontend's dist folder
// (only needed if you co-deploy; Vercel handles this separately)
const distDir = path.join(__dirname, '../../dist');
app.use(express.static(distDir));
app.get('*splat', (_req, res) => {
  const index = path.join(distDir, 'index.html');
  res.sendFile(index, (err) => {
    if (err) res.json({ name: 'Krishi-Vaani API', docs: 'GET /api/health' });
  });
});

// Central error handler
app.use((e, _req, res, _next) => {
  const status = e.status ?? 500;
  if (status >= 500) console.error(e);
  res.status(status).json({ error: e.message ?? 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Krishi-Vaani API listening on http://localhost:${PORT}`);
});
