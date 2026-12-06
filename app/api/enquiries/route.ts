import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { validateEnquiryInput } from '@/lib/property-logic';
import { mutateStore, readStore } from '@/lib/server-store';
import { Enquiry, EnquiryCategory } from '@/lib/types';

export async function GET(req: NextRequest) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const store = await readStore();
  return NextResponse.json({ enquiries: store.enquiries });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      customerName?: string;
      phoneNumber?: string;
      email?: string;
      category?: EnquiryCategory;
      propertyId?: string;
      propertyTitle?: string;
      propertySlug?: string;
      message?: string;
    };

    const validation = validateEnquiryInput(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Please review the highlighted fields.', errors: validation.errors },
        { status: 400 }
      );
    }

    const allowedCategories: EnquiryCategory[] = [
      'property-enquiry',
      'inspection-request',
      'property-availability',
      'general-question',
      'list-property',
    ];
    const category = allowedCategories.includes(body.category as EnquiryCategory)
      ? (body.category as EnquiryCategory)
      : 'general-question';

    const created = await mutateStore((state) => {
      const enquiry: Enquiry = {
        id: `enq-${crypto.randomUUID().slice(0, 8)}`,
        customerName: body.customerName!.trim().slice(0, 120),
        phoneNumber: body.phoneNumber!.trim().slice(0, 32),
        email: body.email?.trim() ? body.email.trim().slice(0, 160) : undefined,
        category,
        propertyId: body.propertyId?.trim() || undefined,
        propertyTitle: body.propertyTitle?.trim() || undefined,
        propertySlug: body.propertySlug?.trim() || undefined,
        message: body.message!.trim().slice(0, 2000),
        status: 'new',
        createdAt: new Date().toISOString(),
      };

      return {
        state: {
          ...state,
          enquiries: [enquiry, ...state.enquiries],
        },
        result: enquiry,
      };
    });

    return NextResponse.json({ enquiry: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to submit enquiry.' }, { status: 400 });
  }
}
