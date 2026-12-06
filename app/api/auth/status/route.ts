import { NextRequest, NextResponse } from 'next/server';
import { extractBearerToken, verifyAdminToken } from '@/lib/auth';
import { readStore } from '@/lib/server-store';

export async function GET(req: NextRequest) {
  const token = extractBearerToken(req);
  const authenticated = verifyAdminToken(token) !== null;
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  const store = await readStore();

  const mode = envPasscode
    ? 'env'
    : store.adminPasswordHash
      ? 'claimed'
      : 'unclaimed';

  return NextResponse.json({
    authenticated,
    mode,
    needsClaim: mode === 'unclaimed',
  });
}
