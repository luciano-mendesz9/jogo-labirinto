import { createHash, timingSafeEqual } from 'node:crypto';

const adminPassword = process.env.LABIRINTO_ADMIN_PASSWORD;
export const adminCookieName = 'maker_admin';
const cookieValue = adminPassword
  ? createHash('sha256').update(`labirinto-maker:${adminPassword}`).digest('hex')
  : null;

export function isAdminCookieValue(value: string | undefined) {
  if (!cookieValue) return false;
  const received = Buffer.from(value ?? '');
  const expected = Buffer.from(cookieValue);
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export function isAdmin(request: Request) {
  const value = request.headers.get('cookie')?.match(/(?:^|;\s*)maker_admin=([^;]+)/)?.[1];
  return isAdminCookieValue(value);
}

export function adminCookie(password: string) {
  if (!adminPassword || password !== adminPassword || !cookieValue) return null;
  return `${adminCookieName}=${cookieValue}; Path=/; HttpOnly; SameSite=Lax; Max-Age=43200`;
}

export function clearAdminCookie() {
  return `${adminCookieName}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}
