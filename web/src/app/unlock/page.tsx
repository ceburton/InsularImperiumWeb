import type { Metadata } from 'next';
import Link from 'next/link';
import { accessConfigured, safeNext } from '@/lib/access';
import { unlock } from './actions';
import './unlock.css';

export const metadata: Metadata = {
  title: 'Unlock the Books | Insular Imperium',
  robots: { index: false, follow: false },
};

// The password screen for the books (src/proxy.ts sends readers here), in the story-panel look: full-bleed art,
// a dark fade, and a dark gold-trimmed card with a Cinzel title and Georgia text.
export default async function UnlockPage({ searchParams }: { searchParams: Promise<{ next?: string; wrong?: string }> }) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const wrong = params.wrong === '1';
  const ready = accessConfigured();
  return (
    <main className="unlock">
      <div className="unlock-art" aria-hidden="true" />
      <div className="unlock-fade" aria-hidden="true" />
      <section className="unlock-card" aria-labelledby="unlock-title">
        <p className="unlock-eyebrow">Insular Imperium · The Books</p>
        <h1 id="unlock-title">The Books Are Sealed</h1>
        <p className="unlock-text">The full books and audiobooks are kept for readers with the password. Enter it to read and listen on this device for the next 30 days.</p>
        {ready ? (
          <form action={unlock} className="unlock-form">
            <input type="hidden" name="next" value={next} />
            <label htmlFor="unlock-password">Password</label>
            <input id="unlock-password" name="password" type="password" autoComplete="current-password" required autoFocus aria-invalid={wrong || undefined} aria-describedby={wrong ? 'unlock-wrong' : undefined} />
            {wrong && <p id="unlock-wrong" className="unlock-wrong" role="alert">That password is not right. Try again.</p>}
            <button type="submit">Unlock</button>
          </form>
        ) : (
          <p className="unlock-wrong" role="alert">The books are closed for now. Please check back soon.</p>
        )}
        <Link href="/media" className="unlock-back">← Back to Media</Link>
      </section>
    </main>
  );
}
