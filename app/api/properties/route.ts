import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import {
  ensureUniqueSlug,
  filterAndSortProperties,
  isValidHttpUrl,
  slugifyTitle,
} from '@/lib/property-logic';
import { mutateStore, readStore } from '@/lib/server-store';
import {
  AvailabilityStatus,
  FacilityKey,
  Property,
  PropertyCategory,
  PropertyFilters,
  TransactionType,
} from '@/lib/types';

export async function GET(req: NextRequest) {
  const store = await readStore();
  const { searchParams } = req.nextUrl;

  const minBudgetParam = searchParams.get('minBudget');
  const maxBudgetParam = searchParams.get('maxBudget');
  const facilitiesParam = searchParams.get('facilities');

  const filters: PropertyFilters = {
    query: searchParams.get('q') || undefined,
    location: searchParams.get('location') || undefined,
    transactionType: (searchParams.get('transactionType') as TransactionType | 'all') || 'all',
    category: (searchParams.get('category') as PropertyFilters['category']) || 'all',
    minBudget: minBudgetParam ? Number(minBudgetParam) : null,
    maxBudget: maxBudgetParam ? Number(maxBudgetParam) : null,
    facilities: facilitiesParam
      ? (facilitiesParam.split(',').filter(Boolean) as FacilityKey[])
      : undefined,
    availability:
      (searchParams.get('availability') as PropertyFilters['availability']) || 'available-only',
    sort: (searchParams.get('sort') as PropertyFilters['sort']) || 'recent',
  };

  const results = filterAndSortProperties(store.properties, filters);
  return NextResponse.json({ properties: results });
}

export async function POST(req: NextRequest) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<Property>;
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const price = Number(body.price);

    if (title.length < 3) {
      return NextResponse.json({ error: 'Property title must be at least 3 characters.' }, { status: 400 });
    }
    if (description.length < 10) {
      return NextResponse.json({ error: 'Property description must be at least 10 characters.' }, { status: 400 });
    }
    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json({ error: 'Please provide a valid positive price.' }, { status: 400 });
    }

    const transactionType: TransactionType = body.transactionType === 'sale' ? 'sale' : 'rent';
    const category: PropertyCategory = body.category || 'self-contained';
    const availability: AvailabilityStatus = body.availability || 'available';

    const now = new Date().toISOString();
    const created = await mutateStore((state) => {
      const existingSlugs = state.properties.map((p) => p.slug);
      const baseSlug = slugifyTitle(body.slug || title);
      const uniqueSlug = ensureUniqueSlug(baseSlug, existingSlugs);

      const safeImages = Array.isArray(body.images)
        ? body.images
            .filter(
              (img) =>
                img &&
                typeof img.url === 'string' &&
                (img.url.startsWith('/') || isValidHttpUrl(img.url))
            )
            .map((img, idx) => ({
              id: img.id || crypto.randomUUID(),
              url: img.url,
              alt: (img.alt || title).slice(0, 160),
              caption: img.caption ? String(img.caption).slice(0, 180) : undefined,
              isCover: Boolean(img.isCover) || idx === 0,
            }))
        : [];

      const areaName = (body.area || body.neighbourhood || 'Lagos').trim();
      const locationSlug =
        body.locationSlug?.trim() || slugifyTitle(areaName) || 'lagos';

      const newProperty: Property = {
        id: `prop-${crypto.randomUUID().slice(0, 8)}`,
        slug: uniqueSlug,
        title,
        description,
        transactionType,
        category,
        locationSlug,
        area: areaName,
        neighbourhood: (body.neighbourhood || areaName).trim(),
        city: (body.city || 'Lagos').trim(),
        state: (body.state || 'Lagos').trim(),
        nearbyLandmarks: body.nearbyLandmarks?.trim() || undefined,
        locationDescription: body.locationDescription?.trim() || undefined,
        mapEmbedUrl: isValidHttpUrl(body.mapEmbedUrl) ? body.mapEmbedUrl : undefined,
        price,
        paymentPeriod:
          transactionType === 'sale' ? 'total' : body.paymentPeriod || 'year',
        fees: body.fees || {},
        availability,
        showUnavailablePublicly: body.showUnavailablePublicly ?? true,
        published: Boolean(body.published),
        featured: Boolean(body.featured),
        bedrooms:
          body.bedrooms !== undefined && body.bedrooms !== null && body.bedrooms !== ('' as unknown)
            ? Number(body.bedrooms)
            : null,
        bathrooms:
          body.bathrooms !== undefined && body.bathrooms !== null && body.bathrooms !== ('' as unknown)
            ? Number(body.bathrooms)
            : null,
        toilets:
          body.toilets !== undefined && body.toilets !== null && body.toilets !== ('' as unknown)
            ? Number(body.toilets)
            : null,
        parkingSpaces:
          body.parkingSpaces !== undefined &&
          body.parkingSpaces !== null &&
          body.parkingSpaces !== ('' as unknown)
            ? Number(body.parkingSpaces)
            : null,
        furnishing: body.furnishing || 'unfurnished',
        sizeSqm:
          body.sizeSqm !== undefined && body.sizeSqm !== null && body.sizeSqm !== ('' as unknown)
            ? Number(body.sizeSqm)
            : null,
        facilities: Array.isArray(body.facilities) ? body.facilities : [],
        otherFacilities: Array.isArray(body.otherFacilities) ? body.otherFacilities : undefined,
        images: safeImages,
        videoUrl: isValidHttpUrl(body.videoUrl) ? body.videoUrl : undefined,
        isDemoSample: false,
        createdAt: now,
        updatedAt: now,
      };

      return {
        state: {
          ...state,
          properties: [newProperty, ...state.properties],
        },
        result: newProperty,
      };
    });

    return NextResponse.json({ property: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid property data.' }, { status: 400 });
  }
}
