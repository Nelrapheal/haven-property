'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, MessageCircle, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AgentProfile } from '@/lib/types';
import { buildGeneralWhatsAppMessage, buildWhatsAppUrl } from '@/lib/property-logic';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/properties', label: 'Properties' },
  { href: '/locations', label: 'Locations' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader({ agentProfile }: { agentProfile: AgentProfile }) {
  const pathname = usePathname();
  const [drawerPath, setDrawerPath] = useState<string | null>(null);
  const mobileOpen = drawerPath === pathname;
  const setMobileOpen = (open: boolean) => setDrawerPath(open ? pathname : null);
  const [scrolled, setScrolled] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const whatsappHref = buildWhatsAppUrl(
    agentProfile.whatsappNumber,
    buildGeneralWhatsAppMessage('general')
  );

  return (
    <>
      <div className="border-b border-[#E6E6DF] bg-[#252925] px-4 py-2 text-center text-[11px] font-medium tracking-[0.14em] text-[#F5F5F1] uppercase">
        Looking for your next home?{' '}
        <Link
          href="/properties"
          className="underline decoration-[#A58B69] underline-offset-4 transition-colors hover:text-[#E6E6DF]"
        >
          Explore our available properties
        </Link>
      </div>

      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
          scrolled
            ? 'border-[#E6E6DF] bg-[#F5F5F1]/95 backdrop-blur-md'
            : 'border-[#E6E6DF]/80 bg-[#F5F5F1]'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="shrink-0 whitespace-nowrap text-base font-semibold tracking-[0.16em] text-[#252925] uppercase sm:text-lg"
          >
            {agentProfile.businessName || 'HAVEN PROPERTY'}
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {NAV_LINKS.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 whitespace-nowrap text-sm font-medium transition-colors ${
                    active
                      ? 'text-[#252925] underline decoration-[#78816D] decoration-2 underline-offset-8'
                      : 'text-[#68716D] hover:text-[#252925]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-4 lg:flex shrink-0">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#252925] transition-colors hover:text-[#78816D]"
            >
              <MessageCircle className="h-4 w-4 text-[#78816D]" />
              WhatsApp
            </a>
            <Link
              href="/contact?category=list-property"
              className="inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap bg-[#252925] px-5 text-xs font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-[#3A403A]"
            >
              List / Enquire
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center border border-[#E6E6DF] bg-white text-[#252925] transition-colors hover:bg-[#E6E6DF]/50 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#252925]/40 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: reduced ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Mobile navigation drawer"
              className="fixed top-0 right-0 bottom-0 flex w-full max-w-xs flex-col justify-between border-l border-[#E6E6DF] bg-[#F5F5F1] p-6"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#E6E6DF] pb-4">
                  <span className="text-sm font-semibold tracking-[0.16em] text-[#252925] uppercase">
                    {agentProfile.businessName}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex h-11 w-11 items-center justify-center border border-[#E6E6DF] bg-white text-[#252925]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav aria-label="Mobile links" className="mt-6 flex flex-col gap-1">
                  {NAV_LINKS.map((item) => {
                    const active =
                      item.href === '/'
                        ? pathname === '/'
                        : pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex h-12 items-center border-b border-[#E6E6DF]/70 text-base font-medium transition-colors ${
                          active ? 'text-[#252925] font-semibold' : 'text-[#68716D]'
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="flex flex-col gap-3 border-t border-[#E6E6DF] pt-5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 border border-[#78816D] bg-[#78816D] px-4 text-sm font-medium text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  Speak on WhatsApp
                </a>
                <Link
                  href="/contact?category=list-property"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-11 items-center justify-center border border-[#252925] bg-[#252925] px-4 text-sm font-medium text-white"
                >
                  List or Enquire
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
