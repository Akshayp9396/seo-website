import rateLimit from 'express-rate-limit';

/**
 * Strict rate limiter for /api/analyze to prevent bot spam,
 * crawler abuse, and resource exhaustion.
 * Allows 10 scans per 15 minutes per IP.
 */
export const analyzeRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: 'draft-7', // Sends RateLimit-* headers
  legacyHeaders: false,
  message: {
    error: 'Too many analysis requests from this IP. Please wait 15 minutes before trying again.',
    retryAfterSeconds: 900,
  },
});
