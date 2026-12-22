import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';

export function isValidAdminSession(sessionValue?: string | null): boolean {
  return sessionValue === 'authenticated' || sessionValue === 'true';
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = cookieStore.get('admin_session')?.value;
  return isValidAdminSession(session);
}

export function isAdminRequest(request: NextRequest): boolean {
  const session = request.cookies.get('admin_session')?.value;
  return isValidAdminSession(session);
}
