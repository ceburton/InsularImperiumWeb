// src/data/audiobook.json (Book One), src/data/audiobook-book2.json (Book Two) and src/data/audiobook-book3.json
// (Book Three) are written by `npm run audio:publish` (web/scripts/publish-audiobook.mjs). The book details live
// in books.ts.
import { privateFeedUrl } from '@/lib/access';
import { books, otherBooks, type AudiobookChapter, type Book } from '@/lib/books';
import { pageExpiry, signChapters } from '@/lib/bunnyToken';

export type { AudiobookChapter };
export type AudiobookInfo = Omit<Book, 'chapters'>;

export function audiobook(book: Book) {
  const { chapters, ...info } = book;
  return { chapters, book: info as AudiobookInfo, others: otherBooks(book) };
}

// Book One, as before.
export const { chapters, book } = audiobook(books[0]);

// What an audiobook page sends to the browser of a reader who has unlocked the books: MP3 links signed for Bunny
// (good for at least a day) and the book's private podcast feed link. Pages that use it render on every request.
export function signedAudiobook(source: Book) {
  const { chapters, book, others } = audiobook(source);
  return { chapters: signChapters(chapters, pageExpiry()), book: { ...book, feedUrl: privateFeedUrl(book.feedUrl, book.id) }, others };
}
