import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import aiRoutes from './routes/aiRoutes.js';
import { getActiveModelName } from './config/gemini.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Enable CORS for the configured frontend origin
app.use(
  cors({
    origin: CLIENT_URL,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

// Parse incoming JSON payloads
app.use(express.json({ limit: '1mb' }));

// Handle malformed JSON request bodies cleanly
app.use((err, _req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: 'Malformed JSON in request body.',
    });
  }
  return next(err);
});

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    model: getActiveModelName(),
  });
});

// AI routes
app.use('/api/ai', aiRoutes);

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found.',
  });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error.',
  });
});

app.listen(PORT, () => {
  console.log(`Nova AI backend running on http://localhost:${PORT}`);
});
