"use client";

import { useLiveQuery } from "dexie-react-hooks";
import db from "@/lib/db";
import type { TransactionType } from "@/lib/types";

/**
 * Hook: Get all categories (live-updating)
 */
export function useCategories() {
    return useLiveQuery(() => db.categories.orderBy("createdAt").toArray()) ?? [];
}

/**
 * Hook: Get categories filtered by type
 */
export function useCategoriesByType(type: TransactionType) {
    return (
        useLiveQuery(
            () => db.categories.where("type").equals(type).toArray(),
            [type]
        ) ?? []
    );
}
