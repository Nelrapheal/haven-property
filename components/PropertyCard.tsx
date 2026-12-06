'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BedDouble, Bath, MapPin, MessageCircle } from 'lucide-react';
import {
  AVAILABILITY_LABELS,
  PROPERTY_CATEGORY_LABELS,
  Property,
} from '@/lib/types';
import {
  buildPropertyWhatsAppMessage,
  buildWhatsAppUrl,
  formatPriceLabel,
  getCoverImage,
} from '@/lib/property-logic';
import { SafeImage } from './SafeImage';

const emptySubscribe = () => () => {};

export function PropertyCard({
  property,
  whatsappNumber,
}: {
  property: Property;
  whatsappNumber: string;
}) {
  const cover = getCoverImage(property);
  const priceLabel = formatPriceLabel(property);
  const categoryLabel = PROPERTY_CATEGORY_LABELS[property.category];
  const availabilityLabel = AVAILABILITY_LABELS[property.availability];

  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => ''
  );
  const whatsappHref = buildWhatsAppUrl(
    whatsappNumber,
    buildPropertyWhatsAppMessage(property, origin || undefined)
  );

  const isAvailable =
    property.availability === 'available' || property.availability === 'limited';

  return (
    <article className="group flex flex-col border border-[#E6E6DF] bg-white transition-colors duration-200 hover:border-[#78816D]">
      <Link
        href={`/properties/${property.slug}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-[#E6E6DF]"
      >
        <SafeImage
          src={cover.url}
          alt={cover.alt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#68716D]">
            <span className="font-medium text-[#252925]">{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{property.transactionType === 'sale' ? 'For Sale' : 'For Rent'}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                isAvailable
                  ? 'font-medium text-[#4A5842]'
                  : 'font-medium text-[#8C6239]'
              }
            >
              {availabilityLabel}
            </span>
          </div>

          <h3 className="mt-2.5 text-lg font-semibold leading-snug text-[#252925] transition-colors group-hover:text-[#4A5842]">
            <Link href={`/properties/${property.slug}`}>{property.title}</Link>
          </h3>

          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#68716D]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#A58B69]" />
            <span className="truncate">
              {property.neighbourhood}, {property.area}, {property.city}
            </span>
          </p>
        </div>

        <div className="mt-5 border-t border-[#E6E6DF] pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <p className="tabular-nums text-lg font-semibold text-[#252925]">
              {priceLabel}
            </p>
            {(property.bedrooms || property.bathrooms) && (
              <div className="flex items-center gap-3 text-xs text-[#68716D] tabular-nums">
                {typeof property.bedrooms === 'number' && property.bedrooms > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <BedDouble className="h-3.5 w-3.5" />
                    {property.bedrooms} Bed
                  </span>
                )}
                {typeof property.bathrooms === 'number' && property.bathrooms > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Bath className="h-3.5 w-3.5" />
                    {property.bathrooms} Bath
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <Link
              href={`/properties/${property.slug}`}
              className="inline-flex h-10 items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-[#252925] uppercase underline decoration-[#E6E6DF] underline-offset-4 transition-colors hover:text-[#78816D] hover:decoration-[#78816D]"
            >
              View Property
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Enquire about ${property.title} via WhatsApp`}
              className="inline-flex h-10 items-center gap-1.5 border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-xs font-medium text-[#252925] transition-colors hover:border-[#78816D] hover:bg-[#78816D] hover:text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
