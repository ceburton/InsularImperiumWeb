// Locks the books (see src/lib/access.ts). Runs before every request for the reader and audiobook pages and
// the podcast feeds, including the cached static pages, so the text is never sent to anyone without the cookie.
import { NextResponse, type NextRequest } from 'next/server';
import { ACCESS_COOKIE, hasAccess, hasFeedAccess } from '@/lib/access';
import { books } from '@/lib/books';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Podcast feeds: the private ?key= link, or a reader who has unlocked in this browser.
  if (pathname.endsWith('/feed.xml')) {
    const book = books.find(b => new URL(b.feedUrl).pathname === pathname);
    if (book && (hasFeedAccess(book.id, request.nextUrl.searchParams.get('key')) || hasAccess(request.cookies.get(ACCESS_COOKIE)?.value))) return NextResponse.next();
    return new NextResponse('This podcast feed needs its private link. Unlock the books on insularimperium.com to get it.\n', {
      status: 401, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  if (hasAccess(request.cookies.get(ACCESS_COOKIE)?.value)) {
    const response = NextResponse.next();
    // Unlocked pages must never be kept by a shared cache and handed to someone else.
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  }
  const unlock = new URL('/unlock', request.url);
  unlock.searchParams.set('next', pathname + search);
  return NextResponse.redirect(unlock);
}

export const config = {
  matcher: ['/media/story/:path*', '/media/audiobook/:path*'],
};
