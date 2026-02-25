"use client";

import { useEffect, useState, useCallback, useRef, createContext, useContext } from "react";
import { seedDatabase } from "@/lib/db";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

// ============================================
// Sync Context - Shared sync state
// ============================================

interface SyncContextType {
    isOnline: boolean;
    isSyncing: boolean;
    pendingCount: number;
    lastSyncedAt: number | null;
    syncNow: () => Promise<void>;
}

const SyncContext = createContext<SyncContextType>({
    isOnline: true,
    isSyncing: false,
    pendingCount: 0,
    lastSyncedAt: null,
    syncNow: async () => { },
});

export const useSyncStatus = () => useContext(SyncContext);

/**
 * AppProvider - Initializes database + auto-sync engine
 */
export default function AppProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isReady, setIsReady] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [pendingCount, setPendingCount] = useState(0);
    const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
    const isOnline = useOnlineStatus();
    const syncLock = useRef(false);

    // Initialize database
    useEffect(() => {
        async function init() {
            try {
                await seedDatabase();
            } catch (err) {
                console.error("Failed to seed database:", err);
            } finally {
                setIsReady(true);
            }
        }
        init();
    }, []);

    // Core sync function — lazy import to avoid hydration issues
    const syncNow = useCallback(async () => {
        if (syncLock.current) return;
        syncLock.current = true;
        setIsSyncing(true);

        try {
            // Dynamic import to avoid SSR/hydration issues
            const { auth } = await import("@/lib/firebase");
            if (!auth.currentUser) {
                setIsSyncing(false);
                syncLock.current = false;
                return;
            }

            const { processQueue, syncFromCloud, getPendingCount } = await import("@/services/syncService");

            // 1. Push pending local → cloud
            const result = await processQueue();
            if (result.success > 0) {
                console.log(`✅ Synced ${result.success} items to cloud`);
            }

            // 2. Pull cloud → local
            await syncFromCloud();

            // 3. Update state
            setLastSyncedAt(Date.now());
            const remaining = await getPendingCount();
            setPendingCount(remaining);
        } catch (error) {
            console.error("Sync error:", error);
        } finally {
            setIsSyncing(false);
            syncLock.current = false;
        }
    }, []);

    // Auto-sync when coming back online
    useEffect(() => {
        if (isOnline && isReady) {
            // Delay to ensure hydration is complete
            const timer = setTimeout(() => {
                syncNow();
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [isOnline, isReady, syncNow]);

    // Periodic sync every 30 seconds while online
    useEffect(() => {
        if (!isOnline || !isReady) return;

        const interval = setInterval(async () => {
            try {
                const { getPendingCount } = await import("@/services/syncService");
                const count = await getPendingCount();
                setPendingCount(count);

                // Only do full sync if there are pending items or every 2 minutes
                if (count > 0 || (lastSyncedAt && Date.now() - lastSyncedAt > 120000)) {
                    syncNow();
                }
            } catch (error) {
                console.error("Periodic sync check error:", error);
            }
        }, 30000);

        return () => clearInterval(interval);
    }, [isOnline, isReady, syncNow, lastSyncedAt]);

    // Update pending count periodically
    useEffect(() => {
        if (!isReady) return;

        const checkPending = async () => {
            try {
                const { getPendingCount } = await import("@/services/syncService");
                const count = await getPendingCount();
                setPendingCount(count);
            } catch {
                // Silently ignore - sync service may not be ready
            }
        };

        const interval = setInterval(checkPending, 5000);
        checkPending();

        return () => clearInterval(interval);
    }, [isReady]);

    if (!isReady) {
        return (
            <div className="flex h-screen items-center justify-center bg-background-light dark:bg-background-dark">
                <div className="text-center">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-text-sub-light dark:text-text-sub-dark text-sm">
                        Memuat MyUwang...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <SyncContext.Provider
            value={{
                isOnline,
                isSyncing,
                pendingCount,
                lastSyncedAt,
                syncNow,
            }}
        >
            {children}
        </SyncContext.Provider>
    );
}
