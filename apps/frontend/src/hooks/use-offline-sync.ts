'use client';

import { useState, useEffect, useCallback } from 'react';
import { dbManager } from '@/lib/offline/indexeddb';
import { syncManager } from '@/lib/offline/sync-manager';

interface UseOfflineSyncOptions {
  apiUrl: string;
  getAuthToken: () => string | null;
  autoSyncInterval?: number;
  enableAutoSync?: boolean;
}

export function useOfflineSync(options: UseOfflineSyncOptions) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [unsyncedCount, setUnsyncedCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Update unsynced count
  const updateUnsyncedCount = useCallback(async () => {
    const count = await dbManager.getUnsyncedCount();
    setUnsyncedCount(count);
  }, []);

  // Initial count and periodic updates
  useEffect(() => {
    updateUnsyncedCount();
    const interval = setInterval(updateUnsyncedCount, 5000);
    return () => clearInterval(interval);
  }, [updateUnsyncedCount]);

  // Auto-sync when online
  useEffect(() => {
    if (options.enableAutoSync && isOnline) {
      syncManager.startAutoSync(
        {
          ...options,
          onSyncSuccess: (count) => {
            setLastSyncTime(new Date());
            updateUnsyncedCount();
          },
          onSyncError: (error) => {
            console.error('Sync error:', error);
          },
        },
        options.autoSyncInterval || 30000,
      );
    }

    return () => {
      syncManager.stopAutoSync();
    };
  }, [isOnline, options.enableAutoSync, options.autoSyncInterval, updateUnsyncedCount]);

  // Manual sync function
  const sync = useCallback(async () => {
    if (!isOnline) {
      throw new Error('Cannot sync while offline');
    }

    setIsSyncing(true);
    try {
      const result = await syncManager.manualSync({
        ...options,
        onSyncSuccess: (count) => {
          setLastSyncTime(new Date());
          updateUnsyncedCount();
        },
        onSyncError: (error) => {
          console.error('Sync error:', error);
        },
      });
      return result;
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline, options, updateUnsyncedCount]);

  // Save submission offline
  const saveOffline = useCallback(
    async (submission: {
      formId: string;
      assignmentId?: string;
      data: Record<string, any>;
      metadata?: any;
    }) => {
      const id = await dbManager.saveSubmission(submission);
      await updateUnsyncedCount();
      return id;
    },
    [updateUnsyncedCount],
  );

  return {
    isOnline,
    unsyncedCount,
    isSyncing,
    lastSyncTime,
    sync,
    saveOffline,
    updateUnsyncedCount,
  };
}

