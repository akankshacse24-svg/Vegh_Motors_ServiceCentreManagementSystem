
'use client';

import Link from 'next/link';
import { Menu, Phone, MessageCircle, X } from 'lucide-react';
import { useState } from 'react';
import type { WebsiteSettings } from '@/lib/website-settings';

export default function Header({
  settings,
}: {
  settings: WebsiteSettings;
}) {
  const [open, setOpen] = useState(false);

  const links = [
    ['Home', '/'],
    ['Services', '/services'],
    ['Book a Service', '/book'],
    ['About', '/about'],
    ['Gallery', '/gallery'],
    ['FAQs', '/faq'],
    ['Booking Status', '/status'],
    ['Roadside Help', '/roadside'],
    ['Contact', '/contact'],
  ];

  return (
    <>
      <div className="bg-[#191c20] text-white text-xs py-2">
        <div className="container flex justify-between gap-4">
          <span>Workshop hours: {settings.hours}</span>

          <span className="hidden sm:block">
            Motorcycles & two-wheelers only • Multi-brand service
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-[#f5f4f1]/95 backdrop-blur border-b border-[#deddd8]">
        <div className="container h-18 min-h-[72px] flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 focus-ring"
          >
            <span className="h-10 w-10 rounded-xl bg-[#e54b32] text-white grid place-items-center font-black">
              VM
            </span>

            <span>
              <strong className="display block leading-none">
                {settings.name}
              </strong>

              <small className="text-[10px] tracking-widest text-gray-500">
                MOTORCYCLE SERVICE
              </small>
            </span>
          </Link>

          <nav className="desktop-nav flex items-center gap-5">
            {links.map(([t, h]) => (
              <Link
                key={h}
                href={h}
                className="nav-link"
              >
                {t}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              className="btn btn-primary hidden sm:inline-flex"
              href="/book"
            >
              Book Service
            </a>

            <button
              className="mobile-only p-2"
              aria-label="Open navigation"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/50"
          onClick={() => setOpen(false)}
        >
          <aside
            className="ml-auto h-full w-[min(360px,90%)] bg-[#f5f4f1] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-8">
              <strong className="display text-xl">
                Menu
              </strong>

              <button
                aria-label="Close navigation"
                onClick={() => setOpen(false)}
              >
                <X />
              </button>
            </div>

            <div className="grid gap-4">
              {links.map(([t, h]) => (
                <Link
                  onClick={() => setOpen(false)}
                  key={h}
                  href={h}
                  className="text-lg font-bold"
                >
                  {t}
                </Link>
              ))}

              <a
                className="btn btn-dark mt-4"
                href={`tel:${settings.phone}`}
              >
                <Phone size={18} />
                Call workshop
              </a>

              <a
                className="btn btn-light"
                href={`https://wa.me/${settings.whatsapp}`}
              >
                <MessageCircle size={18} />
                WhatsApp
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
