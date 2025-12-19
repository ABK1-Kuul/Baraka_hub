'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from '@/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/auth-context';
import { setAuthTokens, setUser, type AuthResponse } from '@/lib/auth';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login: setAuth, isAuthenticated, user } = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [authResponse, setAuthResponse] = useState<AuthResponse | null>(null);

  useEffect(() => {
    // Check if user just registered
    if (searchParams?.get('registered') === 'true') {
      setSuccess('Account created successfully! Please sign in.');
    }

    // If already authenticated, redirect appropriately
    if (isAuthenticated) {
      const destination = user?.role?.name === 'ADMIN' ? '/admin' : '/profile';
      router.push(destination);
    }
  }, [router, searchParams, isAuthenticated, user?.role?.name]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone, password }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Login failed' }));
        throw new Error(errorData.message || 'Invalid credentials');
      }

      const data: AuthResponse = await response.json();

      // Store tokens and user immediately
      setAuthTokens(data.accessToken, data.refreshToken);
      setUser(data.user);
      
      // Update auth context - this will trigger header update
      setAuth(data);
      
      // Force a small delay to ensure state is updated
      await new Promise(resolve => setTimeout(resolve, 100));

      const isAdmin = data.user?.role?.name?.toUpperCase() === 'ADMIN';
      if (isAdmin) {
        router.push('/admin');
        return;
      }

      // Check if user needs subscription prompt
      if (data.needsSubscriptionPrompt) {
        setAuthResponse(data);
        setShowSubscriptionModal(true);
      } else {
        router.push('/profile');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubscriptionModalClose = (goToSubscription: boolean) => {
    setShowSubscriptionModal(false);
    if (goToSubscription) {
      router.push('/subscription');
    } else {
      // Redirect to profile page
      router.push('/profile');
    }
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-amber-100 px-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h1 className="text-3xl font-bold text-center mb-2 text-amber-900">Welcome Back</h1>
            <p className="text-center text-foreground/70 mb-8">Sign in to your account</p>

            {success && (
              <Alert className="mb-4 bg-green-50 border-green-200">
                <AlertDescription className="text-green-700 text-sm">
                  {success}
                </AlertDescription>
              </Alert>
            )}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+251912345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  disabled={isLoading}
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
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-amber-600 hover:bg-amber-700"
                disabled={isLoading}
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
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

      {/* Subscription Prompt Modal */}
      <Dialog open={showSubscriptionModal} onOpenChange={() => handleSubscriptionModalClose(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-accent">Welcome to Baraka Hub!</DialogTitle>
            <DialogDescription className="text-base pt-2">
              You're currently on the FREE plan. Upgrade to unlock all features and support the community.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-foreground/80 mb-4">
              As a new member, you can choose from our subscription plans to get full access to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-sm text-foreground/70 mb-4">
              <li>Full community access</li>
              <li>Events and educational content</li>
              <li>Priority support</li>
              <li>Advanced features</li>
            </ul>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => handleSubscriptionModalClose(false)}
              className="w-full sm:w-auto"
            >
              Maybe Later
            </Button>
            <Button
              onClick={() => handleSubscriptionModalClose(true)}
              className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700"
            >
              View Plans
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

