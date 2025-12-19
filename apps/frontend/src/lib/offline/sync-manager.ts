/**
 * Sync manager for offline form submissions
 */

import { dbManager } from './indexeddb';

interface SyncOptions {
  apiUrl: string;
  getAuthToken: () => string | null;
  onSyncSuccess?: (count: number) => void;
  onSyncError?: (error: Error) => void;
}

class SyncManager {
  private isSyncing = false;
  private syncInterval: NodeJS.Timeout | null = null;

  /**
   * Sync all unsynced submissions to server
   */
  async syncSubmissions(options: SyncOptions): Promise<{ success: number; failed: number }> {
    if (this.isSyncing) {
      return { success: 0, failed: 0 };
    }

    this.isSyncing = true;

    try {
      const unsynced = await dbManager.getUnsyncedSubmissions();
      let success = 0;
      let failed = 0;

      for (const submission of unsynced) {
        try {
          const response = await fetch(`${options.apiUrl}/forms/submit`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${options.getAuthToken()}`,
            },
            body: JSON.stringify({
              formId: submission.formId,
              assignmentId: submission.assignmentId,
              data: submission.data,
              isOffline: true,
              metadata: submission.metadata,
            }),
          });

          if (response.ok) {
            await dbManager.markAsSynced(submission.id);
            success++;
          } else {
            failed++;
            console.error(`Failed to sync submission ${submission.id}:`, await response.text());
          }
        } catch (error) {
          failed++;
          console.error(`Error syncing submission ${submission.id}:`, error);
        }
      }

      if (options.onSyncSuccess && success > 0) {
        options.onSyncSuccess(success);
      }

      if (options.onSyncError && failed > 0) {
        options.onSyncError(new Error(`Failed to sync ${failed} submissions`));
      }

      return { success, failed };
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * Start automatic sync interval
   */
  startAutoSync(options: SyncOptions, intervalMs: number = 30000): void {
    this.stopAutoSync();

    this.syncInterval = setInterval(() => {
      // Only sync if online
      if (navigator.onLine) {
        this.syncSubmissions(options);
      }
    }, intervalMs);
  }

  /**
   * Stop automatic sync
   */
  stopAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  /**
   * Manual sync trigger
   */
  async manualSync(options: SyncOptions): Promise<{ success: number; failed: number }> {
    if (!navigator.onLine) {
      throw new Error('Cannot sync while offline');
    }

    return this.syncSubmissions(options);
  }
}

export const syncManager = new SyncManager();

