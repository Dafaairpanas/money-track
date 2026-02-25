// ============================================
// Money Tracker - Core Types
// ============================================

export type SyncStatus = "synced" | "pending" | "error";
export type TransactionType = "income" | "expense";

// ---------- Wallet ----------
export interface Wallet {
    id: string;
    name: string;
    icon: string;        // Material icon name
    color: string;       // Hex color
    initialBalance: number;
    createdAt: number;   // timestamp ms
    updatedAt: number;
    syncStatus: SyncStatus;
}

export type WalletInput = Omit<Wallet, "id" | "createdAt" | "updatedAt" | "syncStatus">;

// ---------- Category ----------
export interface Category {
    id: string;
    name: string;
    icon: string;
    color: string;
    type: TransactionType;
    createdAt: number;
    updatedAt: number;
    syncStatus: SyncStatus;
}

export type CategoryInput = Omit<Category, "id" | "createdAt" | "updatedAt" | "syncStatus">;

// ---------- Transaction ----------
export interface Transaction {
    id: string;
    amount: number;
    type: TransactionType;
    categoryId: string;
    walletId: string;
    note: string;
    date: number;        // timestamp ms of the transaction date
    createdAt: number;
    updatedAt: number;
    syncStatus: SyncStatus;
}

export type TransactionInput = Omit<Transaction, "id" | "createdAt" | "updatedAt" | "syncStatus">;

// ---------- Sync Queue ----------
export type SyncAction = "create" | "update" | "delete";
export type SyncTable = "wallets" | "categories" | "transactions";

export interface SyncQueueItem {
    id: string;
    action: SyncAction;
    table: SyncTable;
    recordId: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    payload: any;
    createdAt: number;
    retryCount: number;
}

// ---------- Computed / View Models ----------
export interface WalletWithBalance extends Wallet {
    currentBalance: number;
}

export interface TransactionWithDetails extends Transaction {
    category?: Category;
    wallet?: Wallet;
}

export interface CategorySummary {
    category: Category;
    total: number;
    percentage: number;
    count: number;
}

export interface DateRange {
    start: number;
    end: number;
}
