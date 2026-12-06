import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { ensureUniqueSlug, isValidHttpUrl, slugifyTitle } from '@/lib/property-logic';
import { mutateStore, readStore } from '@/lib/server-store';
import { Property } from '@/lib/types';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const store = await readStore();
  const isAdmin = requireAdmin(req);
  const found = store.properties.find((p) => p.id === id || p.slug === id);

  if (!found || (!found.published && !isAdmin)) {
    return NextResponse.json({ error: 'Property not found.' }, { status: 404 });
  }

  return NextResponse.json({ property: found });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const patch = (await req.json()) as Partial<Property>;
    const updated = await mutateStore((state) => {
      const idx = state.properties.findIndex((p) => p.id === id || p.slug === id);
      if (idx === -1) {
        return { state, result: null };
      }

      const existing = state.properties[idx];
      let nextSlug = existing.slug;
      if (patch.slug && patch.slug !== existing.slug) {
        const otherSlugs = state.properties
          .filter((p) => p.id !== existing.id)
          .map((p) => p.slug);
        nextSlug = ensureUniqueSlug(slugifyTitle(patch.slug), otherSlugs);
      }

      const safeImages = Array.isArray(patch.images)
        ? patch.images.filter(
            (img) =>
              img &&
              typeof img.url === 'string' &&
              (img.url.startsWith('/') || isValidHttpUrl(img.url))
          )
        : existing.images;

      const nextItem: Property = {
        ...existing,
        ...patch,
        id: existing.id,
        slug: nextSlug,
        images: safeImages,
        mapEmbedUrl:
          patch.mapEmbedUrl !== undefined
            ? isValidHttpUrl(patch.mapEmbedUrl)
              ? patch.mapEmbedUrl
              : undefined
            : existing.mapEmbedUrl,
        videoUrl:
          patch.videoUrl !== undefined
            ? isValidHttpUrl(patch.videoUrl)
              ? patch.videoUrl
              : undefined
            : existing.videoUrl,
        updatedAt: new Date().toISOString(),
      };

      const nextProperties = [...state.properties];
      nextProperties[idx] = nextItem;
      return {
        state: { ...state, properties: nextProperties },
        result: nextItem,
      };
    });

    if (!updated) {
      return NextResponse.json({ error: 'Property not found.' }, { status: 404 });
    }

    return NextResponse.json({ property: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid property update payload.' }, { status: 400 });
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
  const deleted = await mutateStore((state) => {
    const exists = state.properties.some((p) => p.id === id);
    if (!exists) return { state, result: false };
    return {
      state: {
        ...state,
        properties: state.properties.filter((p) => p.id !== id),
      },
      result: true,
    };
  });

  if (!deleted) {
    return NextResponse.json({ error: 'Property not found.' }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
