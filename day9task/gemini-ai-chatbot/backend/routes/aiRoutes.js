import express from 'express';
import { chatWithGemini } from '../controllers/aiController.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// POST /api/ai/chat - Generate an AI response using Gemini
router.post('/chat', aiRateLimiter, chatWithGemini);

export default router;
