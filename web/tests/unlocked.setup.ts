import { mkdirSync, writeFileSync } from 'node:fs';
import { ACCESS_COOKIE, accessToken } from '../src/lib/access';

// Every test starts with the books unlocked, as a reader who has entered the password.
export default function globalSetup() {
  mkdirSync('test-results', { recursive: true });
  const cookie = { name: ACCESS_COOKIE, value: accessToken(), domain: '127.0.0.1', path: '/', expires: -1, httpOnly: true, secure: false, sameSite: 'Lax' as const };
  writeFileSync('test-results/unlocked.json', JSON.stringify({ cookies: [cookie], origins: [] }));
}
