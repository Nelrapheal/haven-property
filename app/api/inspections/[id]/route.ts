import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { mutateStore } from '@/lib/server-store';
import { InspectionStatus } from '@/lib/types';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = (await req.json()) as {
      status?: InspectionStatus;
      preferredDate?: string;
      preferredTime?: string;
      agentNote?: string;
    };

    const allowed: InspectionStatus[] = [
      'pending',
      'approved',
      'rescheduled',
      'completed',
      'cancelled',
    ];
    if (body.status && !allowed.includes(body.status)) {
      return NextResponse.json({ error: 'Invalid inspection status.' }, { status: 400 });
    }

    const updated = await mutateStore((state) => {
      const idx = state.inspections.findIndex((i) => i.id === id);
      if (idx === -1) return { state, result: null };
      const existing = state.inspections[idx];
      const next = [...state.inspections];
      next[idx] = {
        ...existing,
        status: body.status ?? existing.status,
        preferredDate: body.preferredDate || existing.preferredDate,
        preferredTime: body.preferredTime || existing.preferredTime,
        agentNote:
          body.agentNote !== undefined
            ? body.agentNote.trim().slice(0, 500)
            : existing.agentNote,
      };
      return { state: { ...state, inspections: next }, result: next[idx] };
    });

    if (!updated) {
      return NextResponse.json({ error: 'Inspection request not found.' }, { status: 404 });
    }
    return NextResponse.json({ inspection: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid inspection update.' }, { status: 400 });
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
    const exists = state.inspections.some((i) => i.id === id);
    if (!exists) return { state, result: false };
    return {
      state: { ...state, inspections: state.inspections.filter((i) => i.id !== id) },
      result: true,
    };
  });

  if (!removed) {
    return NextResponse.json({ error: 'Inspection request not found.' }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
