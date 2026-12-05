
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    preferredContact: 'WhatsApp',
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || 'Registration failed.');
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setMessage('Unable to connect. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="section">
      <div className="container max-w-xl">
        <div className="card p-7 sm:p-10">
          <div className="eyebrow">Vegh Motors</div>

          <h1 className="display text-3xl font-bold mt-2">
            Create your account
          </h1>

          <p className="text-gray-600 mt-2">
            Register to book services and manage your motorcycles.
          </p>

          <form onSubmit={handleSubmit} className="grid gap-5 mt-8">
            <div>
              <label className="label">Full name</label>
              <input
                className="field"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={100}
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="label">Email address</label>
              <input
                className="field"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                maxLength={150}
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="label">Mobile number</label>
              <input
                className="field"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
                maxLength={10}
                inputMode="numeric"
                pattern="[6-9][0-9]{9}"
                placeholder="10-digit mobile number"
              />
            </div>

            <div>
              <label className="label">Password</label>
              <input
                className="field"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={8}
                maxLength={72}
                placeholder="Minimum 8 characters"
              />
            </div>

            <div>
              <label className="label">Preferred contact method</label>
              <select
                className="field"
                name="preferredContact"
                value={form.preferredContact}
                onChange={handleChange}
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Phone">Phone</option>
                <option value="Email">Email</option>
              </select>
            </div>

            {message && (
              <p className="text-red-600 text-sm" role="alert">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="font-bold underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
