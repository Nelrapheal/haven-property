import type { Metadata } from 'next';
import { PropertyCatalogueClient } from '@/components/PropertyCatalogueClient';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { readStore } from '@/lib/server-store';
import { FacilityKey, PropertyFilters, TransactionType } from '@/lib/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Properties for Rent & Sale',
  description:
    'Search and filter available rooms, self-contained apartments, mini flats, multi-bedroom flats, houses, and commercial spaces across Lagos.',
};

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const store = await readStore();
  const publishedProperties = store.properties.filter((p) => p.published);

  const str = (key: string) => {
    const val = sp[key];
    return Array.isArray(val) ? val[0] : val;
  };

  const minRaw = str('minBudget');
  const maxRaw = str('maxBudget');
  const facRaw = str('facilities');

  const initialFilters: PropertyFilters = {
    query: str('q') || '',
    location: str('location') || 'all',
    transactionType: (str('transactionType') as TransactionType | 'all') || 'all',
    category: (str('category') as PropertyFilters['category']) || 'all',
    minBudget: minRaw ? Number(minRaw) : null,
    maxBudget: maxRaw ? Number(maxRaw) : null,
    facilities: facRaw ? (facRaw.split(',').filter(Boolean) as FacilityKey[]) : [],
    availability:
      (str('availability') as PropertyFilters['availability']) || 'available-only',
    sort: (str('sort') as PropertyFilters['sort']) || 'recent',
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F1] text-[#252925]">
      <SiteHeader agentProfile={store.agentProfile} />
      <main className="flex-1">
        <PropertyCatalogueClient
          initialProperties={publishedProperties}
          locations={store.locations}
          whatsappNumber={store.agentProfile.whatsappNumber}
          initialFilters={initialFilters}
        />
      </main>
      <SiteFooter
        agentProfile={store.agentProfile}
        locations={store.locations}
      />
    </div>
  );
}
