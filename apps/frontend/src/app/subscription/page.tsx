"use client";

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';

const subscriptionTiers = [
  {
    tier: 'FREE',
    price: 0,
    period: '',
    description: 'Basic access to community features',
    features: ['Community read access', 'Basic features', 'Limited content access'],
    popular: false,
  },
  {
    tier: 'STANDARD',
    price: 99,
    period: 'month',
    description: 'Full access to all community features',
    features: ['Full access', 'Community write access', 'Events access', 'Priority support'],
    popular: true,
  },
  {
    tier: 'PREMIUM',
    price: 199,
    period: 'month',
    description: 'Premium features with priority support',
    features: ['All Standard features', 'Priority support', 'Form access', 'Advanced features'],
    popular: false,
  },
  {
    tier: 'LIFETIME',
    price: 2999,
    period: 'one-time',
    description: 'Lifetime access with all features',
    features: ['All Premium features', 'Lifetime access', 'No renewals', 'Exclusive content'],
    popular: false,
  },
];

export default function SubscriptionPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login?from=/subscription');
    }
  }, [isLoading, isAuthenticated, router]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-amber-900 mb-4">Choose Your Plan</h1>
        <p className="text-lg text-foreground/80 max-w-2xl mx-auto">
          Unlock premium community experiences. Pick a plan that works best for you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
        {subscriptionTiers.map((plan) => (
          <Card
            key={plan.tier}
            className={`relative flex flex-col ${
              plan.popular ? 'border-2 border-amber-500 shadow-lg scale-105' : 'border-amber-200'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 inset-x-0 flex justify-center">
                <span className="bg-amber-600 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-md">
                  Most Popular
                </span>
              </div>
            )}
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl font-bold text-amber-900">{plan.tier}</CardTitle>
              <div className="mt-4">
                <span className="text-4xl font-bold text-amber-600">{plan.price}</span>
                {plan.price > 0 && (
                  <span className="text-foreground/70 ml-2">ETB / {plan.period}</span>
                )}
              </div>
              <CardDescription className="mt-2">{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground/80">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                className={`w-full ${plan.popular ? 'bg-amber-600 hover:bg-amber-700' : ''}`}
                onClick={() => router.push('/subscription')}
                disabled={!isAuthenticated}
              >
                {plan.tier === 'FREE' ? 'Current Plan' : 'Upgrade'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-12 text-center">
        <p className="text-foreground/70 mb-4">
          All subscriptions include community access, events, and educational resources.
        </p>
        <Button asChild variant="outline">
          <Link href="/profile">Back to Profile</Link>
        </Button>
      </div>
    </div>
  );
}


