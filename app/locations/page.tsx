import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SafeImage } from '@/components/SafeImage';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { formatNaira, getLocationStats } from '@/lib/property-logic';
import { readStore } from '@/lib/server-store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Locations Covered',
  description:
    'Browse Lagos neighbourhoods where Haven Property advertises rooms, apartments, flats, houses, and commercial spaces.',
};

export default async function LocationsPage() {
  const store = await readStore();
  const { locations, properties, agentProfile } = store;

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F1] text-[#252925]">
      <SiteHeader agentProfile={agentProfile} />

      <main className="flex-1">
        <section className="border-b border-[#E6E6DF] bg-white py-12 lg:py-16">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
              Location discovery
            </p>
            <h1 className="text-balance mt-2 text-3xl font-semibold tracking-[-0.02em] text-[#252925] sm:text-4xl">
              Explore neighbourhoods we serve.
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#68716D]">
              Browse active listings grouped by area, with current price ranges and property
              types calculated directly from available inventory.
            </p>
          </div>
        </section>

        <section className="py-12 lg:py-16">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
            <div className="grid gap-8 md:grid-cols-2">
              {locations.map((loc) => {
                const stats = getLocationStats(properties, loc.slug);
                return (
                  <article
                    key={loc.id}
                    className="group flex flex-col border border-[#E6E6DF] bg-white transition-colors hover:border-[#78816D]"
                  >
                    <Link
                      href={`/locations/${loc.slug}`}
                      className="relative aspect-[16/9] w-full overflow-hidden bg-[#E6E6DF]"
                    >
                      <SafeImage
                        src={loc.imageUrl}
                        alt={loc.imageAlt}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                      <div>
                        <div className="flex items-center justify-between gap-3 text-xs text-[#68716D]">
                          <span>
                            {loc.city}, {loc.state}
                          </span>
                          <span className="tabular-nums font-semibold text-[#252925]">
                            {stats.activeCount}{' '}
                            {stats.activeCount === 1 ? 'available property' : 'available properties'}
                          </span>
                        </div>

                        <h2 className="mt-2 text-2xl font-semibold text-[#252925]">
                          <Link href={`/locations/${loc.slug}`}>{loc.name}</Link>
                        </h2>

                        <p className="mt-2.5 text-sm leading-relaxed text-[#68716D]">
                          {loc.description}
                        </p>

                        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#E6E6DF] pt-4 text-xs">
                          <div>
                            <dt className="text-[#68716D]">Price range</dt>
                            <dd className="tabular-nums mt-1 font-semibold text-[#252925]">
                              {stats.minPrice !== null && stats.maxPrice !== null
                                ? stats.minPrice === stats.maxPrice
                                  ? formatNaira(stats.minPrice)
                                  : `${formatNaira(stats.minPrice)} – ${formatNaira(stats.maxPrice)}`
                                : 'No active listings'}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#68716D]">Categories available</dt>
                            <dd className="mt-1 font-medium text-[#252925]">
                              {stats.categories.length > 0
                                ? stats.categories.join(' · ')
                                : 'Check back soon'}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-[#E6E6DF] pt-4">
                        <Link
                          href={`/locations/${loc.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-[#252925] uppercase underline decoration-[#78816D] underline-offset-4 hover:text-[#78816D]"
                        >
                          View {loc.name} listings
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          href={`/properties?location=${loc.slug}`}
                          className="text-xs font-medium text-[#68716D] hover:text-[#252925]"
                        >
                          Filter in catalogue
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter agentProfile={agentProfile} locations={locations} />
    </div>
  );
}
