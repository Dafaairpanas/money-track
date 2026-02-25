"use client";

import { useEffect, useState } from "react";
import { useSyncStatus } from "@/context/AppProvider";

export default function SyncStatusBar() {
    const { isOnline, isSyncing, pendingCount, syncNow } = useSyncStatus();
    const [showSynced, setShowSynced] = useState(false);
    const [wasSyncing, setWasSyncing] = useState(false);

    // Show "Tersinkron" briefly after sync completes
    useEffect(() => {
        if (wasSyncing && !isSyncing && pendingCount === 0) {
            setShowSynced(true);
            const timer = setTimeout(() => setShowSynced(false), 3000);
            return () => clearTimeout(timer);
        }
        setWasSyncing(isSyncing);
    }, [isSyncing, pendingCount, wasSyncing]);

    // Offline banner
    if (!isOnline) {
        return (
            <div className="bg-red-500 text-white px-4 py-2 flex items-center justify-center text-sm font-medium gap-2 animate-in slide-in-from-top duration-300">
                <span className="material-icons-round text-base">cloud_off</span>
                <span>Offline — Data tersimpan di perangkat ini</span>
                {pendingCount > 0 && (
                    <span className="ml-2 bg-white/20 px-2 py-0.5 rounded-full text-xs font-bold">
                        {pendingCount} tertunda
                    </span>
                )}
            </div>
        );
    }

    // Syncing banner
    if (isSyncing) {
        return (
            <div className="bg-yellow-500 text-white px-4 py-2 flex items-center justify-center text-sm font-medium gap-2 animate-in slide-in-from-top duration-300">
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                <span>
                    Menyinkronkan{pendingCount > 0 ? ` ${pendingCount} item` : ""}...
                </span>
            </div>
        );
    }

    // Pending items (online but not yet synced)
    if (pendingCount > 0) {
        return (
            <button
                onClick={syncNow}
                className="w-full bg-blue-500 text-white px-4 py-2 flex items-center justify-center text-sm font-medium gap-2 hover:bg-blue-600 transition-colors cursor-pointer"
            >
                <span className="material-icons-round text-base">sync</span>
                <span>{pendingCount} item belum tersinkron</span>
                <span className="text-xs opacity-75">— Ketuk untuk sync</span>
            </button>
        );
    }

    // Just synced banner (auto-hide after 3 seconds)
    if (showSynced) {
        return (
            <div className="bg-green-500 text-white px-4 py-2 flex items-center justify-center text-sm font-medium gap-2 animate-in slide-in-from-top duration-300">
                <span className="material-icons-round text-base">cloud_done</span>
                <span>Tersinkron</span>
            </div>
        );
    }

    // All synced, no banner
    return null;
}
