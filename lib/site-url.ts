function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim().replace(/^["']|["']$/g, '').replace(/\/+$/, '');
  if (!trimmed || trimmed === 'MY_APP_URL') return null;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    return new URL(withProtocol).toString().replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function getSiteBaseUrl(): string {
  const candidates = [
    process.env.APP_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
  ];

  for (const candidate of candidates) {
    if (candidate) {
      const normalized = normalizeUrl(candidate);
      if (normalized) return normalized;
    }
  }

  return 'http://localhost:3000';
}
