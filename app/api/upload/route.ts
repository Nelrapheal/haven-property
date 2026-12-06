import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { UPLOADS_DIR } from '@/lib/server-store';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: 'Unsupported image format. Upload JPEG, PNG, or WebP files only.' },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'Image file must be under 5 MB.' },
        { status: 400 }
      );
    }

    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    const filename = `${crypto.randomUUID()}.${ext}`;
    const resolved = path.resolve(UPLOADS_DIR, filename);

    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      return NextResponse.json({ error: 'Invalid upload destination.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(resolved, buffer);

    return NextResponse.json({
      url: `/api/media/${filename}`,
      filename,
    });
  } catch {
    return NextResponse.json({ error: 'Image upload failed.' }, { status: 500 });
  }
}
