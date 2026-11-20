// Minimal in-memory fixed-window rate limiter (single process). Protects the
// login endpoint and the public forms from brute force / spam without adding
// a dependency. Behind a proxy, set TRUST_PROXY=1 so req.ip is the client IP.
export function rateLimit({ windowMs, max, message, keyPrefix = '' }) {
  const hits = new Map();

  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (entry.reset <= now) hits.delete(key);
  }, Math.max(windowMs, 60_000)).unref();

  return (req, res, next) => {
    const key = `${keyPrefix}:${req.ip}`;
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.reset <= now) {
      entry = { count: 0, reset: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.reset - now) / 1000)));
      return res.status(429).json({ message });
    }
    return next();
  };
}
