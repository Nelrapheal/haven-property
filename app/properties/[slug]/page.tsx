import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Car,
  CheckCircle2,
  MapPin,
  Maximize2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PropertyCard } from '@/components/PropertyCard';
import { PropertyDetailActions } from '@/components/PropertyDetailActions';
import { PropertyGallery } from '@/components/PropertyGallery';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import {
  calculateMoveInBreakdown,
  formatNaira,
  formatPriceLabel,
  getCoverImage,
  isValidHttpUrl,
} from '@/lib/property-logic';
import { readStore } from '@/lib/server-store';
import { getSiteBaseUrl } from '@/lib/site-url';
import {
  AVAILABILITY_LABELS,
  FACILITY_LABELS,
  PROPERTY_CATEGORY_LABELS,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const store = await readStore();
  const property = store.properties.find((p) => p.slug === slug && p.published);

  if (!property) {
    return {
      title: 'Property Not Found',
      description: 'This property listing is no longer available on Haven Property.',
    };
  }

  const cover = getCoverImage(property);
  const priceLabel = formatPriceLabel(property);
  const title = `${property.title} — ${property.neighbourhood}, ${property.city}`;
  const description = `${PROPERTY_CATEGORY_LABELS[property.category]} (${priceLabel}) in ${property.neighbourhood}, ${property.city}. ${property.description.slice(0, 120)}`;

  return {
    title,
    description,
    alternates: {
      canonical: `/properties/${property.slug}`,
    },
    openGraph: {
      title,
      description,
      type: 'website',
      images: [
        {
          url: cover.url,
          width: 1200,
          height: 900,
          alt: cover.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [cover.url],
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await readStore();
  const property = store.properties.find((p) => p.slug === slug && p.published);

  if (!property) {
    notFound();
  }

  const breakdown = calculateMoveInBreakdown(property);
  const categoryLabel = PROPERTY_CATEGORY_LABELS[property.category];
  const availabilityLabel = AVAILABILITY_LABELS[property.availability];
  const isAvailable =
    property.availability === 'available' || property.availability === 'limited';

  const relatedProperties = store.properties
    .filter(
      (p) =>
        p.published &&
        p.id !== property.id &&
        (p.availability === 'available' || p.availability === 'limited') &&
        (p.locationSlug === property.locationSlug || p.category === property.category)
    )
    .slice(0, 3);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: property.title,
    description: property.description,
    url: `${getSiteBaseUrl()}/properties/${property.slug}`,
    offers: {
      '@type': 'Offer',
      price: property.price,
      priceCurrency: 'NGN',
      availability: isAvailable
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: property.city,
      addressRegion: property.state,
      streetAddress: `${property.neighbourhood}, ${property.area}`,
      addressCountry: 'NG',
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F1] text-[#252925]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />
      <SiteHeader agentProfile={store.agentProfile} />

      <main className="flex-1 pb-20 lg:pb-16">
        <div className="mx-auto max-w-[1320px] px-4 pt-8 sm:px-6 lg:px-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/properties"
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase transition-colors hover:text-[#252925]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to properties
            </Link>

            {property.isDemoSample && (
              <span className="text-xs text-[#68716D]">
                Demonstration sample listing
              </span>
            )}
          </div>

          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            {/* Left main column */}
            <div className="space-y-8 lg:col-span-8">
              <PropertyGallery
                images={property.images}
                propertyTitle={property.title}
              />

              {/* Header details */}
              <section className="border border-[#E6E6DF] bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#68716D]">
                  <span className="font-semibold text-[#252925]">{categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{property.transactionType === 'sale' ? 'For Sale' : 'For Rent'}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      isAvailable
                        ? 'font-semibold text-[#4A5842]'
                        : 'font-semibold text-[#8C6239]'
                    }
                  >
                    {availabilityLabel}
                  </span>
                </div>

                <h1 className="text-balance mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#252925] sm:text-3xl lg:text-4xl">
                  {property.title}
                </h1>

                <p className="mt-2.5 flex items-center gap-1.5 text-sm text-[#68716D]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#A58B69]" />
                  <span>
                    {property.neighbourhood}, {property.area}, {property.city}, {property.state}
                  </span>
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#E6E6DF] pt-6 sm:grid-cols-4">
                  {typeof property.bedrooms === 'number' && property.bedrooms > 0 && (
                    <div>
                      <span className="text-xs text-[#68716D]">Bedrooms</span>
                      <p className="tabular-nums mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#252925]">
                        <BedDouble className="h-4 w-4 text-[#78816D]" />
                        {property.bedrooms}
                      </p>
                    </div>
                  )}
                  {typeof property.bathrooms === 'number' && property.bathrooms > 0 && (
                    <div>
                      <span className="text-xs text-[#68716D]">Bathrooms</span>
                      <p className="tabular-nums mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#252925]">
                        <Bath className="h-4 w-4 text-[#78816D]" />
                        {property.bathrooms}
                      </p>
                    </div>
                  )}
                  {typeof property.toilets === 'number' && property.toilets > 0 && (
                    <div>
                      <span className="text-xs text-[#68716D]">Toilets</span>
                      <p className="tabular-nums mt-1 text-sm font-semibold text-[#252925]">
                        {property.toilets}
                      </p>
                    </div>
                  )}
                  {typeof property.parkingSpaces === 'number' && property.parkingSpaces > 0 && (
                    <div>
                      <span className="text-xs text-[#68716D]">Parking</span>
                      <p className="tabular-nums mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#252925]">
                        <Car className="h-4 w-4 text-[#78816D]" />
                        {property.parkingSpaces}{' '}
                        {property.parkingSpaces === 1 ? 'space' : 'spaces'}
                      </p>
                    </div>
                  )}
                  {property.furnishing && (
                    <div>
                      <span className="text-xs text-[#68716D]">Furnishing</span>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold capitalize text-[#252925]">
                        <Sparkles className="h-4 w-4 text-[#78816D]" />
                        {property.furnishing.replace('-', ' ')}
                      </p>
                    </div>
                  )}
                  {typeof property.sizeSqm === 'number' && property.sizeSqm > 0 && (
                    <div>
                      <span className="text-xs text-[#68716D]">Floor area</span>
                      <p className="tabular-nums mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#252925]">
                        <Maximize2 className="h-4 w-4 text-[#78816D]" />
                        {property.sizeSqm} sqm
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-6 border-t border-[#E6E6DF] pt-6">
                  <h2 className="text-sm font-semibold tracking-[0.08em] text-[#252925] uppercase">
                    Property overview
                  </h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#252925]/90 sm:text-base">
                    {property.description}
                  </p>
                </div>
              </section>

              {/* Financial Breakdown */}
              <section className="border border-[#E6E6DF] bg-white p-6 sm:p-8">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
                  Transparent pricing
                </p>
                <h2 className="mt-1.5 text-xl font-semibold text-[#252925]">
                  Financial breakdown
                </h2>
                <p className="mt-1 text-xs text-[#68716D]">
                  Base {property.transactionType === 'sale' ? 'asking price' : 'rent'} and
                  applicable additional charges are itemised separately below.
                </p>

                <div className="mt-6 divide-y divide-[#E6E6DF] border-t border-b border-[#E6E6DF]">
                  <div className="flex items-center justify-between py-3.5 text-sm">
                    <div>
                      <span className="font-semibold text-[#252925]">
                        {breakdown.baseLabel}
                      </span>
                      <span className="ml-2 text-xs text-[#68716D]">
                        ({breakdown.periodLabel})
                      </span>
                    </div>
                    <span className="tabular-nums font-semibold text-[#252925]">
                      {formatNaira(breakdown.baseAmount)}
                    </span>
                  </div>

                  {breakdown.items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <span className="text-[#68716D]">{item.label}</span>
                      <span className="tabular-nums font-medium text-[#252925]">
                        {item.amount !== null
                          ? formatNaira(item.amount)
                          : 'To be confirmed'}
                      </span>
                    </div>
                  ))}

                  {breakdown.items.length > 0 && (
                    <div className="flex items-center justify-between bg-[#F5F5F1] px-3 py-3 text-sm">
                      <span className="font-medium text-[#68716D]">
                        Total additional charges
                      </span>
                      <span className="tabular-nums font-semibold text-[#252925]">
                        {breakdown.additionalChargesTotal !== null
                          ? formatNaira(breakdown.additionalChargesTotal)
                          : 'To be confirmed'}
                      </span>
                    </div>
                  )}

                  {breakdown.totalMoveInCost !== null && (
                    <div className="flex items-center justify-between bg-[#252925] px-4 py-4 text-white">
                      <span className="text-sm font-semibold">
                        {property.transactionType === 'sale'
                          ? 'Total estimated purchase cost'
                          : 'Total estimated move-in cost'}
                      </span>
                      <span className="tabular-nums text-lg font-semibold">
                        {formatNaira(breakdown.totalMoveInCost)}
                      </span>
                    </div>
                  )}
                </div>

                {breakdown.hasMissingApplicableFee && (
                  <p className="mt-3 text-xs text-[#68716D]">
                    Total move-in estimate is withheld until all applicable fee amounts are
                    confirmed by the agent.
                  </p>
                )}
              </section>

              {/* Facilities */}
              {(property.facilities.length > 0 ||
                (property.otherFacilities && property.otherFacilities.length > 0)) && (
                <section className="border border-[#E6E6DF] bg-white p-6 sm:p-8">
                  <h2 className="text-xl font-semibold text-[#252925]">
                    Property facilities
                  </h2>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {property.facilities.map((fac) => (
                      <div
                        key={fac}
                        className="flex items-center gap-2.5 border border-[#E6E6DF] bg-[#F5F5F1] px-3.5 py-2.5 text-sm text-[#252925]"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#78816D]" />
                        <span>{FACILITY_LABELS[fac]}</span>
                      </div>
                    ))}
                    {property.otherFacilities?.map((other) => (
                      <div
                        key={other}
                        className="flex items-center gap-2.5 border border-[#E6E6DF] bg-[#F5F5F1] px-3.5 py-2.5 text-sm text-[#252925]"
                      >
                        <ShieldCheck className="h-4 w-4 shrink-0 text-[#78816D]" />
                        <span>{other}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Location Information */}
              <section className="border border-[#E6E6DF] bg-white p-6 sm:p-8">
                <h2 className="text-xl font-semibold text-[#252925]">
                  Location details
                </h2>
                <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="border-t border-[#E6E6DF] pt-3">
                    <dt className="text-xs text-[#68716D]">Neighbourhood</dt>
                    <dd className="mt-1 text-sm font-medium text-[#252925]">
                      {property.neighbourhood}
                    </dd>
                  </div>
                  <div className="border-t border-[#E6E6DF] pt-3">
                    <dt className="text-xs text-[#68716D]">Area</dt>
                    <dd className="mt-1 text-sm font-medium text-[#252925]">
                      {property.area}
                    </dd>
                  </div>
                  <div className="border-t border-[#E6E6DF] pt-3">
                    <dt className="text-xs text-[#68716D]">City / State</dt>
                    <dd className="mt-1 text-sm font-medium text-[#252925]">
                      {property.city}, {property.state}
                    </dd>
                  </div>
                  {property.nearbyLandmarks && (
                    <div className="border-t border-[#E6E6DF] pt-3">
                      <dt className="text-xs text-[#68716D]">Nearby landmarks</dt>
                      <dd className="mt-1 text-sm font-medium text-[#252925]">
                        {property.nearbyLandmarks}
                      </dd>
                    </div>
                  )}
                </dl>

                {property.locationDescription && (
                  <p className="mt-5 text-sm leading-relaxed text-[#68716D]">
                    {property.locationDescription}
                  </p>
                )}

                {isValidHttpUrl(property.mapEmbedUrl) && (
                  <div className="mt-6 overflow-hidden border border-[#E6E6DF]">
                    <iframe
                      src={property.mapEmbedUrl}
                      title={`Map of ${property.title}`}
                      className="h-64 w-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                )}

                {isValidHttpUrl(property.videoUrl) && (
                  <div className="mt-5 border-t border-[#E6E6DF] pt-4">
                    <a
                      href={property.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold tracking-[0.08em] text-[#78816D] uppercase underline underline-offset-4 hover:text-[#252925]"
                    >
                      Watch property video walkthrough
                    </a>
                  </div>
                )}
              </section>
            </div>

            {/* Right sticky enquiry column */}
            <aside className="lg:col-span-4">
              <PropertyDetailActions
                property={property}
                agentProfile={store.agentProfile}
              />
            </aside>
          </div>

          {/* Related Listings */}
          {relatedProperties.length > 0 && (
            <section className="mt-16 border-t border-[#E6E6DF] pt-12">
              <div className="flex items-end justify-between gap-4">
                <h2 className="text-2xl font-semibold text-[#252925]">
                  Similar available properties
                </h2>
                <Link
                  href="/properties"
                  className="text-xs font-semibold tracking-[0.08em] text-[#252925] uppercase underline decoration-[#78816D] underline-offset-4"
                >
                  View all
                </Link>
              </div>
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {relatedProperties.map((rel) => (
                  <PropertyCard
                    key={rel.id}
                    property={rel}
                    whatsappNumber={store.agentProfile.whatsappNumber}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <SiteFooter
        agentProfile={store.agentProfile}
        locations={store.locations}
      />
    </div>
  );
}
