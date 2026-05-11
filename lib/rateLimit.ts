const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const rateMap = new Map<string, { count: number; firstSeen: number }>();

export function getClientIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

export function isRateLimited(request: Request) {
  const ip = getClientIp(request);
  const now = Date.now();
  const entry = rateMap.get(ip);

  if (!entry || now - entry.firstSeen > RATE_LIMIT_WINDOW_MS) {
    rateMap.set(ip, { count: 1, firstSeen: now });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }

  rateMap.set(ip, { count: entry.count + 1, firstSeen: entry.firstSeen });
  return false;
}
