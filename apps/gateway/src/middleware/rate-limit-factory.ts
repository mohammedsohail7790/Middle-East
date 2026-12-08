import rateLimit from 'express-rate-limit';

/**
 * The shared per-IP (or per-user) rate limiter. It lives in its own file so the public forms gateway (index-public.ts) can use it without loading the rest of the
 * middleware index, which pulls in billing and Redis. MiddlewareFactory.createRateLimit calls this; behaviour is unchanged.
 */
export function createRateLimit(options: {
    windowMs: number;
    max: number;
    message?: string;
    skipSuccessfulRequests?: boolean;
    keyGenerator?: (req: any) => string;
}) {
    return rateLimit({
        windowMs: options.windowMs,
        max: options.max,
        message: options.message || 'Too many requests',
        skipSuccessfulRequests: options.skipSuccessfulRequests || false,
        keyGenerator: options.keyGenerator || ((req: any) => {
            const user = (req as any).user;
            return user ? `user-${user.id}` : req.ip || 'unknown';
        }),
        standardHeaders: true,
        legacyHeaders: false,
    });
}
