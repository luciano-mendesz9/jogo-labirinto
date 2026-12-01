import { cookies } from 'next/headers';
import { adminCookieName, isAdminCookieValue } from '@/src/lib/competition/admin-auth';
import AdminClient from './AdminClient';

export default async function AdminPage() {
  const cookieStore = await cookies();
  const authenticated = isAdminCookieValue(cookieStore.get(adminCookieName)?.value);
  return <AdminClient initialAuth={authenticated} />;
}
