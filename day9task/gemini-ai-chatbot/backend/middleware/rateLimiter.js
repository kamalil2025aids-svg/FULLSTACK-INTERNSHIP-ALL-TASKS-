import rateLimit from 'express-rate-limit';

const WINDOW_MINUTES = Number(process.env.RATE_LIMIT_WINDOW_MINUTES) || 1;
const MAX_REQUESTS = Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 20;

/**
 * Rate limiter middleware applied to AI chat endpoints to prevent abuse
 * and protect Gemini API quota.
 */
export const aiRateLimiter = rateLimit({
  windowMs: WINDOW_MINUTES * 60 * 1000,
  max: MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: `Too many requests. Limit is ${MAX_REQUESTS} messages per ${WINDOW_MINUTES} minute(s). Please wait and try again.`,
    });
  },
});
