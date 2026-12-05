
'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod/v4';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import { business, brands} from '@/lib/config';

const schema = z.object({
  name: z.string().min(2, 'Enter your full name'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().email('Enter a valid email'),
  contact: z.enum(['Phone', 'WhatsApp', 'Email']),
  manufacturer: z.string().min(2, 'Select or enter the manufacturer'),
  model: z.string().min(2, 'Enter the model'),
  registration: z.string().min(4, 'Enter the registration number'),
  year: z.coerce.number().int().min(1980).max(new Date().getFullYear()),
  fuel: z.enum(['Petrol', 'Electric', 'Other']),
  odometer: z.coerce.number().int().min(0),
  service: z.string().min(2, 'Select a service'),
  issue: z.string().min(10, 'Please describe the issue in at least 10 characters'),
  date: z.string().min(1, 'Choose a preferred date'),
  time: z.string().min(1, 'Choose a time slot'),
  pickup: z.boolean(),
  roadside: z.boolean(),
  privacy: z.literal(true, {
    error: 'Please accept the privacy notice',
  }),
});

type Form = z.output<typeof schema>;

const steps = [
  ['Customer', 'Your contact details'],
  ['Motorcycle', 'Your motorcycle'],
  ['Service', 'What you need'],
  ['Review', 'Check and submit'],
];

type BookingResult = {
  referenceNumber: string;
};

type ServiceOption = {
  id: string;
  name: string;
  description: string | null;
  estimatedPrice: number | string | null;
};

export default function BookingForm() {
  const qs = useSearchParams();
  const pre = qs.get('service') || '';

  const [step, setStep] = useState(0);
  const [done, setDone] = useState<BookingResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [availableServices, setAvailableServices] = useState<ServiceOption[]>([]);
const [servicesLoading, setServicesLoading] = useState(true);
const [servicesError, setServicesError] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');

  const {
    register,
    trigger,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<z.input<typeof schema>, unknown, Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      contact: 'WhatsApp',
      manufacturer: '',
      service: pre,
      pickup: false,
      roadside: false,
      fuel: 'Petrol',
    },
  });

  // Load the logged-in customer's details.
  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch('/api/auth/profile');
        const result = await response.json();

        if (!response.ok) {
          setProfileError(
            result.message || 'Unable to load your account details.'
          );
          return;
        }

        setValue('name', result.customer.name);
        setValue('email', result.customer.email);
        setValue('phone', result.customer.phone);
        setValue('contact', result.customer.preferredContact);
      } catch {
        setProfileError('Unable to load your account details.');
      } finally {
        setProfileLoading(false);
      }
    }

    loadProfile();
  }, [setValue]);

  // Load active services from MySQL through the customer API.
useEffect(() => {
  async function loadServices() {
    try {
      const response = await fetch('/api/services');
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to load services.');
      }

      const fetchedServices: ServiceOption[] = result.services;
      setAvailableServices(fetchedServices);

      // Keep the preselected service only if it is still active.
      if (pre && !fetchedServices.some((service) => service.name === pre)) {
        setValue('service', '');
      }
    } catch (error) {
      console.error('Services loading error:', error);
      setServicesError('Unable to load services. Please refresh and try again.');
    } finally {
      setServicesLoading(false);
    }
  }

  loadServices();
}, [pre, setValue]);

  const today = useMemo(
    () => new Date().toLocaleDateString('en-CA'),
    []
  );

  const groups = [
    ['name', 'phone', 'email', 'contact'],
    ['manufacturer', 'model', 'registration', 'year', 'fuel', 'odometer'],
    ['service', 'issue', 'date', 'time', 'pickup', 'roadside'],
    ['privacy'],
  ];

  // Validate each step and submit the final booking to MySQL.
  async function next() {
    if (step < 3) {
      const ok = await trigger(groups[step] as (keyof Form)[]);

      if (ok) {
        setStep(step + 1);
      }

      return;
    }

    const ok = await trigger();

    if (!ok) return;

    setSaving(true);

    try {
      const v = schema.parse(getValues());

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          manufacturer: v.manufacturer,
          model: v.model,
          registration: v.registration,
          year: v.year,
          fuel: v.fuel,
          odometer: v.odometer,
          service: v.service,
          issue: v.issue,
          date: v.date,
          time: v.time,
          pickup: v.pickup,
          roadside: v.roadside,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.message || 'Unable to submit booking.');
        return;
      }

      setDone({
        referenceNumber: result.booking.referenceNumber,
      });
    } catch (error) {
      console.error('Booking submission error:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  // Show loading while retrieving customer information.
  if (profileLoading) {
    return (
      <div className="card p-8 text-center">
        Loading your account details...
      </div>
    );
  }

  // Show profile loading errors.
  if (profileError) {
    return (
      <div className="card p-8 text-center">
        <p className="text-red-600">{profileError}</p>
        <button
          className="btn btn-light mt-4"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
      </div>
    );
  }

  // Booking success screen.
  if (done) {
    return (
      <div className="card p-8 text-center max-w-2xl mx-auto">
        <div className="eyebrow">Request submitted</div>

        <h2 className="display text-3xl font-bold mt-2">
          Booking reference: {done.referenceNumber}
        </h2>

        <p className="text-gray-600 mt-3">
          Your appointment is <b>pending confirmation</b>.
          The workshop can confirm the date and time after reviewing availability.
        </p>

        <div className="flex flex-wrap justify-center gap-3 mt-7">
          <a className="btn btn-dark" href="/dashboard">
            My Dashboard
          </a>

          <a
            className="btn btn-primary"
            href={`https://wa.me/${business.whatsapp}?text=Booking%20reference%20${done.referenceNumber}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp workshop
          </a>
        </div>
      </div>
    );
  }

  const v = getValues();

  return (
    <div className="grid lg:grid-cols-[260px_1fr] gap-8">

      {/* Booking progress */}
      <div className="card p-5 h-fit">
        {steps.map(([title, description], i) => (
          <div
            key={title}
            className={`p-3 rounded-xl mb-2 ${
              i === step ? 'bg-[#191c20] text-white' : ''
            }`}
          >
            <div className="text-xs font-bold">
              STEP {i + 1}
            </div>

            <div className="font-bold">{title}</div>

            <div
              className={`text-xs mt-1 ${
                i === step ? 'text-gray-300' : 'text-gray-500'
              }`}
            >
              {description}
            </div>
          </div>
        ))}
      </div>

      {/* Booking form */}
      <div className="card p-6 sm:p-8">
        <h2 className="display text-2xl font-bold">
          {steps[step][0]}
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Fields marked by validation messages must be corrected before continuing.
        </p>

        {/* Step 1: Customer details */}
        {step === 0 && (
          <div className="grid sm:grid-cols-2 gap-5 mt-7">
            <Field label="Full name" error={errors.name?.message}>
              <input
                className="field"
                {...register('name')}
                readOnly
              />
            </Field>

            <Field label="Mobile number" error={errors.phone?.message}>
              <input
                className="field"
                inputMode="numeric"
                {...register('phone')}
                readOnly
              />
            </Field>

            <Field label="Email" error={errors.email?.message}>
              <input
                className="field"
                type="email"
                {...register('email')}
                readOnly
              />
            </Field>

            <Field label="Preferred contact" error={errors.contact?.message}>
              <select className="field" {...register('contact')}>
                <option>Phone</option>
                <option>WhatsApp</option>
                <option>Email</option>
              </select>
            </Field>

            <p className="text-xs text-gray-500 sm:col-span-2">
              Your name, email and mobile number are taken from your registered account.
            </p>
          </div>
        )}

        {/* Step 2: Motorcycle details */}
        {step === 1 && (
          <div className="grid sm:grid-cols-2 gap-5 mt-7">
            <Field label="Manufacturer" error={errors.manufacturer?.message}>
              <select className="field" {...register('manufacturer')}>
                <option value="">Select</option>
                {brands.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </Field>

            <Field label="Model" error={errors.model?.message}>
              <input className="field" {...register('model')} />
            </Field>

            <Field label="Registration number" error={errors.registration?.message}>
              <input
                className="field"
                {...register('registration')}
              />
            </Field>

            <Field label="Year of manufacture" error={errors.year?.message}>
              <input
                className="field"
                type="number"
                {...register('year')}
              />
            </Field>

            <Field label="Fuel type" error={errors.fuel?.message}>
              <select className="field" {...register('fuel')}>
                <option>Petrol</option>
                <option>Electric</option>
                <option>Other</option>
              </select>
            </Field>

            <Field label="Odometer (km)" error={errors.odometer?.message}>
              <input
                className="field"
                type="number"
                {...register('odometer')}
              />
            </Field>
          </div>
        )}

        {/* Step 3: Service details */}
        {step === 2 && (
          <div className="grid gap-5 mt-7">
            <Field label="Service category" error={errors.service?.message}>
  <select
    className="field"
    {...register('service')}
    disabled={servicesLoading || !!servicesError}
  >
    <option value="">
      {servicesLoading
        ? 'Loading services...'
        : servicesError
          ? 'Services unavailable'
          : 'Select a service'}
    </option>

    {availableServices.map((service) => (
      <option key={service.id} value={service.name}>
        {service.name}
      </option>
    ))}
  </select>

  {servicesError && (
    <p className="text-sm text-red-600 mt-2">
      {servicesError}
    </p>
  )}
</Field>

            <Field label="Describe the issue / request" error={errors.issue?.message}>
              <textarea
                className="field min-h-28"
                {...register('issue')}
                placeholder="Example: front brake feels soft after recent riding..."
              />
            </Field>

            <div className="grid sm:grid-cols-2 gap-5">
              <Field label="Preferred date" error={errors.date?.message}>
                <input
                  className="field"
                  type="date"
                  min={today}
                  {...register('date')}
                />
              </Field>

              <Field label="Preferred time slot" error={errors.time?.message}>
                <select className="field" {...register('time')}>
                  <option value="">Select</option>
                  <option>9:00 AM–11:00 AM</option>
                  <option>11:00 AM–1:00 PM</option>
                  <option>2:00 PM–4:00 PM</option>
                  <option>4:00 PM–6:00 PM</option>
                </select>
              </Field>
            </div>

            <label className="flex gap-3 items-center">
              <input type="checkbox" {...register('pickup')} />
              Pickup and drop requested (subject to availability)
            </label>

            <label className="flex gap-3 items-center">
              <input type="checkbox" {...register('roadside')} />
              Roadside assistance requested (subject to availability)
            </label>

            <p className="text-xs text-gray-500">
              Optional image upload is not currently available.
            </p>
          </div>
        )}

        {/* Step 4: Review and submit */}
        {step === 3 && (
          <div className="mt-7">
            <div className="grid sm:grid-cols-2 gap-4">
              {Object.entries({
                Name: v.name,
                Phone: v.phone,
                Email: v.email,
                Motorcycle: `${v.manufacturer} ${v.model}`,
                Registration: v.registration.toUpperCase(),
                Service: v.service,
                Date: v.date,
                Time: v.time,
                'Pickup / drop': v.pickup ? 'Requested' : 'No',
                'Roadside assistance': v.roadside ? 'Requested' : 'No',
              }).map(([key, value]) => (
                <div
                  key={key}
                  className="bg-[#f4f3ef] rounded-xl p-4"
                >
                  <div className="text-xs text-gray-500">
                    {key}
                  </div>

                  <div className="font-bold mt-1">
                    {String(value)}
                  </div>
                </div>
              ))}
            </div>

            <label className="flex gap-3 mt-6">
              <input type="checkbox" {...register('privacy')} />

              <span className="text-sm">
                I agree to the{' '}
                <a className="underline" href="/privacy">
                  privacy policy
                </a>{' '}
                and understand this request is pending until confirmed.
              </span>
            </label>

            {errors.privacy && (
              <div className="error">
                {errors.privacy.message}
              </div>
            )}
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex justify-between mt-8">
          <button
            type="button"
            className="btn btn-light"
            disabled={step === 0 || saving}
            onClick={() => setStep((s) => s - 1)}
          >
            Back
          </button>

          <button
            type="button"
            className="btn btn-primary"
            disabled={saving}
            onClick={next}
          >
            {saving
              ? 'Saving...'
              : step === 3
                ? 'Submit request'
                : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}

      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
