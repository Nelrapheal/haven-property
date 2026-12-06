import Link from 'next/link';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { AgentProfile, LocationArea } from '@/lib/types';
import { buildGeneralWhatsAppMessage, buildWhatsAppUrl } from '@/lib/property-logic';

export function SiteFooter({
  agentProfile,
  locations,
}: {
  agentProfile: AgentProfile;
  locations: LocationArea[];
}) {
  const whatsappUrl = buildWhatsAppUrl(
    agentProfile.whatsappNumber,
    buildGeneralWhatsAppMessage('general')
  );

  return (
    <footer className="border-t border-[#E6E6DF] bg-[#252925] text-[#F5F5F1]">
      <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="text-lg font-semibold tracking-[0.16em] text-white uppercase"
            >
              {agentProfile.businessName}
            </Link>
            <p className="mt-2 font-serif text-lg italic text-[#E6E6DF]">
              {agentProfile.tagline}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#E6E6DF]/80">
              {agentProfile.businessDescription}
            </p>
            <div className="mt-6">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 border border-[#78816D] bg-[#78816D] px-5 text-xs font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-[#666F5C]"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
              Agency
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E6E6DF]/85">
              <li>
                <Link href="/properties" className="hover:text-white transition-colors">
                  All Properties
                </Link>
              </li>
              <li>
                <Link href="/locations" className="hover:text-white transition-colors">
                  Locations
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About the Agent
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact &amp; Enquiry
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-[#E6E6DF]/60 hover:text-white transition-colors">
                  Agent Portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E6E6DF]/85">
              <li>
                <Link href="/properties?category=group-rooms" className="hover:text-white transition-colors">
                  Single &amp; Shared Rooms
                </Link>
              </li>
              <li>
                <Link href="/properties?category=self-contained" className="hover:text-white transition-colors">
                  Self-Contained Apartments
                </Link>
              </li>
              <li>
                <Link href="/properties?category=group-flats" className="hover:text-white transition-colors">
                  Mini Flats &amp; Apartments
                </Link>
              </li>
              <li>
                <Link href="/properties?category=full-house" className="hover:text-white transition-colors">
                  Full Houses
                </Link>
              </li>
              <li>
                <Link href="/properties?category=commercial" className="hover:text-white transition-colors">
                  Commercial Properties
                </Link>
              </li>
            </ul>

            <h3 className="mt-7 text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
              Locations
            </h3>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#E6E6DF]/85">
              {locations.slice(0, 6).map((loc) => (
                <li key={loc.id}>
                  <Link href={`/locations/${loc.slug}`} className="hover:text-white transition-colors">
                    {loc.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
              Direct Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#E6E6DF]/85">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#A58B69]" />
                <a href={`tel:${agentProfile.phoneNumber}`} className="tabular-nums hover:text-white">
                  {agentProfile.phoneNumber}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#A58B69]" />
                <a href={`mailto:${agentProfile.email}`} className="break-all hover:text-white">
                  {agentProfile.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A58B69]" />
                <span>{agentProfile.officeAddress}</span>
              </li>
            </ul>
            <p className="mt-4 text-xs text-[#E6E6DF]/65">
              {agentProfile.businessHours}
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#E6E6DF]/75">
              {agentProfile.socialLinks.instagram && (
                <a
                  href={agentProfile.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  Instagram
                </a>
              )}
              {agentProfile.socialLinks.linkedin && (
                <a
                  href={agentProfile.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  LinkedIn
                </a>
              )}
              {agentProfile.socialLinks.x && (
                <a
                  href={agentProfile.socialLinks.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  X
                </a>
              )}
              {agentProfile.socialLinks.facebook && (
                <a
                  href={agentProfile.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  Facebook
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#E6E6DF]/60 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {agentProfile.businessName}. Independent Nigerian Real Estate Agency.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
