import db from "@/lib/db";
import type { Category, CategoryInput, TransactionType } from "@/lib/types";
import { generateId, now } from "@/lib/utils";

// ============================================
// Category Service - CRUD
// ============================================

export async function getAllCategories(): Promise<Category[]> {
    return db.categories.orderBy("createdAt").toArray();
}

export async function getCategoriesByType(type: TransactionType): Promise<Category[]> {
    return db.categories.where("type").equals(type).toArray();
}

export async function getCategoryById(id: string): Promise<Category | undefined> {
    return db.categories.get(id);
}

export async function createCategory(input: CategoryInput): Promise<Category> {
    const timestamp = now();
    const category: Category = {
        id: generateId(),
        ...input,
        createdAt: timestamp,
        updatedAt: timestamp,
        syncStatus: "pending",
    };
    await db.categories.add(category);
    await addToSyncQueue("create", "categories", category.id, category);
    return category;
}

export async function updateCategory(id: string, input: Partial<CategoryInput>): Promise<void> {
    const timestamp = now();
    await db.categories.update(id, {
        ...input,
        updatedAt: timestamp,
        syncStatus: "pending",
    });
    const updated = await db.categories.get(id);
    if (updated) {
        await addToSyncQueue("update", "categories", id, updated);
    }
}

export async function deleteCategory(id: string): Promise<void> {
    await db.categories.delete(id);
    await addToSyncQueue("delete", "categories", id, { id });
}

// -- Helper --
async function addToSyncQueue(
    action: "create" | "update" | "delete",
    table: "categories",
    recordId: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    payload: any
) {
    await db.syncQueue.add({
        id: generateId(),
        action,
        table,
        recordId,
        payload,
        createdAt: now(),
        retryCount: 0,
    });
}
