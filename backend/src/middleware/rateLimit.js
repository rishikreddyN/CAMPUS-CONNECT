export function createRateLimiter({ windowMs, maxRequests }) {
  const attempts = new Map();

  return (req, res, next) => {
    const key = req.ip ?? req.socket.remoteAddress ?? 'unknown';
    const now = Date.now();
    const current = attempts.get(key);
    const record = !current || now - current.startedAt >= windowMs
      ? { startedAt: now, count: 0 }
      : current;

    record.count += 1;
    attempts.set(key, record);

    if (record.count > maxRequests) {
      res.setHeader('Retry-After', Math.ceil((windowMs - (now - record.startedAt)) / 1000));
      return res.status(429).json({ error: 'Too many tracking attempts. Try again later.' });
    }
    return next();
  };
}
