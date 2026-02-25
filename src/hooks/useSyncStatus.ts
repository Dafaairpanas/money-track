"use client";

import { useLiveQuery } from "dexie-react-hooks";
import db from "@/lib/db";
import { useOnlineStatus } from "./useOnlineStatus";
import { processQueue, syncFromCloud } from "@/services/syncService";
import { useEffect, useState, useCallback } from "react";

/**
 * Hook: Sync status indicator + auto-sync when online
 */
export function useSyncStatus() {
    const isOnline = useOnlineStatus();
    const pendingCount = useLiveQuery(() => db.syncQueue.count()) ?? 0;
    const [isSyncing, setIsSyncing] = useState(false);
    const [lastSyncResult, setLastSyncResult] = useState<{
        success: number;
        failed: number;
    } | null>(null);
    const [lastErrorTime, setLastErrorTime] = useState<number>(0);

    const sync = useCallback(async () => {
        // Cooldown: 10 seconds after an error
        const now = Date.now();
        if (isSyncing || pendingCount === 0 || (now - lastErrorTime < 10000)) return;

        setIsSyncing(true);

        // Final safety: force reset isSyncing after 60s
        const safetyCatcher = setTimeout(() => setIsSyncing(false), 60000);

        try {
            const result = await processQueue();
            await syncFromCloud();
            setLastSyncResult(result);
            if (result.failed > 0) {
                setLastErrorTime(Date.now());
            } else {
                setLastErrorTime(0); // Reset cooldown on full success
            }
        } catch (err) {
            console.error("Sync hook error:", err);
            setLastErrorTime(Date.now());
        } finally {
            clearTimeout(safetyCatcher);
            setIsSyncing(false);
        }
    }, [isSyncing, pendingCount, lastErrorTime]);

    // Auto-sync effect
    useEffect(() => {
        if (isOnline && pendingCount > 0 && !isSyncing && (Date.now() - lastErrorTime > 10000)) {
            const timer = setTimeout(() => sync(), 1000); // 1s buffer
            return () => clearTimeout(timer);
        }
    }, [isOnline, pendingCount, isSyncing, sync, lastErrorTime]);

    const isCooldown = Date.now() - lastErrorTime < 10000;

    const statusText = isSyncing
        ? "Menyinkronkan..."
        : isCooldown && pendingCount > 0
            ? "Gagal (Mencoba lagi...)"
            : !isOnline
                ? "Offline"
                : pendingCount > 0
                    ? `${pendingCount} tertunda`
                    : "Terhubung";

    const statusColor = isSyncing
        ? "blue"
        : isCooldown && pendingCount > 0
            ? "red"
            : !isOnline
                ? "red"
                : pendingCount > 0
                    ? "yellow"
                    : "green";

    return {
        isOnline,
        isSyncing,
        pendingCount,
        lastSyncResult,
        statusText,
        statusColor,
        isCooldown,
        sync,
    };
}
