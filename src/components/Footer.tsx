
import Link from 'next/link';
import { MapPin, Phone, Mail } from 'lucide-react';
import type { WebsiteSettings } from '@/lib/website-settings';

export default function Footer({
  settings,
}: {
  settings: WebsiteSettings;
}) {
  return (
    <footer className="bg-[#191c20] text-white mt-16">
      <div className="container py-14 grid md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="display text-2xl font-bold">
            {settings.name.toUpperCase()}
          </div>

          <p className="text-gray-400 max-w-md mt-3">
            {settings.tagline}
          </p>

          <div className="mt-5 space-y-2 text-sm text-gray-300">
            <div className="flex gap-2">
              <MapPin size={17} />
              {settings.address}
            </div>

            <div className="flex gap-2">
              <Phone size={17} />
              {settings.phone}
            </div>

            <div className="flex gap-2">
              <Mail size={17} />
              {settings.email}
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-bold mb-4">Explore</h3>
          <div className="grid gap-2 text-gray-400 text-sm">
            {[
              ['Services', '/services'],
              ['Book a Service', '/book'],
              ['Booking Status', '/status'],
              ['About', '/about'],
              ['Gallery', '/gallery'],
              ['FAQs', '/faq'],
              ['Roadside Help', '/roadside'],
            ].map(([t, h]) => (
              <Link key={h} href={h}>
                {t}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-bold mb-4">Policies</h3>
          <div className="grid gap-2 text-gray-400 text-sm">
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms of service</Link>
            <Link href="/cancellation">Cancellation policy</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container py-5 text-xs text-gray-500 flex flex-col sm:flex-row justify-between gap-2">
          <span>
            © {new Date().getFullYear()} {settings.name}. Demo website content
            must be verified before production use.
          </span>

          <span>Built as an engineering entrepreneurship project.</span>
        </div>
      </div>
    </footer>
  );
}
