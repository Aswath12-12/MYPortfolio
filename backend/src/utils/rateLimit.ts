import type { RequestHandler } from 'express';
import rateLimitPkg from 'express-rate-limit';

export interface RateLimitConfig {
  windowMs?: number;
  max?: number;
  standardHeaders?: boolean | 'draft-6' | 'draft-7' | 'draft-8';
  legacyHeaders?: boolean;
  message?: unknown;
}

type RateLimitFn = (options?: RateLimitConfig) => RequestHandler;

export const createRateLimiter: RateLimitFn =
  typeof rateLimitPkg === 'function'
    ? (rateLimitPkg as unknown as RateLimitFn)
    : (rateLimitPkg as unknown as { default: RateLimitFn }).default;
