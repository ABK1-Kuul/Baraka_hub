'use client';

import { Link } from '@/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from '@/navigation';
import { useEffect } from 'react';

const subscriptionTiers = [
  {
    tier: 'FREE',
    price: 0,
    period: '',
    description: 'Basic access to community features',
    features: [
      'Community read access',
      'Basic features',
      'Limited content access',
    ],
    popular: false,
  },
  {
    tier: 'STANDARD',
    price: 99,
    period: 'month',
    description: 'Full access to all community features',
    features: [
      'Full access',
      'Community write access',
      'Events access',
      'Priority support',
    ],
    popular: true,
  },
  {
    tier: 'PREMIUM',
    price: 199,
    period: 'month',
    description: 'Premium features with priority support',
    features: [
      'All Standard features',
      'Priority support',
      'Form access',
      'Advanced features',
    ],
    popular: false,
  },
  {
    tier: 'LIFETIME',
    price: 2999,
    period: 'one-time',
    description: 'Lifetime access with all features',
    features: [
      'All Premium features',
      'Lifetime access',
      'No renewals',
      'Exclusive content',
    ],
    popular: false,
  },
];

export default function SubscriptionPage() {
  const { isAuthenticated, subscription } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Redirect to login if not authenticated
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return null; // Will redirect
  }

  const handleSubscribe = async (tier: string) => {
    if (tier === 'FREE') {
      return;
    }

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

      if (!token) {
        router.push('/login');
        return;
      }

      const response = await fetch(`${API_URL}/subscriptions/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ tier }),
      });

      if (response.ok) {
        // Refresh user data
        window.location.reload();
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to subscribe. Please try again.');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      alert('An error occurred. Please try again.');
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-accent mb-4">Choose Your Plan</h1>
        <p className="text-lg text-foreground/80 max-w-2xl mx-auto">
          Join Baraka Hub and become part of the Ethiopian Muslim community. Select a subscription plan that works for you.
        </p>
        {subscription && (
          <p className="text-sm text-foreground/60 mt-2">
            Current plan: <span className="font-semibold">{subscription.tier}</span>
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {subscriptionTiers.map((plan) => {
          const isCurrentPlan = subscription?.tier === plan.tier;
          return (
            <Card
              key={plan.tier}
              className={`relative flex flex-col ${
                plan.popular
                  ? 'border-2 border-amber-500 shadow-lg scale-105'
                  : 'border-amber-300'
              } ${isCurrentPlan ? 'ring-2 ring-primary' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-amber-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </span>
                </div>
              )}
              {isCurrentPlan && (
                <div className="absolute -top-4 right-4">
                  <span className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-semibold">
                    Current
                  </span>
                </div>
              )}
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl font-bold text-accent">{plan.tier}</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-amber-600">{plan.price}</span>
                  {plan.price > 0 && (
                    <span className="text-foreground/70 ml-2">
                      ETB / {plan.period}
                    </span>
                  )}
                </div>
                <CardDescription className="mt-2">{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-foreground/80">{feature}</span>
                    </li>
                  ))}
                </ul>
                {isCurrentPlan ? (
                  <Button disabled className="w-full bg-gray-400 cursor-not-allowed">
                    Current Plan
                  </Button>
                ) : (
                  <Button
                    onClick={() => handleSubscribe(plan.tier)}
                    className={`w-full ${
                      plan.popular
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-accent hover:bg-accent/90'
                    }`}
                  >
                    {plan.tier === 'FREE' ? 'Get Started' : 'Subscribe'}
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-12 text-center">
        <p className="text-foreground/70 mb-4">
          All subscriptions include access to our community platform, events, and educational resources.
        </p>
        <Button asChild variant="outline">
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    </div>
  );
}

