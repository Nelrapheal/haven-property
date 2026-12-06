import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { ensureUniqueSlug, isValidHttpUrl, slugifyTitle } from '@/lib/property-logic';
import { mutateStore, readStore } from '@/lib/server-store';
import { LocationArea } from '@/lib/types';

export async function GET() {
  const store = await readStore();
  return NextResponse.json({ locations: store.locations });
}

export async function POST(req: NextRequest) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<LocationArea>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim() : 'Lagos';
    const stateName = typeof body.state === 'string' ? body.state.trim() : 'Lagos';
    const description = typeof body.description === 'string' ? body.description.trim() : '';

    if (name.length < 2) {
      return NextResponse.json({ error: 'Location name is required.' }, { status: 400 });
    }

    const imageUrl =
      body.imageUrl && (body.imageUrl.startsWith('/') || isValidHttpUrl(body.imageUrl))
        ? body.imageUrl
        : '/images/haven/hero-residence.jpg';

    const created = await mutateStore((state) => {
      const slugs = state.locations.map((l) => l.slug);
      const slug = ensureUniqueSlug(slugifyTitle(body.slug || name), slugs);
      const loc: LocationArea = {
        id: `loc-${crypto.randomUUID().slice(0, 8)}`,
        slug,
        name,
        city,
        state: stateName,
        description:
          description ||
          `Available residential and commercial properties curated by Haven Property in ${name}.`,
        imageUrl,
        imageAlt: body.imageAlt?.trim() || `${name} architectural view`,
        featured: body.featured ?? true,
      };
      return {
        state: { ...state, locations: [...state.locations, loc] },
        result: loc,
      };
    });

    return NextResponse.json({ location: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid location payload.' }, { status: 400 });
  }
}
