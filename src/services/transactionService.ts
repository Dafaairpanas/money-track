import db from "@/lib/db";
import type {
    Transaction,
    TransactionInput,
    TransactionWithDetails,
    CategorySummary,
    DateRange,
} from "@/lib/types";
import { generateId, now } from "@/lib/utils";

// ============================================
// Transaction Service - CRUD + Analytics
// ============================================

export async function getAllTransactions(): Promise<Transaction[]> {
    return db.transactions.orderBy("date").reverse().toArray();
}

export async function getTransactionById(id: string): Promise<Transaction | undefined> {
    return db.transactions.get(id);
}

export async function createTransaction(input: TransactionInput): Promise<Transaction> {
    const timestamp = now();
    const transaction: Transaction = {
        id: generateId(),
        ...input,
        createdAt: timestamp,
        updatedAt: timestamp,
        syncStatus: "pending",
    };
    await db.transactions.add(transaction);
    await addToSyncQueue("create", "transactions", transaction.id, transaction);
    return transaction;
}

export async function updateTransaction(
    id: string,
    input: Partial<TransactionInput>
): Promise<void> {
    const timestamp = now();
    await db.transactions.update(id, {
        ...input,
        updatedAt: timestamp,
        syncStatus: "pending",
    });
    const updated = await db.transactions.get(id);
    if (updated) {
        await addToSyncQueue("update", "transactions", id, updated);
    }
}

export async function deleteTransaction(id: string): Promise<void> {
    await db.transactions.delete(id);
    await addToSyncQueue("delete", "transactions", id, { id });
}

// ============================================
// Query Helpers
// ============================================

/**
 * Get transactions filtered by date range, wallet, category, type
 */
export async function getFilteredTransactions(filters?: {
    dateRange?: DateRange;
    walletId?: string;
    categoryId?: string;
    type?: "income" | "expense";
    limit?: number;
}): Promise<Transaction[]> {
    let collection = db.transactions.orderBy("date").reverse();

    let results = await collection.toArray();

    if (filters?.dateRange) {
        results = results.filter(
            (tx) => tx.date >= filters.dateRange!.start && tx.date <= filters.dateRange!.end
        );
    }
    if (filters?.walletId) {
        results = results.filter((tx) => tx.walletId === filters.walletId);
    }
    if (filters?.categoryId) {
        results = results.filter((tx) => tx.categoryId === filters.categoryId);
    }
    if (filters?.type) {
        results = results.filter((tx) => tx.type === filters.type);
    }
    if (filters?.limit) {
        results = results.slice(0, filters.limit);
    }

    return results;
}

/**
 * Get transactions with category and wallet details populated
 */
export async function getTransactionsWithDetails(
    limit?: number
): Promise<TransactionWithDetails[]> {
    const transactions = await getAllTransactions();
    const limited = limit ? transactions.slice(0, limit) : transactions;

    const result: TransactionWithDetails[] = [];
    for (const tx of limited) {
        const category = await db.categories.get(tx.categoryId);
        const wallet = await db.wallets.get(tx.walletId);
        result.push({ ...tx, category, wallet });
    }

    return result;
}

/**
 * Get total income for a date range
 */
export async function getTotalIncome(dateRange?: DateRange): Promise<number> {
    let transactions = await db.transactions.where("type").equals("income").toArray();
    if (dateRange) {
        transactions = transactions.filter(
            (tx) => tx.date >= dateRange.start && tx.date <= dateRange.end
        );
    }
    return transactions.reduce((sum, tx) => sum + tx.amount, 0);
}

/**
 * Get total expense for a date range
 */
export async function getTotalExpense(dateRange?: DateRange): Promise<number> {
    let transactions = await db.transactions.where("type").equals("expense").toArray();
    if (dateRange) {
        transactions = transactions.filter(
            (tx) => tx.date >= dateRange.start && tx.date <= dateRange.end
        );
    }
    return transactions.reduce((sum, tx) => sum + tx.amount, 0);
}

/**
 * Get expenses grouped by category (for pie chart)
 */
export async function getExpensesByCategory(
    dateRange?: DateRange
): Promise<CategorySummary[]> {
    let transactions = await db.transactions.where("type").equals("expense").toArray();
    if (dateRange) {
        transactions = transactions.filter(
            (tx) => tx.date >= dateRange.start && tx.date <= dateRange.end
        );
    }

    const totalExpense = transactions.reduce((sum, tx) => sum + tx.amount, 0);
    if (totalExpense === 0) return [];

    // Group by categoryId
    const grouped: Record<string, { total: number; count: number }> = {};
    for (const tx of transactions) {
        if (!grouped[tx.categoryId]) {
            grouped[tx.categoryId] = { total: 0, count: 0 };
        }
        grouped[tx.categoryId].total += tx.amount;
        grouped[tx.categoryId].count += 1;
    }

    const categories = await db.categories.toArray();
    const catMap = new Map(categories.map((c) => [c.id, c]));

    const result: CategorySummary[] = [];
    for (const [categoryId, data] of Object.entries(grouped)) {
        const category = catMap.get(categoryId);
        if (category) {
            result.push({
                category,
                total: data.total,
                count: data.count,
                percentage: (data.total / totalExpense) * 100,
            });
        }
    }

    return result.sort((a, b) => b.total - a.total);
}

/**
 * Get daily cashflow data for chart (last N days)
 */
export async function getDailyCashflow(
    days: number = 7
): Promise<{ labels: string[]; income: number[]; expense: number[] }> {
    const labels: string[] = [];
    const income: number[] = [];
    const expense: number[] = [];

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);

        const dayTransactions = await db.transactions
            .where("date")
            .between(dayStart.getTime(), dayEnd.getTime(), true, true)
            .toArray();

        labels.push(dayNames[date.getDay()]);
        income.push(
            dayTransactions
                .filter((tx) => tx.type === "income")
                .reduce((sum, tx) => sum + tx.amount, 0)
        );
        expense.push(
            dayTransactions
                .filter((tx) => tx.type === "expense")
                .reduce((sum, tx) => sum + tx.amount, 0)
        );
    }

    return { labels, income, expense };
}

// -- Helper --
async function addToSyncQueue(
    action: "create" | "update" | "delete",
    table: "transactions",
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
