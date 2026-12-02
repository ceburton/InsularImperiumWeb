import { createHash } from 'node:crypto';
import { test, expect } from '@playwright/test';
import { feedKey } from '../src/lib/access';
import { expiryFor, signUrl } from '../src/lib/bunnyToken';

// These tests start locked, as a visitor who has never entered the password.
test.use({ storageState: { cookies: [], origins: [] } });

const locked = ['/media/story', '/media/story/book-two', '/media/story/book-three', '/media/audiobook', '/media/audiobook/book-two', '/media/audiobook/book-three'];

test('every reader and audiobook page sends a locked visitor to the password screen', async ({ request }) => {
  for (const path of locked) {
    const res = await request.get(path, { maxRedirects: 0 });
    expect(res.status(), path).toBe(307);
    expect(res.headers().location, path).toBe(`/unlock?next=${encodeURIComponent(path)}`);
    // A Next.js data request for the page is locked too.
    const rsc = await request.get(path, { maxRedirects: 0, headers: { RSC: '1' } });
    expect(rsc.status(), `${path} (RSC)`).toBe(307);
  }
});

test('the book text files are no longer served', async ({ request }) => {
  for (const file of ['Insular-Imperium.md', 'Insular-Imperium-Book-Two.md', 'Insular-Imperium-Book-Three.md']) {
    expect((await request.get(`/stories/${file}`)).status(), file).toBe(404);
  }
});

test('a wrong password is refused and the right one opens the book it was asked for', async ({ page }) => {
  await page.goto('/media/story/book-two');
  await expect(page).toHaveURL(/\/unlock\?next=%2Fmedia%2Fstory%2Fbook-two$/);
  await expect(page.getByRole('heading', { level: 1, name: 'The Books Are Sealed' })).toBeVisible();
  expect(await page.content()).not.toContain('The Dullest Day');

  await page.getByLabel('Password').fill('not-it');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page.locator('#unlock-wrong')).toHaveText('That password is not right. Try again.');
  await expect(page).toHaveURL(/wrong=1/);

  await page.getByLabel('Password').fill('test-password');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page).toHaveURL(/\/media\/story\/book-two$/);
  await expect(page.locator('.reader-prose h1')).toHaveText('Chapter One: The Dullest Day');
  const cookie = (await page.context().cookies()).find(c => c.name === 'ii_books');
  expect(cookie?.httpOnly).toBe(true);

  // The cookie opens the other books and the audiobooks too.
  await page.goto('/media/audiobook/book-three');
  await expect(page.getByRole('heading', { level: 1, name: "Insular Imperium: The King's Table" })).toBeVisible();
});

test('the password screen only sends readers back to this site', async ({ page }) => {
  await page.goto('/unlock?next=//evil.example/');
  await page.getByLabel('Password').fill('test-password');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await expect(page).toHaveURL(/127\.0\.0\.1:3100\/media$/);
});

test('a forged or expired cookie does not open the books', async ({ page, context }) => {
  const past = Math.floor(Date.now() / 1000) - 60;
  for (const value of ['9999999999.forged', `${past}.anything`, 'nonsense']) {
    await context.addCookies([{ name: 'ii_books', value, domain: '127.0.0.1', path: '/' }]);
    await page.goto('/media/story');
    await expect(page, value).toHaveURL(/\/unlock/);
  }
});

test('podcast feeds need their own private link', async ({ request }) => {
  for (const id of ['book-one', 'book-two', 'book-three']) {
    const path = id === 'book-one' ? '/media/audiobook/feed.xml' : `/media/audiobook/${id}/feed.xml`;
    expect((await request.get(path)).status(), path).toBe(401);
    expect((await request.get(`${path}?key=wrong`)).status(), path).toBe(401);
    // Each book's key opens only that book's feed.
    const other = id === 'book-one' ? 'book-two' : 'book-one';
    expect((await request.get(`${path}?key=${feedKey(other)}`)).status(), path).toBe(401);
    const res = await request.get(`${path}?key=${feedKey(id)}`);
    expect(res.status(), path).toBe(200);
    expect(await res.text()).toContain(`<atom:link href="https://www.insularimperium.com${path}?key=${feedKey(id)}" rel="self"`);
  }
});

test('MP3 links are signed the way Bunny checks them', () => {
  // Bunny's token: base64url(sha256(key + path + expires + sorted parameters)), without padding.
  const url = 'https://audio.insularimperium.com/v/e2d4a5b3/ch01-the-drowned-lantern.mp3';
  const expected = createHash('sha256').update('k3y/v/e2d4a5b3/ch01-the-drowned-lantern.mp3' + '1800000000').digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  expect(signUrl(url, 1800000000, 'k3y')).toBe(`${url}?token=${expected}&expires=1800000000`);
  const withParam = createHash('sha256').update('k3y/v/e2d4a5b3/ch01-the-drowned-lantern.mp3' + '1800000000' + 'download=1').digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  expect(signUrl(`${url}?download=1`, 1800000000, 'k3y')).toBe(`${url}?token=${withParam}&download=1&expires=1800000000`);
  expect(signUrl(url, 1800000000, '')).toBe(url);
  // Expiries are rounded up to a whole window, then given their lifetime.
  expect(expiryFor(100, 3600, 3601 * 1000)).toBe(7200 + 100);
});
