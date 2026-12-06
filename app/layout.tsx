import type { Metadata } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import { getSiteBaseUrl } from '@/lib/site-url';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const appUrl = getSiteBaseUrl();

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'Haven Property — Contemporary Nigerian Real Estate Agency',
    template: '%s | Haven Property',
  },
  description:
    'The right space. The right move. Explore available rooms, self-contained studios, apartments, and houses for rent or sale with transparent Nigerian fee breakdowns.',
  openGraph: {
    title: 'Haven Property — The right space. The right move.',
    description:
      'Explore available rooms, apartments, flats, and houses across Lagos and speak directly with Haven Property to arrange an inspection.',
    type: 'website',
    siteName: 'Haven Property',
    images: [
      {
        url: '/images/haven/hero-residence.jpg',
        width: 1200,
        height: 675,
        alt: 'Haven Property — Contemporary Nigerian Residential Architecture',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Haven Property — The right space. The right move.',
    description:
      'Explore available rooms, apartments, flats, and houses and speak directly with Haven Property to arrange an inspection.',
    images: ['/images/haven/hero-residence.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: 'Haven Property',
    description:
      'Independent Nigerian real estate agency for rooms, apartments, flats, houses, and commercial spaces.',
    url: appUrl,
    areaServed: 'Lagos, Nigeria',
    slogan: 'The right space. The right move.',
  };

  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${manrope.variable} ${cormorant.variable}`}>
      <body className="min-h-screen bg-[#F5F5F1] text-[#252925] antialiased" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationLd).replace(/</g, '\\u003c'),
          }}
        />
        {children}
      </body>
    </html>
  );
}
