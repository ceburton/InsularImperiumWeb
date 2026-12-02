import type { Metadata } from 'next';
import AudiobookPlayer from '@/components/AudiobookPlayer';
import { signedAudiobook } from '@/lib/audiobook';
import { books } from '@/lib/books';

// Rendered on every request: the MP3 links are signed for Bunny and the feed link carries its private key.
export const dynamic = 'force-dynamic';

const info = books[1];

export const metadata: Metadata = {
  title: "The Heir's Promise Audiobook | Insular Imperium",
  description: `${info.summary} Listen in your browser or in any podcast app.`,
  openGraph: { title: `${info.title}: The Audiobook`, description: info.summary, images: [{ url: info.cover, width: 3000, height: 3000 }] },
};

export default function BookTwoAudiobookPage() {
  const { book, chapters, others } = signedAudiobook(books[1]);
  return <AudiobookPlayer chapters={chapters} book={book} others={others.map(({ subtitle, audioPath }) => ({ subtitle, audioPath }))} />;
}
