
import type { Metadata } from 'next';
import pool from '@/lib/db';
import ServiceCard from '@/components/ServiceCard';
import SectionTitle from '@/components/SectionTitle';

export const metadata: Metadata = {
  title: 'Motorcycle Services',
};

type Service = {
  id: string;
  name: string;
  description: string | null;
  estimatedPrice: number | string | null;
};

export default async function Services() {
  let services: Service[] = [];

  try {
    const [rows] = await pool.execute(
      `SELECT id, name, description, estimated_price AS estimatedPrice
       FROM services
       WHERE is_active = 1
       ORDER BY created_at DESC`
    );

    services = rows as Service[];
  } catch (error) {
    console.error('Failed to load services:', error);
  }

  const serviceCards = services.map((service) => {
    const serviceName = service.name.toLowerCase();

    let signs =
      'Unusual performance, noises, or changes in motorcycle behaviour.';

    if (serviceName.includes('general')) {
      signs =
        'Reduced performance, unusual noises, or overdue routine maintenance.';
    } else if (serviceName.includes('oil')) {
      signs =
        'Dark oil, low oil level, engine noise, or overdue oil replacement.';
    } else if (serviceName.includes('brake')) {
      signs =
        'Brake squealing, reduced braking response, or a soft brake lever.';
    } else if (serviceName.includes('chain')) {
      signs =
        'Chain noise, excessive slack, dryness, or uneven movement.';
    } else if (serviceName.includes('battery')) {
      signs =
        'Slow starting, dim lights, or difficulty starting the motorcycle.';
    } else if (serviceName.includes('electrical')) {
      signs =
        'Electrical failures, flickering lights, or starting issues.';
    }

    return {
      name: service.name,
      description:
        service.description || '',
      signs,
      estimatedPrice: service.estimatedPrice,
    };
  });

  return (
    <section className="section">
      <div className="container">
        <SectionTitle
          eyebrow="Services"
          title="Motorcycle service and repair in Bengaluru"
        >
          From periodic maintenance and brake work to engine, electrical and
          fuel-system diagnostics. Final scope, parts and timing are confirmed
          after inspection.
        </SectionTitle>

        <div className="grid-auto mt-10">
          {serviceCards.map((service) => (
            <ServiceCard service={service} key={service.name} />
          ))}
        </div>

        {services.length === 0 && (
          <p className="text-center text-gray-500 mt-10">
            No services are currently available. Please contact the workshop
            for assistance.
          </p>
        )}
      </div>
    </section>
  );
}
