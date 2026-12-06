import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { FadeIn, SectionReveal } from '@/components/MotionPrimitives';
import { PropertyCard } from '@/components/PropertyCard';
import { SafeImage } from '@/components/SafeImage';
import { SearchPanel } from '@/components/SearchPanel';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  getLocationStats,
} from '@/lib/property-logic';
import { readStore } from '@/lib/server-store';

export const dynamic = 'force-dynamic';

const PROPERTY_TYPE_SHOWCASE = [
  {
    key: 'group-rooms',
    title: 'Rooms',
    subtitle: 'Single & shared rooms with transparent utilities',
    image: '/images/haven/bedroom-suite.jpg',
    alt: 'Contemporary private single room interior',
    spanClass: 'lg:col-span-4',
  },
  {
    key: 'self-contained',
    title: 'Self-contained apartments',
    subtitle: 'Compact studios with private kitchenettes and bathrooms',
    image: '/images/haven/compact-studio.jpg',
    alt: 'Bright self-contained studio apartment',
    spanClass: 'lg:col-span-4',
  },
  {
    key: 'group-flats',
    title: 'Flats',
    subtitle: 'Mini flats, 1, 2, and 3-bedroom apartments',
    image: '/images/haven/living-room.jpg',
    alt: 'Contemporary multi-bedroom apartment living room',
    spanClass: 'lg:col-span-4',
  },
  {
    key: 'full-house',
    title: 'Houses',
    subtitle: 'Terrace and detached family residences',
    image: '/images/haven/terrace-duplex.jpg',
    alt: 'Modern Nigerian residential terrace duplex exterior',
    spanClass: 'lg:col-span-7',
  },
  {
    key: 'commercial',
    title: 'Commercial properties',
    subtitle: 'Showrooms, offices, and studio floors',
    image: '/images/haven/hero-residence.jpg',
    alt: 'Contemporary commercial building facade',
    spanClass: 'lg:col-span-5',
  },
];

const SERVICE_PRINCIPLES = [
  {
    num: '01',
    title: 'Clear information',
    body: 'Access property descriptions, pricing, locations, additional fees, and available facilities before making an enquiry.',
  },
  {
    num: '02',
    title: 'Direct communication',
    body: 'Speak directly with the agent on WhatsApp or by phone to ask questions and arrange physical inspections.',
  },
  {
    num: '03',
    title: 'Property discovery',
    body: 'Explore multiple available rooms, apartments, and houses in one organised place with clear availability status.',
  },
];

export default async function HomePage() {
  const store = await readStore();
  const { properties, locations, agentProfile } = store;

  const availablePublished = properties.filter(
    (p) => p.published && (p.availability === 'available' || p.availability === 'limited')
  );

  const featuredListings = availablePublished
    .filter((p) => p.featured)
    .slice(0, 6);

  const displayFeatured =
    featuredListings.length > 0 ? featuredListings : availablePublished.slice(0, 6);

  const whatsappDirect = buildWhatsAppUrl(
    agentProfile.whatsappNumber,
    buildGeneralWhatsAppMessage('general')
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F1] text-[#252925]">
      <SiteHeader agentProfile={agentProfile} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-[#E6E6DF] bg-[#F5F5F1]">
          <div className="mx-auto max-w-[1320px] px-4 pt-8 pb-12 sm:px-6 lg:px-10 lg:pt-12 lg:pb-16">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
              <FadeIn className="flex flex-col justify-between lg:col-span-5 lg:py-4">
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-[#A58B69] uppercase">
                    Find a place that feels right.
                  </p>
                  <h1 className="text-balance mt-4 text-[clamp(2.25rem,4.2vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-[#252925]">
                    Your next space starts here.
                  </h1>
                  <p className="mt-5 max-w-md text-base leading-relaxed text-[#68716D]">
                    Explore available rooms, apartments and homes. Discover the right property and
                    speak directly with us to arrange an inspection.
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/properties"
                    className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap bg-[#252925] px-6 text-xs font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-[#3A403A]"
                  >
                    Explore Properties
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={whatsappDirect}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap border border-[#78816D] bg-white px-6 text-xs font-semibold tracking-[0.1em] text-[#252925] uppercase transition-colors hover:bg-[#78816D] hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4 text-[#78816D] transition-colors group-hover:text-white" />
                    Speak to an Agent
                  </a>
                </div>
              </FadeIn>

              <FadeIn delay={0.08} className="lg:col-span-7">
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#E6E6DF] bg-[#E6E6DF] lg:h-full lg:min-h-[420px]">
                  <SafeImage
                    src="/images/haven/hero-residence.jpg"
                    alt="Contemporary Nigerian residential architecture marketed by Haven Property"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover"
                  />
                </div>
              </FadeIn>
            </div>

            {/* Search Panel */}
            <div className="mt-8 lg:mt-10">
              <SearchPanel locations={locations} />
            </div>
          </div>
        </section>

        {/* Featured Properties */}
        <section className="border-b border-[#E6E6DF] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
            <SectionReveal>
              <div className="flex flex-col justify-between gap-4 border-b border-[#E6E6DF] pb-6 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
                    Selected listings
                  </p>
                  <h2 className="text-balance mt-2 text-2xl font-semibold tracking-[-0.015em] text-[#252925] sm:text-3xl">
                    Properties worth a closer look.
                  </h2>
                </div>
                <Link
                  href="/properties"
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold tracking-[0.1em] text-[#252925] uppercase underline decoration-[#78816D] underline-offset-4 transition-colors hover:text-[#78816D]"
                >
                  View all properties
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </SectionReveal>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayFeatured.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  whatsappNumber={agentProfile.whatsappNumber}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Explore by Property Type */}
        <section className="border-b border-[#E6E6DF] bg-[#F5F5F1] py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
            <SectionReveal>
              <div className="max-w-xl">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
                  Property categories
                </p>
                <h2 className="text-balance mt-2 text-2xl font-semibold tracking-[-0.015em] text-[#252925] sm:text-3xl">
                  Browse spaces by how you live or work.
                </h2>
              </div>
            </SectionReveal>

            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-12">
              {PROPERTY_TYPE_SHOWCASE.map((cat) => (
                <Link
                  key={cat.key}
                  href={`/properties?category=${cat.key}`}
                  className={`group relative flex min-h-[260px] flex-col justify-end overflow-hidden border border-[#E6E6DF] bg-[#252925] ${cat.spanClass}`}
                >
                  <SafeImage
                    src={cat.image}
                    alt={cat.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                  <div className="relative z-10 p-6 text-white">
                    <h3 className="text-xl font-semibold tracking-tight">{cat.title}</h3>
                    <p className="mt-1 text-sm text-[#E6E6DF]">{cat.subtitle}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.1em] text-[#E6E6DF] uppercase underline decoration-[#A58B69] underline-offset-4 group-hover:text-white">
                      Explore category
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Why Work With Us */}
        <section className="border-b border-[#E6E6DF] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
            <SectionReveal>
              <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-4">
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
                    How we work
                  </p>
                  <h2 className="text-balance mt-2 text-2xl font-semibold tracking-[-0.015em] text-[#252925] sm:text-3xl">
                    Property search, made more straightforward.
                  </h2>
                  <p className="mt-4 font-serif text-lg italic leading-relaxed text-[#68716D]">
                    {agentProfile.tagline}
                  </p>
                </div>

                <div className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
                  {SERVICE_PRINCIPLES.map((item) => (
                    <div
                      key={item.num}
                      className="border-t border-[#252925]/20 pt-5"
                    >
                      <span className="tabular-nums text-xs font-semibold tracking-[0.16em] text-[#A58B69]">
                        {item.num} —
                      </span>
                      <h3 className="mt-3 text-lg font-semibold text-[#252925]">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#68716D]">
                        {item.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </SectionReveal>
          </div>
        </section>

        {/* Locations Section */}
        <section className="border-b border-[#E6E6DF] bg-[#F5F5F1] py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
            <SectionReveal>
              <div className="flex flex-col justify-between gap-4 border-b border-[#E6E6DF] pb-6 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
                    Where we operate
                  </p>
                  <h2 className="text-balance mt-2 text-2xl font-semibold tracking-[-0.015em] text-[#252925] sm:text-3xl">
                    Explore properties by location.
                  </h2>
                </div>
                <Link
                  href="/locations"
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold tracking-[0.1em] text-[#252925] uppercase underline decoration-[#78816D] underline-offset-4 hover:text-[#78816D]"
                >
                  All locations
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </SectionReveal>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {locations.map((loc) => {
                const stats = getLocationStats(properties, loc.slug);
                return (
                  <Link
                    key={loc.id}
                    href={`/locations/${loc.slug}`}
                    className="group flex flex-col border border-[#E6E6DF] bg-white transition-colors hover:border-[#78816D]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E6E6DF]">
                      <SafeImage
                        src={loc.imageUrl}
                        alt={loc.imageAlt}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-lg font-semibold text-[#252925] group-hover:text-[#4A5842]">
                            {loc.name}
                          </h3>
                          <span className="tabular-nums text-xs font-medium text-[#68716D]">
                            {stats.activeCount}{' '}
                            {stats.activeCount === 1 ? 'active listing' : 'active listings'}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#68716D]">
                          {loc.description}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-[#252925] uppercase group-hover:text-[#78816D]">
                        Explore properties
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
            <div className="grid gap-8 border border-[#E6E6DF] bg-[#F5F5F1] p-8 sm:p-10 lg:grid-cols-12 lg:items-center lg:p-14">
              <div className="lg:col-span-8">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
                  Direct agent assistance
                </p>
                <h2 className="text-balance mt-2 text-2xl font-semibold tracking-[-0.015em] text-[#252925] sm:text-3xl">
                  Still looking for the right property?
                </h2>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-[#68716D]">
                  Tell us what you need. We&apos;ll help you explore available options and
                  coordinate inspections directly.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                <a
                  href={whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap bg-[#78816D] px-6 text-xs font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-[#666F5C]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Contact the Agent
                </a>
                <Link
                  href="/contact"
                  className="inline-flex h-12 items-center justify-center whitespace-nowrap border border-[#252925] bg-white px-5 text-xs font-semibold tracking-[0.1em] text-[#252925] uppercase transition-colors hover:bg-[#252925] hover:text-white"
                >
                  Enquiry Form
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter agentProfile={agentProfile} locations={locations} />
    </div>
  );
}
