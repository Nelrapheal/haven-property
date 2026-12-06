import type { Metadata } from 'next';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { readStore } from '@/lib/server-store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms governing property listings, inspections, and enquiries on Haven Property.',
};

export default async function TermsPage() {
  const store = await readStore();
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F1] text-[#252925]">
      <SiteHeader agentProfile={store.agentProfile} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-semibold text-[#252925]">Terms of Service</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#68716D]">
          All property availability statuses, pricing figures, and move-in cost estimates are
          published for informational convenience. Physical inspection times submitted online
          are provisional requests and require direct confirmation from the agent.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-[#68716D]">
          Demonstration sample listings marked on the platform exist to preview listing
          formats and financial breakdowns.
        </p>
      </main>
      <SiteFooter agentProfile={store.agentProfile} locations={store.locations} />
    </div>
  );
}
