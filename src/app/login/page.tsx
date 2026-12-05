
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || 'Login failed.');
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
      <div className="container max-w-lg">
        <div className="card p-7 sm:p-10">
          <div className="eyebrow">Welcome back</div>

          <h1 className="display text-3xl font-bold mt-2">
            Customer login
          </h1>

          <p className="text-gray-600 mt-2">
            Login to manage your motorcycles and service bookings.
          </p>

          <form onSubmit={handleSubmit} className="grid gap-5 mt-8">
            <div>
              <label className="label">Email address</label>
              <input
                className="field"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                maxLength={150}
                placeholder="Enter your registered email"
              />
            </div>

            <div>
              <label className="label">Password</label>
              <input
                className="field"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                maxLength={72}
                placeholder="Enter your password"
              />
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
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Don't have an account?{' '}
            <Link href="/register" className="font-bold underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
