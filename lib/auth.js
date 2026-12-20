import 'server-only';
import { createNeonAuth } from '@neon/auth/next/server';
import { redirect } from 'next/navigation';
import { isAdmin } from './rules.mjs';

export function getAuth() {
  return createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL,
    cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET, sessionDataTtl: 5 },
  });
}
export async function signedInUser() {
  const { data } = await getAuth().getSession();
  return data?.user ?? null;
}
export async function requireUser() {
  const user = await signedInUser();
  if (!user) redirect('/sign-in');
  return user;
}
export function admin(user) {
  return isAdmin(user, process.env.ADMIN_EMAIL);
}
