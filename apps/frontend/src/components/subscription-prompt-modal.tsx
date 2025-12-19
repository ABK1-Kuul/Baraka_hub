'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

interface SubscriptionPromptModalProps {
  open: boolean;
  onClose: (goToSubscription: boolean) => void;
}

export function SubscriptionPromptModal({ open, onClose }: SubscriptionPromptModalProps) {
  const router = useRouter();

  const handleViewPlans = () => {
    onClose(true);
    router.push('/subscription');
  };

  const handleMaybeLater = () => {
    onClose(false);
  };

  return (
    <Dialog open={open} onOpenChange={() => handleMaybeLater()}>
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
            onClick={handleMaybeLater}
            className="w-full sm:w-auto"
          >
            Maybe Later
          </Button>
          <Button
            onClick={handleViewPlans}
            className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700"
          >
            View Plans
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


