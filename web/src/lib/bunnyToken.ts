// Signs audiobook links for Bunny's token authentication, so only visitors who have unlocked the books can fetch
// the MP3s. Turn it on in the Bunny dashboard: Pull Zone (audio.insularimperium.com) > Security > Token
// Authentication, and copy its Url Token Authentication Key into BUNNY_TOKEN_KEY on Vercel.
// Without BUNNY_TOKEN_KEY the links are left as they are (and stay public on Bunny).
// The algorithm is Bunny's own (SHA256 token with the expiry and any query parameters, sorted).
import { createHash } from 'node:crypto';
import type { AudiobookChapter } from '@/lib/books';

const HOUR = 3600;

export const signingConfigured = () => Boolean(process.env.BUNNY_TOKEN_KEY);

export function signUrl(url: string, expires: number, key = process.env.BUNNY_TOKEN_KEY || '') {
  if (!key) return url;
  const u = new URL(url);
  const params = [...u.searchParams.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const parameterData = params.map(([k, v]) => `${k}=${v}`).join('&');
  const parameterUrl = params.map(([k, v]) => `&${k}=${encodeURIComponent(v)}`).join('');
  const signaturePath = decodeURIComponent(u.pathname);
  const token = createHash('sha256').update(key + signaturePath + expires + parameterData).digest('base64')
    .replace(/\n/g, '').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  return `${u.protocol}//${u.host}${u.pathname}?token=${token}${parameterUrl}&expires=${expires}`;
}

// Expiry rounded up to a whole window, so a link stays the same for a while (caches and podcast apps see the same
// URL) and is good for at least `lifetime` seconds.
export function expiryFor(lifetime: number, window: number, now = Date.now()) {
  const seconds = Math.floor(now / 1000);
  return Math.ceil(seconds / window) * window + lifetime;
}

// Links for the audiobook page: good for at least a day, the same for six hours.
export const pageExpiry = (now = Date.now()) => expiryFor(24 * HOUR, 6 * HOUR, now);
// Links in the private podcast feeds: good for at least 30 days, the same for a week. Apps re-read the feed
// well before then.
export const feedExpiry = (now = Date.now()) => expiryFor(30 * 24 * HOUR, 7 * 24 * HOUR, now);

export function signChapters(chapters: AudiobookChapter[], expires: number): AudiobookChapter[] {
  return chapters.map(c => ({ ...c, url: signUrl(c.url, expires), downloadUrl: signUrl(`${c.url}?download=1`, expires) }));
}
