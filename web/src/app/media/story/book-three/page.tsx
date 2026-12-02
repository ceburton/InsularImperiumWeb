import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Metadata } from 'next';
import StoryReader from '@/components/StoryReader';
import { books, readerBook } from '@/lib/books';
import { splitChapters } from '@/lib/story';

// Rendered on every request, so the book's text is never kept as a static file on the CDN; src/proxy.ts lets only
// readers who have unlocked the books reach it.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Read The King's Table | Insular Imperium",
  description: "Read Insular Imperium: The King's Table, Book Three, with adjustable fonts, comfortable themes, and saved reading progress.",
};

export default async function BookThreeStoryPage() {
  return <StoryReader chapters={splitChapters(await readFile(path.join(process.cwd(), 'content/stories/Insular-Imperium-Book-Three.md'), 'utf8'))} book={readerBook(books[2])} />;
}
