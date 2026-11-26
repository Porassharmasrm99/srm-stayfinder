/**
 * Simple fixed-window rate limiter kept in memory.
 *
 * On serverless hosting (Vercel) each warm instance keeps its own counters, so
 * this is a best-effort spam brake rather than a hard guarantee. Combined with
 * the honeypot + timing check it stops casual abuse without adding another
 * paid service. If abuse becomes a problem, swap this for a shared store.
 */
export class RateLimiter {
  private hits = new Map<string, { count: number; resetAt: number }>();

  private readonly limit: number;
  private readonly windowMs: number;
  private readonly maxKeys: number;

  // Explicit fields (not constructor parameter properties) keep this file
  // runnable with Node's built-in type stripping for unit tests.
  constructor(limit: number, windowMs: number, maxKeys = 5000) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.maxKeys = maxKeys;
  }

  /** Returns true if the request is allowed. */
  check(key: string, now = Date.now()): { allowed: boolean; retryAfterSeconds: number } {
    const entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      if (this.hits.size >= this.maxKeys) this.prune(now);
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
      return { allowed: true, retryAfterSeconds: 0 };
    }
    if (entry.count >= this.limit) {
      return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) };
    }
    entry.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
  }

  private prune(now: number) {
    for (const [k, v] of this.hits) if (v.resetAt <= now) this.hits.delete(k);
    // Still full? Drop the oldest entries.
    while (this.hits.size >= this.maxKeys) {
      const first = this.hits.keys().next().value;
      if (first === undefined) break;
      this.hits.delete(first);
    }
  }
}
