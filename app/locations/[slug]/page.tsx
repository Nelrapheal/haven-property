import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PropertyCard } from '@/components/PropertyCard';
import { SafeImage } from '@/components/SafeImage';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { formatNaira, getLocationStats } from '@/lib/property-logic';
import { readStore } from '@/lib/server-store';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const store = await readStore();
  const location = store.locations.find((l) => l.slug === slug);
  if (!location) return { title: 'Location Not Found' };

  return {
    title: `Properties in ${location.name}`,
    description: location.description,
    openGraph: {
      title: `Properties in ${location.name} — Haven Property`,
      description: location.description,
      images: [{ url: location.imageUrl, alt: location.imageAlt }],
    },
  };
}

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await readStore();
  const location = store.locations.find((l) => l.slug === slug);

  if (!location) {
    notFound();
  }

  const locationProperties = store.properties.filter(
    (p) => p.published && p.locationSlug === location.slug
  );
  const stats = getLocationStats(store.properties, location.slug);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F1] text-[#252925]">
      <SiteHeader agentProfile={store.agentProfile} />

      <main className="flex-1">
        <section className="border-b border-[#E6E6DF] bg-white py-10 lg:py-14">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
            <Link
              href="/locations"
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase hover:text-[#252925]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All locations
            </Link>

            <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-stretch">
              <div className="flex flex-col justify-between lg:col-span-6">
                <div>
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
                    {location.city}, {location.state}
                  </p>
                  <h1 className="text-balance mt-2 text-3xl font-semibold tracking-[-0.02em] text-[#252925] sm:text-4xl">
                    Properties in {location.name}
                  </h1>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-[#68716D]">
                    {location.description}
                  </p>
                </div>

                <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-[#E6E6DF] pt-6 sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-[#68716D]">Active listings</dt>
                    <dd className="tabular-nums mt-1 text-lg font-semibold text-[#252925]">
                      {stats.activeCount}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#68716D]">Price range</dt>
                    <dd className="tabular-nums mt-1 text-sm font-semibold text-[#252925]">
                      {stats.minPrice !== null && stats.maxPrice !== null
                        ? stats.minPrice === stats.maxPrice
                          ? formatNaira(stats.minPrice)
                          : `${formatNaira(stats.minPrice)} – ${formatNaira(stats.maxPrice)}`
                        : '—'}
                    </dd>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="text-xs text-[#68716D]">Property types</dt>
                    <dd className="mt-1 text-xs font-medium text-[#252925]">
                      {stats.categories.length > 0
                        ? stats.categories.join(', ')
                        : 'None currently active'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-6">
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#E6E6DF] bg-[#E6E6DF] lg:h-full">
                  <SafeImage
                    src={location.imageUrl}
                    alt={location.imageAlt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 lg:py-16">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-2xl font-semibold text-[#252925]">
                Listings in {location.name}
              </h2>
              <Link
                href={`/properties?location=${location.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-[#252925] uppercase underline decoration-[#78816D] underline-offset-4"
              >
                Open with full filters
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {locationProperties.length === 0 ? (
              <div className="border border-[#E6E6DF] bg-white px-6 py-14 text-center">
                <p className="text-base font-medium text-[#252925]">
                  No published listings in {location.name} right now.
                </p>
                <p className="mt-2 text-sm text-[#68716D]">
                  Speak directly with Haven Property about upcoming availability in this area.
                </p>
                <Link
                  href="/contact"
                  className="mt-5 inline-flex h-11 items-center justify-center bg-[#252925] px-5 text-xs font-semibold tracking-[0.08em] text-white uppercase"
                >
                  Contact the agent
                </Link>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {locationProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    whatsappNumber={store.agentProfile.whatsappNumber}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter
        agentProfile={store.agentProfile}
        locations={store.locations}
      />
    </div>
  );
}
