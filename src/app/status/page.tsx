'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';

type Booking = {
  referenceNumber: string;
  manufacturer: string;
  motorcycleModel: string;
  serviceType: string;
  preferredDate: string;
  preferredTime: string;
  status: string;
};

const statusLabels: Record<string, string> = {
  REQUEST_RECEIVED: 'Request received',
  APPOINTMENT_CONFIRMED: 'Appointment confirmed',
  INSPECTION_IN_PROGRESS: 'Inspection in progress',
  ESTIMATE_SHARED: 'Estimate shared',
  WORK_IN_PROGRESS: 'Work in progress',
  READY_FOR_DELIVERY: 'Ready for delivery',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export default function Status() {
  const [ref, setRef] = useState('');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<Booking | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function find() {
    setSearched(true);
    setResult(null);
    setError('');

    if (!ref.trim() || !/^[6-9]\d{9}$/.test(phone.trim())) {
      setError('Enter a valid booking reference and 10-digit mobile number.');
      return;
    }

    setLoading(true);

    try {
      const params = new URLSearchParams({
        reference: ref.trim(),
        phone: phone.trim(),
      });

      const response = await fetch(`/api/bookings?${params.toString()}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || 'No matching booking was found.');
        return;
      }

      setResult(data.booking);
    } catch {
      setError('Unable to retrieve booking details. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="section">
      <div className="container max-w-3xl">
        <div className="eyebrow">Booking status</div>

        <h1 className="display text-4xl font-bold mt-2">
          Track your service request
        </h1>

        <p className="text-gray-600 mt-3">
          Enter the booking reference and registered mobile number used
          during booking.
        </p>

        <div className="card p-6 mt-8 grid sm:grid-cols-[1fr_1fr_auto] gap-4 items-end">
          <div>
            <label className="label">Booking reference</label>
            <input
              className="field"
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="VM-2026-ABCDE"
            />
          </div>

          <div>
            <label className="label">Registered mobile</label>
            <input
              className="field"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit number"
              inputMode="numeric"
              maxLength={10}
            />
          </div>

          <button
            className="btn btn-primary"
            onClick={find}
            disabled={loading}
          >
            <Search size={17} />
            {loading ? 'Checking...' : 'Check'}
          </button>
        </div>

        {error && (
          <div className="card p-6 mt-5 text-sm text-red-600" role="alert">
            {error}
          </div>
        )}

        {result && (
          <div className="card p-7 mt-5">
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <div className="text-xs text-gray-500">Reference</div>
                <div className="display text-xl font-bold">
                  {result.referenceNumber}
                </div>
              </div>

              <span className="status">
                {statusLabels[result.status] || result.status}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mt-7">
              <Info
                t="Motorcycle"
                v={`${result.manufacturer} ${result.motorcycleModel}`}
              />

              <Info t="Service" v={result.serviceType} />

              <Info t="Preferred date" v={result.preferredDate} />

              <Info t="Preferred time" v={result.preferredTime} />
            </div>

            <p className="text-xs text-gray-500 mt-7">
              This booking status is retrieved directly from the workshop
              database.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function Info({ t, v }: { t: string; v: string }) {
  return (
    <div className="bg-[#f4f3ef] rounded-xl p-4">
      <div className="text-xs text-gray-500">{t}</div>
      <div className="font-bold mt-1">{v}</div>
    </div>
  );
}
