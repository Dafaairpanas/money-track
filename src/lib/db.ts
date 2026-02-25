import Dexie, { type EntityTable } from "dexie";
import type { Wallet, Category, Transaction, SyncQueueItem } from "./types";
import { generateId, now } from "./utils";

// ============================================
// Dexie Database Definition
// ============================================

const db = new Dexie("MyUwangDB") as Dexie & {
    wallets: EntityTable<Wallet, "id">;
    categories: EntityTable<Category, "id">;
    transactions: EntityTable<Transaction, "id">;
    syncQueue: EntityTable<SyncQueueItem, "id">;
};

db.version(1).stores({
    wallets: "id, name, syncStatus, createdAt",
    categories: "id, name, type, syncStatus, createdAt",
    transactions: "id, type, categoryId, walletId, date, syncStatus, createdAt",
    syncQueue: "id, table, action, recordId, createdAt",
});

// ============================================
// Seed Data - Run Once
// ============================================

const DEFAULT_CATEGORIES = [
    { name: "Makanan & Minuman", icon: "restaurant", color: "#F97316", type: "expense" as const },
    { name: "Transportasi", icon: "directions_car", color: "#3B82F6", type: "expense" as const },
    { name: "Belanja", icon: "shopping_bag", color: "#8B5CF6", type: "expense" as const },
    { name: "Kesehatan", icon: "medical_services", color: "#EF4444", type: "expense" as const },
    { name: "Hiburan", icon: "movie", color: "#EC4899", type: "expense" as const },
    { name: "Tagihan", icon: "receipt", color: "#F59E0B", type: "expense" as const },
    { name: "Pendidikan", icon: "school", color: "#06B6D4", type: "expense" as const },
    { name: "Gaji", icon: "work", color: "#10B981", type: "income" as const },
    { name: "Freelance", icon: "laptop", color: "#6366F1", type: "income" as const },
    { name: "Hadiah", icon: "card_giftcard", color: "#F43F5E", type: "income" as const },
    { name: "Investasi", icon: "trending_up", color: "#14B8A6", type: "income" as const },
    { name: "Lainnya", icon: "more_horiz", color: "#6B7280", type: "expense" as const },
];

export async function seedDatabase() {
    const categoryCount = await db.categories.count();
    if (categoryCount === 0) {
        const timestamp = now();
        const categories = DEFAULT_CATEGORIES.map((cat, index) => ({
            id: `default_cat_${index + 1}`,
            ...cat,
            createdAt: timestamp,
            updatedAt: timestamp,
            syncStatus: "synced" as const,
        }));
        await db.categories.bulkAdd(categories);
    }
}

export { db };
export default db;
