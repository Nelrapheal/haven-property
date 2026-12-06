import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { computeDashboardMetrics } from '@/lib/property-logic';
import { readStore } from '@/lib/server-store';

export async function GET(req: NextRequest) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const store = await readStore();
  const metrics = computeDashboardMetrics(
    store.properties,
    store.enquiries,
    store.inspections
  );

  return NextResponse.json({
    metrics,
    properties: store.properties,
    enquiries: store.enquiries,
    inspections: store.inspections,
    locations: store.locations,
    agentProfile: store.agentProfile,
  });
}
