import { books } from '@/lib/books';
import { podcastFeed } from '@/lib/podcastFeed';

// Rendered on every request: the proxy (src/proxy.ts) lets only the private ?key= link through, and the MP3 links
// in it are signed for Bunny.
export const dynamic = 'force-dynamic';

export function GET() {
  return podcastFeed(books[0]);
}
