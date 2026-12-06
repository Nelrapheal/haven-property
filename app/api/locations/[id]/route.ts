import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { isValidHttpUrl } from '@/lib/property-logic';
import { mutateStore } from '@/lib/server-store';
import { LocationArea } from '@/lib/types';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const patch = (await req.json()) as Partial<LocationArea>;
    const updated = await mutateStore((state) => {
      const idx = state.locations.findIndex((l) => l.id === id || l.slug === id);
      if (idx === -1) return { state, result: null };
      const existing = state.locations[idx];
      const nextImage =
        patch.imageUrl && (patch.imageUrl.startsWith('/') || isValidHttpUrl(patch.imageUrl))
          ? patch.imageUrl
          : existing.imageUrl;

      const nextLoc: LocationArea = {
        ...existing,
        name: patch.name?.trim() || existing.name,
        city: patch.city?.trim() || existing.city,
        state: patch.state?.trim() || existing.state,
        description: patch.description?.trim() ?? existing.description,
        imageUrl: nextImage,
        imageAlt: patch.imageAlt?.trim() || existing.imageAlt,
        featured: patch.featured ?? existing.featured,
      };

      const next = [...state.locations];
      next[idx] = nextLoc;
      return { state: { ...state, locations: next }, result: nextLoc };
    });

    if (!updated) {
      return NextResponse.json({ error: 'Location not found.' }, { status: 404 });
    }
    return NextResponse.json({ location: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid location update.' }, { status: 400 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const removed = await mutateStore((state) => {
    const exists = state.locations.some((l) => l.id === id);
    if (!exists) return { state, result: false };
    return {
      state: { ...state, locations: state.locations.filter((l) => l.id !== id) },
      result: true,
    };
  });

  if (!removed) {
    return NextResponse.json({ error: 'Location not found.' }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
