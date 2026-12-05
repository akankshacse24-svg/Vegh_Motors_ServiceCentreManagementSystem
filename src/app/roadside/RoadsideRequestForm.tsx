
'use client';

import { useEffect, useState, type FormEvent } from 'react';

type Motorcycle = {
  id: string;
  manufacturer: string;
  model: string;
  registrationNumber: string;
};

export default function RoadsideRequestForm() {
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [motorcycleId, setMotorcycleId] = useState('');
  const [location, setLocation] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadDetails() {
      try {
        const response = await fetch('/api/roadside');
        const data = await response.json();

        if (!response.ok) {
          setError(data.message || 'Unable to load your details.');
          return;
        }

        setMotorcycles(data.motorcycles || []);
        setContactPhone(data.phone || '');
      } catch {
        setError('Unable to connect to the server.');
      } finally {
        setLoading(false);
      }
    }

    loadDetails();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (
      location.trim().length < 5 ||
      issueDescription.trim().length < 10 ||
      !/^[6-9]\d{9}$/.test(contactPhone.trim())
    ) {
      setError('Please enter valid location, problem description and mobile number.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/roadside', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          motorcycleId,
          location,
          issueDescription,
          contactPhone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Unable to submit your request.');
        return;
      }

      setSuccess(
        `Your roadside request has been submitted successfully. Request ID: ${data.request.id}`
      );

      setMotorcycleId('');
      setLocation('');
      setIssueDescription('');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="card p-7">
        <p className="text-gray-600">Loading your details...</p>
      </div>
    );
  }

  return (
    <div className="card p-7">
      <h2 className="display text-2xl font-bold">
        Request roadside help
      </h2>

      <p className="text-sm text-gray-600 mt-2">
        Submit your motorcycle breakdown details and our workshop will
        contact you to confirm assistance availability.
      </p>

      {error && (
        <div className="mt-5 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
          {error.toLowerCase().includes('log in') && (
            <a href="/login" className="font-semibold underline ml-1">
              Login here
            </a>
          )}
        </div>
      )}

      {success && (
        <div className="mt-5 rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-800">
          <p className="font-semibold">Request received!</p>
          <p className="mt-1">{success}</p>
          <p className="mt-2">
            Our workshop will contact you after reviewing your request.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-5 mt-6">
        <div>
          <label className="block text-sm font-semibold mb-2">
            Select your motorcycle
          </label>

          <select
            value={motorcycleId}
            onChange={(e) => setMotorcycleId(e.target.value)}
            className="input w-full"
          >
            <option value="">No registered motorcycle / Not listed</option>

            {motorcycles.map((motorcycle) => (
              <option key={motorcycle.id} value={motorcycle.id}>
                {motorcycle.manufacturer} {motorcycle.model} -{' '}
                {motorcycle.registrationNumber}
              </option>
            ))}
          </select>

          {motorcycles.length === 0 && (
            <p className="text-xs text-gray-500 mt-2">
              You have no registered motorcycles. You can still submit a request.
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">
            Breakdown location *
          </label>

          <textarea
            required
            minLength={5}
            maxLength={1000}
            rows={3}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Enter your area, street, landmark or nearby location"
            className="input w-full"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">
            Describe the problem *
          </label>

          <textarea
            required
            minLength={10}
            maxLength={5000}
            rows={4}
            value={issueDescription}
            onChange={(e) => setIssueDescription(e.target.value)}
            placeholder="Example: Motorcycle is not starting, tyre puncture, battery issue..."
            className="input w-full"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">
            Contact mobile number *
          </label>

          <input
            required
            type="tel"
            maxLength={10}
            value={contactPhone}
            onChange={(e) =>
              setContactPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
            }
            placeholder="10-digit mobile number"
            className="input w-full"
          />

          <p className="text-xs text-gray-500 mt-1">
            Your registered number is filled in automatically. You can edit it if needed.
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary w-full disabled:opacity-60"
        >
          {submitting ? 'Submitting request...' : 'Submit roadside request'}
        </button>
      </form>

      <p className="text-xs text-gray-500 mt-4 leading-5">
        Submitting a request does not guarantee immediate dispatch.
        Assistance is subject to technician availability, distance and
        the nature of the problem.
      </p>
    </div>
  );
}
