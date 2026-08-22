import rateLimit from 'express-rate-limit';
import { ApiError } from './error.js';

/**
 * Per-IP rate limiter for auth endpoints to slow down brute-force attacks.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { ok: false, message: 'Too many attempts. Try again in a few minutes.' },
});

/**
 * General API limiter for unauthenticated public endpoints.
 */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { ok: false, message: 'Too many requests. Slow down.' },
});

/** Guard that can be used inside handlers when a boolean precondition fails. */
export function fail(status, message) {
  throw new ApiError(status, message);
}