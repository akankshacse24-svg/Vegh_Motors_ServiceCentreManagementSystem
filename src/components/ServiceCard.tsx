import Link from 'next/link';
import {
  ArrowUpRight,
  Wrench,
  Droplets,
  Disc,
  Link2,
  BatteryCharging,
  Zap,
} from 'lucide-react';

type Service = {
  name: string;
  description: string;
  signs: string;
  estimatedPrice: number | string | null;
};

export default function ServiceCard({
  service,
}: {
  service: Service;
}) {
  const serviceName = service.name.toLowerCase();

  const Icon = serviceName.includes('oil')
    ? Droplets
    : serviceName.includes('brake')
    ? Disc
    : serviceName.includes('chain')
    ? Link2
    : serviceName.includes('battery')
    ? BatteryCharging
    : serviceName.includes('electrical')
    ? Zap
    : Wrench;

  const price = Number(service.estimatedPrice);

  const hasPrice =
    service.estimatedPrice !== null &&
    service.estimatedPrice !== undefined &&
    String(service.estimatedPrice).trim() !== '' &&
    Number.isFinite(price);

  return (
    <article className="card p-5 flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="h-11 w-11 rounded-xl bg-[#f1ece8] text-[#e54b32] grid place-items-center">
        <Icon size={20} />
      </div>

      <h3 className="display text-xl font-bold mt-5">
        {service.name}
      </h3>

      {service.description && (
  <p className="text-sm text-gray-600 mt-2 leading-6">
    {service.description}
  </p>
)}

      <div className="mt-4 rounded-lg bg-[#faf7f5] p-3">
        <p className="text-xs text-gray-500 font-semibold mb-1">
          Common symptoms
        </p>
        <p className="text-sm text-gray-700 leading-5">
          {service.signs}
        </p>
      </div>

      <div className="mt-auto pt-5">
        <div className="text-sm font-bold text-gray-800 mb-4">
          <span className="text-xs text-gray-500 block mb-1">
            Estimated price
          </span>

          {hasPrice
            ? `₹${price.toLocaleString('en-IN')}`
            : 'Price on inspection'}
        </div>

        <Link
          href={`/book?service=${encodeURIComponent(service.name)}`}
          className="w-full rounded-xl bg-[#e54b32] text-white px-4 py-3 font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#cb3e28] transition-colors"
        >
          Book this service
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  );
}