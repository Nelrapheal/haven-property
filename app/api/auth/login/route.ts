import { NextRequest, NextResponse } from 'next/server';
import { signAdminToken, verifyPassword, verifyPlainPasscode } from '@/lib/auth';
import { readStore } from '@/lib/server-store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { password?: string };
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password) {
      return NextResponse.json({ error: 'Password is required.' }, { status: 400 });
    }

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      if (!verifyPlainPasscode(password, envPasscode)) {
        return NextResponse.json({ error: 'Incorrect admin passcode.' }, { status: 401 });
      }
      return NextResponse.json({ token: signAdminToken() });
    }

    const store = await readStore();
    if (!store.adminPasswordHash) {
      return NextResponse.json(
        { error: 'Admin password has not been claimed yet. Complete first-run setup.' },
        { status: 400 }
      );
    }

    if (!verifyPassword(password, store.adminPasswordHash)) {
      return NextResponse.json({ error: 'Incorrect admin password.' }, { status: 401 });
    }

    return NextResponse.json({ token: signAdminToken() });
  } catch {
    return NextResponse.json({ error: 'Unable to sign in.' }, { status: 400 });
  }
}
