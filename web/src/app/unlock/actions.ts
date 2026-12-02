'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ACCESS_COOKIE, ACCESS_DAYS, accessToken, checkPassword, safeNext } from '@/lib/access';

export async function unlock(formData: FormData) {
  const next = safeNext(formData.get('next'));
  if (!checkPassword(String(formData.get('password') || ''))) {
    // A short wait on every wrong guess makes guessing the password slow.
    await new Promise(resolve => setTimeout(resolve, 800));
    redirect(`/unlock?wrong=1&next=${encodeURIComponent(next)}`);
  }
  (await cookies()).set(ACCESS_COOKIE, accessToken(), {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: ACCESS_DAYS * 86400,
  });
  redirect(next);
}
