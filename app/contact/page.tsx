import type { Metadata } from 'next';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ContactFormClient } from '@/components/ContactFormClient';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
} from '@/lib/property-logic';
import { readStore } from '@/lib/server-store';
import { EnquiryCategory } from '@/lib/types';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact Haven Property',
  description:
    'Send a property enquiry, request an inspection, check availability, or list a property with Haven Property.',
};

const FAQS = [
  {
    q: 'How are inspection appointments confirmed?',
    a: 'Submitting an inspection request records your preferred date and time. The agent reviews schedule availability and confirms directly via WhatsApp or phone.',
  },
  {
    q: 'Are additional charges included in the headline rent?',
    a: 'No. On every property page, base rent is displayed separately from service charges, refundable caution fees, agency fees, and legal fees so there are no surprises.',
  },
  {
    q: 'Can property owners list rooms, apartments, or houses here?',
    a: 'Yes. Select "Property owner wanting to list" in the enquiry form or send a WhatsApp message with property details and location.',
  },
  {
    q: 'What does "Reserved" or "Limited Availability" mean?',
    a: 'Reserved means a prospect has initiated commitment on the unit. Limited availability applies when only one or two units remain in a building.',
  },
];

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const rawCat = Array.isArray(sp.category) ? sp.category[0] : sp.category;
  const store = await readStore();
  const { agentProfile, locations } = store;

  const whatsappUrl = buildWhatsAppUrl(
    agentProfile.whatsappNumber,
    buildGeneralWhatsAppMessage('general')
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F1] text-[#252925]">
      <SiteHeader agentProfile={agentProfile} />

      <main className="flex-1">
        <section className="border-b border-[#E6E6DF] bg-white py-12 lg:py-16">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
              Contact &amp; enquiries
            </p>
            <h1 className="text-balance mt-2 text-3xl font-semibold tracking-[-0.02em] text-[#252925] sm:text-4xl">
              Speak directly with Haven Property.
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#68716D]">
              Whether you are checking availability, arranging a physical inspection, or
              marketing a property, reach out using the form below or via WhatsApp.
            </p>
          </div>
        </section>

        <section className="border-b border-[#E6E6DF] py-12 lg:py-16">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="border border-[#E6E6DF] bg-white p-6 sm:p-8 lg:col-span-7">
                <h2 className="mb-6 text-xl font-semibold text-[#252925]">
                  Send an enquiry
                </h2>
                <ContactFormClient
                  initialCategory={rawCat as EnquiryCategory | undefined}
                  whatsappNumber={agentProfile.whatsappNumber}
                />
              </div>

              <div className="space-y-6 lg:col-span-5">
                <div className="border border-[#E6E6DF] bg-white p-6 sm:p-8">
                  <h2 className="text-lg font-semibold text-[#252925]">
                    Direct contact details
                  </h2>
                  <dl className="mt-5 space-y-4 text-sm">
                    <div className="flex items-start gap-3">
                      <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#78816D]" />
                      <div>
                        <dt className="text-xs text-[#68716D]">WhatsApp</dt>
                        <dd className="mt-0.5">
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tabular-nums font-semibold text-[#4A5842] hover:underline"
                          >
                            {agentProfile.whatsappNumber}
                          </a>
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#78816D]" />
                      <div>
                        <dt className="text-xs text-[#68716D]">Phone</dt>
                        <dd className="mt-0.5">
                          <a
                            href={`tel:${agentProfile.phoneNumber}`}
                            className="tabular-nums font-medium text-[#252925] hover:underline"
                          >
                            {agentProfile.phoneNumber}
                          </a>
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#78816D]" />
                      <div>
                        <dt className="text-xs text-[#68716D]">Email</dt>
                        <dd className="mt-0.5">
                          <a
                            href={`mailto:${agentProfile.email}`}
                            className="font-medium text-[#252925] hover:underline"
                          >
                            {agentProfile.email}
                          </a>
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#78816D]" />
                      <div>
                        <dt className="text-xs text-[#68716D]">Business hours</dt>
                        <dd className="mt-0.5 text-[#252925]">
                          {agentProfile.businessHours}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#78816D]" />
                      <div>
                        <dt className="text-xs text-[#68716D]">Office &amp; service areas</dt>
                        <dd className="mt-0.5 text-[#252925]">
                          {agentProfile.officeAddress}
                        </dd>
                        <dd className="mt-1 text-xs text-[#68716D]">
                          Active areas: {agentProfile.serviceLocations.join(', ')}
                        </dd>
                      </div>
                    </div>
                  </dl>
                </div>

                <div className="border border-[#E6E6DF] bg-white p-6 sm:p-8">
                  <h2 className="text-lg font-semibold text-[#252925]">
                    Frequently asked questions
                  </h2>
                  <div className="mt-4 divide-y divide-[#E6E6DF]">
                    {FAQS.map((item) => (
                      <div key={item.q} className="py-4 first:pt-2 last:pb-0">
                        <h3 className="text-sm font-semibold text-[#252925]">
                          {item.q}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#68716D]">
                          {item.a}
                        </p>
                      </div>
                    ))}
                  </div>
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
