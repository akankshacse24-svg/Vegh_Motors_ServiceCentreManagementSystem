
import { Phone, MessageCircle } from 'lucide-react';
import type { WebsiteSettings } from '@/lib/website-settings';

export default function FloatingContact({
  settings,
}: {
  settings: WebsiteSettings;
}) {
  return (
    <div className="fixed bottom-5 right-5 z-30 flex gap-2 sm:hidden">
      <a
        aria-label="Call workshop"
        href={`tel:${settings.phone}`}
        className="h-12 w-12 rounded-full bg-[#191c20] text-white grid place-items-center shadow-xl"
      >
        <Phone size={20} />
      </a>

      <a
        aria-label="WhatsApp workshop"
        href={`https://wa.me/${settings.whatsapp}`}
        className="h-12 w-12 rounded-full bg-[#e54b32] text-white grid place-items-center shadow-xl"
      >
        <MessageCircle size={20} />
      </a>
    </div>
  );
}
