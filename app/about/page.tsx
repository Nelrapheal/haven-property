import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SafeImage } from '@/components/SafeImage';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
} from '@/lib/property-logic';
import { readStore } from '@/lib/server-store';
import { PROPERTY_CATEGORY_LABELS, PropertyCategory } from '@/lib/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Haven Property',
  description:
    'Meet the independent Nigerian property agent behind Haven Property, our services, covered locations, and direct contact options.',
};

const ALL_CATEGORIES: PropertyCategory[] = [
  'single-room',
  'shared-room',
  'self-contained',
  'mini-flat',
  'one-bedroom',
  'two-bedroom',
  'three-bedroom',
  'full-house',
  'commercial',
];

export default async function AboutPage() {
  const store = await readStore();
  const { agentProfile, locations } = store;

  const whatsappUrl = buildWhatsAppUrl(
    agentProfile.whatsappNumber,
    buildGeneralWhatsAppMessage('agent-profile')
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F1] text-[#252925]">
      <SiteHeader agentProfile={agentProfile} />

      <main className="flex-1">
        <section className="border-b border-[#E6E6DF] bg-white py-12 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <div className="relative aspect-square w-full max-w-md overflow-hidden border border-[#E6E6DF] bg-[#E6E6DF]">
                  <SafeImage
                    src={agentProfile.profilePhotoUrl}
                    alt={`${agentProfile.agentName} — ${agentProfile.businessName}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-7">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
                  About the agency
                </p>
                <h1 className="text-balance mt-2 text-3xl font-semibold tracking-[-0.02em] text-[#252925] sm:text-4xl">
                  {agentProfile.agentName}
                </h1>
                <p className="mt-1 text-sm font-medium text-[#68716D]">
                  {agentProfile.roleTitle} · {agentProfile.businessName}
                </p>

                <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#252925]/90">
                  {agentProfile.businessDescription}
                </p>
                <p className="mt-4 font-serif text-xl italic text-[#68716D]">
                  {agentProfile.tagline}
                </p>

                <div className="mt-8 flex flex-wrap gap-3.5">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center gap-2 bg-[#78816D] px-6 text-xs font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-[#666F5C]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Speak on WhatsApp
                  </a>
                  <Link
                    href="/properties"
                    className="inline-flex h-12 items-center justify-center border border-[#252925] bg-white px-6 text-xs font-semibold tracking-[0.1em] text-[#252925] uppercase transition-colors hover:bg-[#252925] hover:text-white"
                  >
                    Browse Available Properties
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-[#E6E6DF] bg-[#F5F5F1] py-14 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="border border-[#E6E6DF] bg-white p-6 sm:p-8 lg:col-span-6">
                <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
                  Services offered
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-[#252925]">
                  Focused representation for tenants, buyers, and owners.
                </h2>
                <ul className="mt-6 divide-y divide-[#E6E6DF]">
                  {agentProfile.servicesOffered.map((service, idx) => (
                    <li
                      key={service}
                      className="flex items-start gap-4 py-4 text-sm leading-relaxed text-[#252925]"
                    >
                      <span className="tabular-nums text-xs font-semibold text-[#A58B69]">
                        0{idx + 1}
                      </span>
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-6 lg:col-span-6">
                <div className="border border-[#E6E6DF] bg-white p-6 sm:p-8">
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
                    Property categories handled
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {ALL_CATEGORIES.map((cat) => (
                      <Link
                        key={cat}
                        href={`/properties?category=${cat}`}
                        className="border border-[#E6E6DF] bg-[#F5F5F1] px-3 py-2.5 text-xs font-medium text-[#252925] transition-colors hover:border-[#78816D]"
                      >
                        {PROPERTY_CATEGORY_LABELS[cat]}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="border border-[#E6E6DF] bg-white p-6 sm:p-8">
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
                    Service locations &amp; direct contact
                  </p>
                  <p className="mt-3 text-sm text-[#68716D]">
                    {agentProfile.serviceLocations.join(' · ')}
                  </p>

                  <dl className="mt-5 space-y-3 border-t border-[#E6E6DF] pt-4 text-sm">
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-[#78816D]" />
                      <a
                        href={`tel:${agentProfile.phoneNumber}`}
                        className="tabular-nums font-medium text-[#252925] hover:underline"
                      >
                        {agentProfile.phoneNumber}
                      </a>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-[#78816D]" />
                      <a
                        href={`mailto:${agentProfile.email}`}
                        className="font-medium text-[#252925] hover:underline"
                      >
                        {agentProfile.email}
                      </a>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#78816D]" />
                      <span className="text-[#68716D]">{agentProfile.officeAddress}</span>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter agentProfile={agentProfile} locations={locations} />
    </div>
  );
}
