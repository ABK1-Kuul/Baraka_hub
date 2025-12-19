'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/contexts/auth-context';
import { setAuthTokens, setUser, type AuthResponse } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, login, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState(
    searchParams?.get('from') === '/subscription'
      ? 'Please sign in to manage your subscription.'
      : '',
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && isAuthenticated) {
      const destination = user?.role?.name === 'ADMIN' ? '/admin' : '/profile';
      router.replace(destination);
    }
  }, [isAuthLoading, isAuthenticated, user?.role?.name, router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setInfo('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
      });

      const data = (await response.json()) as AuthResponse & {
        needsSubscriptionPrompt?: boolean;
        subscription?: AuthResponse['subscription'];
      };

      if (!response.ok) {
        throw new Error(data?.message || 'Invalid credentials');
      }

      setAuthTokens(data.accessToken, data.refreshToken);
      setUser(data.user);
      login(data);

      const destination = data.user?.role?.name === 'ADMIN' ? '/admin' : '/profile';
      router.replace(destination);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-amber-100 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-center mb-2 text-amber-900">Welcome Back</h1>
          <p className="text-center text-foreground/70 mb-8">Sign in to manage your account</p>

          {info && (
            <Alert className="mb-4">
              <AlertDescription>{info}</AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+251912345678"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                required
                disabled={isSubmitting}
                pattern="^\+?[1-9]\d{1,14}$"
              />
              <p className="text-xs text-foreground/60">Enter your registered phone number</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-700"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-foreground/70">Don't have an account? </span>
            <Link href="/signup" className="text-amber-600 hover:text-amber-700 font-medium">
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}


