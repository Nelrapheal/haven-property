import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { mutateStore } from '@/lib/server-store';
import { EnquiryStatus } from '@/lib/types';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = (await req.json()) as { status?: EnquiryStatus };
    const allowed: EnquiryStatus[] = ['new', 'contacted', 'follow-up', 'resolved'];
    if (!body.status || !allowed.includes(body.status)) {
      return NextResponse.json({ error: 'Invalid enquiry status.' }, { status: 400 });
    }

    const updated = await mutateStore((state) => {
      const idx = state.enquiries.findIndex((e) => e.id === id);
      if (idx === -1) return { state, result: null };
      const next = [...state.enquiries];
      next[idx] = { ...next[idx], status: body.status! };
      return { state: { ...state, enquiries: next }, result: next[idx] };
    });

    if (!updated) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
    }
    return NextResponse.json({ enquiry: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid update payload.' }, { status: 400 });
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
    const exists = state.enquiries.some((e) => e.id === id);
    if (!exists) return { state, result: false };
    return {
      state: { ...state, enquiries: state.enquiries.filter((e) => e.id !== id) },
      result: true,
    };
  });

  if (!removed) {
    return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
