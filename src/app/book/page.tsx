
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import BookingForm from '@/components/BookingForm';
import { getSession } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Book a Service',
};

export default async function Book() {
  const customer = await getSession();

  // Only logged-in customers can access booking.
  if (!customer) {
    redirect('/login');
  }

  return (
    <section className="section">
      <div className="container">
        <div className="max-w-3xl mb-9">
          <div className="eyebrow">Online booking</div>

          <h1 className="display text-4xl sm:text-5xl font-bold mt-2">
            Book a motorcycle service
          </h1>

          <p className="text-gray-600 mt-3">
            Submit a service request in a few steps.
            Your booking will be pending until the workshop
            confirms the appointment.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="card p-8">
              Loading booking form…
            </div>
          }
        >
          <BookingForm />
        </Suspense>
      </div>
    </section>
  );
}
