import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { validateInspectionInput } from '@/lib/property-logic';
import { mutateStore, readStore } from '@/lib/server-store';
import { InspectionRequest } from '@/lib/types';

export async function GET(req: NextRequest) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const store = await readStore();
  return NextResponse.json({ inspections: store.inspections });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      propertyId?: string;
      customerName?: string;
      phoneNumber?: string;
      email?: string;
      preferredDate?: string;
      preferredTime?: string;
      message?: string;
    };

    const validation = validateInspectionInput(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Please complete all required inspection fields.', errors: validation.errors },
        { status: 400 }
      );
    }

    const result = await mutateStore((state) => {
      const property = state.properties.find(
        (p) => p.id === body.propertyId || p.slug === body.propertyId
      );
      if (!property || !property.published) {
        return { state, result: null };
      }

      const inspection: InspectionRequest = {
        id: `insp-${crypto.randomUUID().slice(0, 8)}`,
        propertyId: property.id,
        propertyTitle: property.title,
        propertySlug: property.slug,
        propertyLocation: `${property.neighbourhood}, ${property.city}`,
        customerName: body.customerName!.trim().slice(0, 120),
        phoneNumber: body.phoneNumber!.trim().slice(0, 32),
        email: body.email?.trim() ? body.email.trim().slice(0, 160) : undefined,
        preferredDate: body.preferredDate!,
        preferredTime: body.preferredTime!.trim().slice(0, 40),
        message: body.message?.trim() ? body.message.trim().slice(0, 1000) : undefined,
        // Always pending — never auto-confirmed without agent approval
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      return {
        state: {
          ...state,
          inspections: [inspection, ...state.inspections],
        },
        result: inspection,
      };
    });

    if (!result) {
      return NextResponse.json({ error: 'Property listing not found.' }, { status: 404 });
    }

    return NextResponse.json({ inspection: result }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to submit inspection request.' }, { status: 400 });
  }
}
