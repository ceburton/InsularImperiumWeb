# The Password on the Books

The full books (the reader at `/media/story`, `/media/story/book-two`, `/media/story/book-three`), the audiobook
pages, the podcast feeds and the MP3s on Bunny are locked behind one password. Everything else on the site
(the landing page, Features, the War Room, the Media page) stays open.

## How it works

| Piece | What locks it |
|---|---|
| Reader and audiobook pages | `web/src/proxy.ts` sends anyone without the `ii_books` cookie to `/unlock`. The pages render on every request, so the book text is never a static file on the CDN. |
| Book text files | Moved from `web/public/stories/` to `web/content/stories/`, which is not served. |
| Password screen | `/unlock` (`web/src/app/unlock/`). The right password sets a signed, HttpOnly cookie for 30 days. Wrong guesses wait 0.8 s. |
| MP3s | Bunny token authentication. The audiobook pages hand out MP3 links signed for at least a day (`web/src/lib/bunnyToken.ts`); unsigned links get 403 from Bunny. |
| Podcast feeds | Each book's feed needs its private link, `feed.xml?key=...`, shown on that book's audiobook page once unlocked. Its MP3 links are signed for at least 30 days and refresh whenever the app re-reads the feed. |

Changing `BOOK_PASSWORD` or `BOOK_ACCESS_SECRET` signs everyone out and changes every private feed link.

## Turning it on

1. **Vercel:** Project Settings > Environment Variables, for Production:
   - `BOOK_PASSWORD`: the password readers type.
   - `BOOK_ACCESS_SECRET`: a long random string (for example the output of `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`).
   - `BUNNY_TOKEN_KEY`: from step 2.
2. **Bunny:** Pull Zone for `audio.insularimperium.com` > Security > Token Authentication. Copy the **Url Token
   Authentication Key** into `BUNNY_TOKEN_KEY` (step 1), but leave token authentication switched off for now.
3. **Deploy:** merge the branch to `main` (or redeploy, if the variables were added after the merge). The pages now
   hand out signed links, which Bunny accepts while token authentication is still off.
4. **Bunny:** switch Token Authentication on. From then on only signed links play.

With no `BOOK_PASSWORD` or `BOOK_ACCESS_SECRET` a production build stays locked and `/unlock` says the books are
closed; `npm run dev` without them leaves the books open, so local work is not slowed down. To try the lock
locally, put the three variables in `web/.env.local`.

The publish scripts (`npm run audio:publish`, `audio:prune`) use the Storage Zone API, which token
authentication does not touch.

## Tests

`npm run test:reader` (after `npm run build`) runs with a test password and Bunny key from
`web/playwright.config.ts`; `tests/unlocked.setup.ts` unlocks every test, and `tests/access.spec.ts` checks the lock.
