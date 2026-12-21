import type { NextApiRequest, NextApiResponse } from 'next';
import { isIP } from 'node:net';

type Geography = { country?: string; region?: string; city?: string };

const UPSTREAM_TIMEOUT_MS = 1500;
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

function cleanText(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 100) : undefined;
}

function headerValue(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return undefined;
  try {
    return cleanText(decodeURIComponent(raw));
  } catch {
    return cleanText(raw);
  }
}

function countryName(code: string | undefined): string | undefined {
  if (!code) return undefined;
  try {
    return cleanText(regionNames.of(code.toUpperCase())) ?? code;
  } catch {
    return code;
  }
}

function isPublicIp(ip: string): boolean {
  const normalized = ip.startsWith('::ffff:') ? ip.slice(7) : ip;
  const version = isIP(normalized);
  if (version === 4) {
    const [a, b] = normalized.split('.').map(Number);
    if (a === 0 || a === 10 || a === 127) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
    return true;
  }
  if (version === 6) {
    const lower = normalized.toLowerCase();
    return lower !== '::1' && lower !== '::' && !lower.startsWith('fc') && !lower.startsWith('fd') && !lower.startsWith('fe80:');
  }
  return false;
}

function clientIp(req: NextApiRequest): string | undefined {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0];
  const candidate = (raw ?? (typeof req.headers['x-real-ip'] === 'string' ? req.headers['x-real-ip'] : undefined))?.trim();
  return candidate && isPublicIp(candidate) ? candidate : undefined;
}

async function queryProvider(url: string): Promise<Geography | undefined> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return undefined;
    const data = await response.json();
    if (data?.error || data?.success === false) return undefined;
    const geo: Geography = {
      country: cleanText(data.country ?? data.country_name),
      region: cleanText(data.region),
      city: cleanText(data.city),
    };
    return geo.country || geo.region || geo.city ? geo : undefined;
  } catch {
    return undefined;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchFallbackGeo(ip: string | undefined): Promise<Geography> {
  const encodedIp = ip ? encodeURIComponent(ip) : undefined;
  const providers = encodedIp
    ? [`https://ipwho.is/${encodedIp}`, `https://get.geojs.io/v1/ip/geo/${encodedIp}.json`]
    : ['https://ipwho.is/', 'https://get.geojs.io/v1/ip/geo.json'];
  for (const url of providers) {
    const geo = await queryProvider(url);
    if (geo) return geo;
  }
  return {};
}

export default async function handler(req: NextApiRequest, res: NextApiResponse<Geography>) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({});
  }

  res.setHeader('Cache-Control', 'no-store');

  const vercelGeo: Geography = {
    country: countryName(headerValue(req.headers['x-vercel-ip-country'])),
    region: headerValue(req.headers['x-vercel-ip-country-region']),
    city: headerValue(req.headers['x-vercel-ip-city']),
  };

  if (vercelGeo.country || vercelGeo.region || vercelGeo.city) {
    return res.status(200).json(vercelGeo);
  }

  const fallbackGeo = await fetchFallbackGeo(clientIp(req));
  return res.status(200).json(fallbackGeo);
}
