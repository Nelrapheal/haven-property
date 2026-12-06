import type { Metadata } from 'next';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { readStore } from '@/lib/server-store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Haven Property handles customer enquiries and inspection requests.',
};

export default async function PrivacyPage() {
  const store = await readStore();
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F1] text-[#252925]">
      <SiteHeader agentProfile={store.agentProfile} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-semibold text-[#252925]">Privacy Policy</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#68716D]">
          {store.agentProfile.businessName} collects contact details (name, phone number,
          optional email address, and preferred inspection schedule) solely to respond to
          property enquiries and coordinate requested viewings.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-[#68716D]">
          Submitted details are accessible only to the agency administrator and are not sold
          or shared with unrelated third-party marketplaces.
        </p>
      </main>
      <SiteFooter agentProfile={store.agentProfile} locations={store.locations} />
    </div>
  );
}
