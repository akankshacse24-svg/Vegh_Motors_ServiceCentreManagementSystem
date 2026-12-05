
import './globals.css';
import type { Metadata } from 'next';
import ConditionalSiteLayout from '@/components/ConditionalSiteLayout';
import { getWebsiteSettings } from '@/lib/website-settings';

export const metadata: Metadata = {
  title: {
    default: 'Vegh Motors | Multi-Brand Motorcycle Service in Bengaluru',
    template: '%s | Vegh Motors',
  },
  description:
    'Book motorcycle servicing, repairs, maintenance, diagnostics, brake work, electrical repairs, and more at Vegh Motors in Sivanchetti Gardens, Bengaluru.',
  openGraph: {
    title: 'Vegh Motors | Multi-Brand Motorcycle Service in Bengaluru',
    description:
      'Independent multi-brand motorcycle service and repair in Bengaluru.',
    type: 'website',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getWebsiteSettings();

  return (
    <html lang="en">
      <body>
        <ConditionalSiteLayout settings={settings}>
          {children}
        </ConditionalSiteLayout>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'MotorcycleRepair',
              name: settings.name,
              description: settings.tagline,
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'Bengaluru',
                addressRegion: 'Karnataka',
                addressCountry: 'IN',
              },
              areaServed: 'Bengaluru',
            }),
          }}
        />
      </body>
    </html>
  );
}
