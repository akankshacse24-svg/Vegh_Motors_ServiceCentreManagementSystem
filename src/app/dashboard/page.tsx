
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { RowDataPacket } from 'mysql2';
import { getSession } from '@/lib/auth';
import pool from '@/lib/db';

type MotorcycleRow = RowDataPacket & {
  manufacturer: string;
  model: string;
  registrationNumber: string;
  manufactureYear: number;
  fuelType: string;
  odometer: number;
};

type BookingRow = RowDataPacket & {
  referenceNumber: string;
  motorcycleModel: string;
  registrationNumber: string;
  serviceType: string;
  preferredDate: string | Date;
  preferredTime: string;
  status: string;
  estimatedCost: number | null;
  finalCost: number | null;
};

type RoadsideRequestRow = RowDataPacket & {
  id: string;
  location: string;
  issueDescription: string;
  contactPhone: string;
  status: string;
  createdAt: string | Date;
  motorcycleManufacturer: string | null;
  motorcycleModel: string | null;
  registrationNumber: string | null;
};

function formatDate(value: string | Date) {
  const date = new Date(value);

  if (isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatStatus(status: string) {
  return status
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default async function DashboardPage() {
  const customer = await getSession();

  if (!customer) {
    redirect('/login');
  }

  const [motorcycles] = await pool.execute<MotorcycleRow[]>(
    `SELECT
      manufacturer,
      model,
      registration_number AS registrationNumber,
      manufacture_year AS manufactureYear,
      fuel_type AS fuelType,
      odometer
     FROM motorcycles
     WHERE customer_id = ?
     ORDER BY created_at DESC`,
    [customer.customerId]
  );

  const [bookings] = await pool.execute<BookingRow[]>(
    `SELECT
      reference_number AS referenceNumber,
      motorcycle_model AS motorcycleModel,
      registration_number AS registrationNumber,
      service_type AS serviceType,
      preferred_date AS preferredDate,
      preferred_time AS preferredTime,
      status,
      estimated_cost AS estimatedCost,
      final_cost AS finalCost
     FROM bookings
     WHERE customer_id = ?
     ORDER BY created_at DESC`,
    [customer.customerId]
  );

    const [roadsideRequests] = await pool.execute<RoadsideRequestRow[]>(
    `SELECT
      rr.id,
      rr.location,
      rr.issue_description AS issueDescription,
      rr.contact_phone AS contactPhone,
      rr.status,
      rr.created_at AS createdAt,
      m.manufacturer AS motorcycleManufacturer,
      m.model AS motorcycleModel,
      m.registration_number AS registrationNumber
     FROM roadside_requests rr
     LEFT JOIN motorcycles m ON rr.motorcycle_id = m.id
     WHERE rr.customer_id = ?
     ORDER BY rr.created_at DESC`,
    [customer.customerId]
  );

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-white">
      <div className="mx-auto max-w-6xl">

        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">
              Vegh Motors
            </p>
            <h1 className="mt-2 text-3xl font-bold">
              Welcome, {customer.name}
            </h1>
            <p className="mt-2 text-slate-400">
              Manage your motorcycles and service requests.
            </p>
          </div>

          <form action="/api/auth/logout" method="POST">
            <button
              type="submit"
              className="rounded-lg border border-slate-700 px-5 py-2 text-sm hover:bg-slate-800"
            >
              Logout
            </button>
          </form>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">My Motorcycles</p>
            <p className="mt-2 text-3xl font-bold">{motorcycles.length}</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Total Bookings</p>
            <p className="mt-2 text-3xl font-bold">{bookings.length}</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Email Address</p>
            <p className="mt-2 break-all text-sm font-medium">{customer.email}</p>
          </div>
        </div>

        <section className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">My Motorcycles</h2>
            <Link
              href="/book"
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
            >
              Book a Service
            </Link>
          </div>

          {motorcycles.length === 0 ? (
            <p className="text-slate-400">
              You have not added a motorcycle yet. Your motorcycle will appear
              here after your first service booking.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {motorcycles.map((motorcycle, index) => (
                <div
                  key={`${motorcycle.registrationNumber}-${index}`}
                  className="rounded-lg border border-slate-700 p-5"
                >
                  <h3 className="text-lg font-semibold">
                    {motorcycle.manufacturer} {motorcycle.model}
                  </h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Registration: {motorcycle.registrationNumber}
                  </p>
                  <p className="text-sm text-slate-400">
                    Year: {motorcycle.manufactureYear}
                  </p>
                  <p className="text-sm text-slate-400">
                    Fuel: {motorcycle.fuelType}
                  </p>
                  <p className="text-sm text-slate-400">
                    Odometer: {motorcycle.odometer} km
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-5 text-xl font-bold">My Booking History</h2>

          {bookings.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-700 p-8 text-center">
              <p className="text-slate-300">No bookings found.</p>
              <p className="mt-2 text-sm text-slate-400">
                Your service requests will appear here after you book.
              </p>
              <Link
                href="/book"
                className="mt-5 inline-block rounded-lg bg-amber-500 px-5 py-2 font-semibold text-black hover:bg-amber-400"
              >
                Book Your First Service
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div
                  key={booking.referenceNumber}
                  className="rounded-lg border border-slate-700 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-amber-400">
                        {booking.referenceNumber}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold">
                        {booking.serviceType}
                      </h3>
                    </div>

                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-amber-300">
                      {formatStatus(booking.status)}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-2 text-sm text-slate-400 sm:grid-cols-2">
                    <p>Motorcycle: {booking.motorcycleModel}</p>
                    <p>Registration: {booking.registrationNumber}</p>
                    <p>Preferred date: {formatDate(booking.preferredDate)}</p>
                    <p>Preferred time: {booking.preferredTime}</p>

                    {booking.estimatedCost !== null && (
                      <p>
                        Estimated cost: ₹
                        {Number(booking.estimatedCost).toLocaleString('en-IN')}
                      </p>
                    )}

                    {booking.finalCost !== null && (
                      <p>
                        Final cost: ₹
                        {Number(booking.finalCost).toLocaleString('en-IN')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

                <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">
              My Roadside Assistance Requests
            </h2>

            <Link
              href="/roadside"
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
            >
              Request Assistance
            </Link>
          </div>

          {roadsideRequests.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-700 p-8 text-center">
              <p className="text-slate-300">
                No roadside assistance requests found.
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Any roadside assistance requests you submit will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {roadsideRequests.map((request) => (
                <div
                  key={request.id}
                  className="rounded-lg border border-slate-700 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-amber-400">
                        Request ID: {request.id}
                      </p>
                      <h3 className="mt-1 text-lg font-semibold">
                        Roadside Assistance
                      </h3>
                    </div>

                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-amber-300">
                      {formatStatus(request.status)}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-2 text-sm text-slate-400 sm:grid-cols-2">
                    <p>
                      Motorcycle:{' '}
                      {request.motorcycleManufacturer && request.motorcycleModel
                        ? `${request.motorcycleManufacturer} ${request.motorcycleModel}`
                        : 'Not specified'}
                    </p>

                    <p>
                      Registration: {request.registrationNumber || 'Not specified'}
                    </p>

                    <p>Location: {request.location}</p>
                    <p>Contact number: {request.contactPhone}</p>
                    <p>
                      Submitted on: {formatDate(request.createdAt)}
                    </p>
                  </div>

                  <div className="mt-4 rounded-lg bg-slate-800/70 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Issue Description
                    </p>
                    <p className="mt-2 text-sm text-slate-200">
                      {request.issueDescription}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
