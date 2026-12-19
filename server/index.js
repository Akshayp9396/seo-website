import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import analyzeRouter from './routes/analyze.js';

const app = express();
const PORT = process.env.PORT || 5001;
const ALLOWED_ORIGIN =
  process.env.CLIENT_ORIGIN ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:5173');

// Trust first proxy if deployed behind Nginx/Vercel/Render so rate-limit uses real client IP
app.set('trust proxy', 1);

// Security HTTP headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Strict CORS: only allow the React frontend origin
app.use(
  cors({
    origin: ALLOWED_ORIGIN,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
    maxAge: 600,
  })
);

// Limit JSON body size to prevent payload flooding
app.use(express.json({ limit: '10kb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// SEO analysis route
app.use('/api/analyze', analyzeRouter);

// Global error handler (never leak stack traces in production)
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload too large.' });
  }
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`SEO Analyzer API running on http://localhost:${PORT}`);
  });
}

export default app;
