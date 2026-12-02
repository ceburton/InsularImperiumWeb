// The password on the books. The reader pages, the audiobook pages and the podcast feeds are locked until a visitor
// enters BOOK_PASSWORD on /unlock, which sets a signed cookie (src/proxy.ts checks it on every request). The MP3s
// on Bunny are locked separately by Bunny's token authentication (src/lib/bunnyToken.ts signs their links).
//
// Environment (Vercel project settings, and web/.env.local to try it locally):
//   BOOK_PASSWORD       the password readers type
//   BOOK_ACCESS_SECRET  a long random string that signs the cookies and the private podcast feed keys
// Changing either one signs everyone out and changes every private podcast feed link.
// With neither set, `npm run dev` leaves the books open; a production build keeps them locked.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const ACCESS_COOKIE = 'ii_books';
export const ACCESS_DAYS = 30;

const password = () => process.env.BOOK_PASSWORD || '';
const secret = () => process.env.BOOK_ACCESS_SECRET || '';

export const accessConfigured = () => Boolean(password() && secret());
// Only `next dev` with no password set skips the lock, so a missing variable on Vercel never opens the books.
export const accessOpen = () => !accessConfigured() && process.env.NODE_ENV === 'development';

// Every signature covers a hash of the password, so a new password retires old cookies and feed links.
function sign(purpose: string) {
  const passwordHash = createHash('sha256').update(password()).digest('hex');
  return createHmac('sha256', secret()).update(`${purpose}:${passwordHash}`).digest('base64url');
}

function same(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(input: string) {
  if (!accessConfigured()) return false;
  // Compare digests so the comparison takes the same time whatever the input's length.
  const digest = (s: string) => createHash('sha256').update(s.normalize('NFC')).digest('hex');
  return same(digest(input.trim()), digest(password().trim()));
}

// Cookie value: "<expiry in unix seconds>.<signature>".
export function accessToken(now = Date.now()) {
  const expires = Math.floor(now / 1000) + ACCESS_DAYS * 86400;
  return `${expires}.${sign(`access:${expires}`)}`;
}

export function hasAccess(token: string | undefined, now = Date.now()) {
  if (accessOpen()) return true;
  if (!accessConfigured() || !token) return false;
  const [expires, signature] = token.split('.');
  if (!/^\d+$/.test(expires || '') || !signature || Number(expires) * 1000 < now) return false;
  return same(signature, sign(`access:${expires}`));
}

// The key in a book's private podcast feed link (?key=...). Podcast apps cannot type a password, so the link is
// the password: it is shown only on the audiobook page, after unlocking.
export function feedKey(bookId: string) {
  return sign(`feed:${bookId}`).slice(0, 24);
}

export function hasFeedAccess(bookId: string, key: string | null) {
  if (accessOpen()) return true;
  return accessConfigured() && Boolean(key) && same(key!, feedKey(bookId));
}

export function privateFeedUrl(feedUrl: string, bookId: string) {
  return accessConfigured() ? `${feedUrl}?key=${feedKey(bookId)}` : feedUrl;
}

// Where /unlock may send the reader back to: a path on this site, never another site.
export function safeNext(next: unknown) {
  return typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : '/media';
}
