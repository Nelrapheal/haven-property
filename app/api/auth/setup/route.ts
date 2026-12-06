import { NextRequest, NextResponse } from 'next/server';
import { hashPassword, signAdminToken } from '@/lib/auth';
import { mutateStore } from '@/lib/server-store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { password?: string };
    const password = typeof body.password === 'string' ? body.password.trim() : '';

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Please choose an admin password of at least 8 characters.' },
        { status: 400 }
      );
    }

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode) {
      return NextResponse.json(
        { error: 'An admin passcode is already configured in environment settings.' },
        { status: 409 }
      );
    }

    const result = await mutateStore<{ alreadyClaimed: boolean }>((state) => {
      if (state.adminPasswordHash) {
        return { state, result: { alreadyClaimed: true } };
      }
      const nextHash = hashPassword(password);
      return {
        state: {
          ...state,
          adminPasswordHash: nextHash,
        },
        result: { alreadyClaimed: false },
      };
    });

    if (result.alreadyClaimed) {
      return NextResponse.json(
        { error: 'Admin access has already been claimed. Please sign in.' },
        { status: 409 }
      );
    }

    const token = signAdminToken();
    return NextResponse.json({ token, mode: 'claimed' }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
