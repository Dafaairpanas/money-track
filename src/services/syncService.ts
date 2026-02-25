import { db as firestore, auth } from "@/lib/firebase";
import { doc, setDoc, deleteDoc, writeBatch, QueryDocumentSnapshot, collection, getDocs } from "firebase/firestore";
import db from "@/lib/db";
import type { SyncQueueItem } from "@/lib/types";

// ============================================
// Sync Service - Queue Management
// ============================================

/**
 * Get all pending sync items
 */
export async function getPendingItems(): Promise<SyncQueueItem[]> {
    return db.syncQueue.orderBy("createdAt").toArray();
}

/**
 * Get count of pending sync items
 */
export async function getPendingCount(): Promise<number> {
    return db.syncQueue.count();
}

// Helper for Firestore timeout
const withTimeout = (promise: Promise<any>, timeoutMs: number) => {
    return Promise.race([
        promise,
        new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Firestore timeout")), timeoutMs)
        ),
    ]);
};

/**
 * Process the sync queue - push all pending items to server
 */
export async function processQueue(): Promise<{
    success: number;
    failed: number;
}> {
    if (!auth.currentUser) {
        return { success: 0, failed: 0 };
    }

    const items = await getPendingItems();
    if (items.length === 0) return { success: 0, failed: 0 };

    const uid = auth.currentUser.uid;
    let success = 0;
    let failed = 0;

    // Process items one by one to ensure order and error isolation
    for (const item of items) {
        try {
            const docRef = doc(firestore, "users", uid, item.table, item.recordId);

            if (item.action === "delete") {
                await withTimeout(deleteDoc(docRef), 15000);
            } else {
                const table = db.table(item.table);
                const record = await table.get(item.recordId);

                if (record) {
                    // eslint-disable-next-line @typescript-eslint/no-unused-vars
                    const { syncStatus, ...dataToSync } = record;
                    await withTimeout(setDoc(docRef, dataToSync, { merge: true }), 15000);
                }
            }

            if (item.action !== "delete") {
                const table = db.table(item.table);
                await table.update(item.recordId, { syncStatus: "synced" });
            }

            await db.syncQueue.delete(item.id);
            success++;

        } catch (error: any) {
            console.error(`Sync failed for [${item.table}] item ${item.recordId}:`, error.message || error);
            await db.syncQueue.update(item.id, { retryCount: (item.retryCount || 0) + 1 });
            if ((item.retryCount || 0) >= 2 && item.action !== "delete") {
                const table = db.table(item.table);
                await table.update(item.recordId, { syncStatus: "error" });
            }
            failed++;
        }
    }
    return { success, failed };
}

/**
 * Retry all failed items
 */
export async function retryFailed(): Promise<void> {
    const items = await db.syncQueue.toArray();
    for (const item of items) {
        if (item.retryCount > 0) {
            // Reset retry count so processQueue picks them up
            await db.syncQueue.update(item.id, { retryCount: 0 });
            // Reset record status back to pending
            if (item.action !== "delete") {
                const table = db.table(item.table);
                await table.update(item.recordId, { syncStatus: "pending" });
            }
        }
    }
}


// ... existing code ...

/**
 * Pull data from cloud (Firestore) to local (Dexie)
 * Overwrites local data with server data if IDs match
 */
export async function syncFromCloud(): Promise<void> {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;

    const collections = ["wallets", "categories", "transactions"];

    for (const tableName of collections) {
        try {
            const querySnapshot = await withTimeout(
                getDocs(collection(firestore, "users", uid, tableName)),
                15000
            );
            const items: any[] = [];
            querySnapshot.forEach((doc: QueryDocumentSnapshot) => {
                items.push(doc.data());
            });

            if (items.length > 0) {
                // Bulk put to update local DB
                // This merges data based on ID
                await db.table(tableName).bulkPut(items);
            }
        } catch (error) {
            console.error(`Error pulling ${tableName} from cloud:`, error);
        }
    }
}

/**
 * Clear entire sync queue (useful for debugging)
 */
export async function clearQueue(): Promise<void> {
    await db.syncQueue.clear();
}
