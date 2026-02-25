import db from "@/lib/db";
import type { Wallet, WalletInput, WalletWithBalance } from "@/lib/types";
import { generateId, now } from "@/lib/utils";

// ============================================
// Wallet Service - CRUD + Balance Calculation
// ============================================

export async function getAllWallets(): Promise<Wallet[]> {
    return db.wallets.orderBy("createdAt").toArray();
}

export async function getWalletById(id: string): Promise<Wallet | undefined> {
    return db.wallets.get(id);
}

export async function createWallet(input: WalletInput): Promise<Wallet> {
    const timestamp = now();
    const wallet: Wallet = {
        id: generateId(),
        ...input,
        createdAt: timestamp,
        updatedAt: timestamp,
        syncStatus: "pending",
    };
    await db.wallets.add(wallet);
    await addToSyncQueue("create", "wallets", wallet.id, wallet);
    return wallet;
}

export async function updateWallet(id: string, input: Partial<WalletInput>): Promise<void> {
    const timestamp = now();
    await db.wallets.update(id, {
        ...input,
        updatedAt: timestamp,
        syncStatus: "pending",
    });
    const updated = await db.wallets.get(id);
    if (updated) {
        await addToSyncQueue("update", "wallets", id, updated);
    }
}

export async function deleteWallet(id: string): Promise<void> {
    await db.wallets.delete(id);
    await addToSyncQueue("delete", "wallets", id, { id });
}

/**
 * Hitung saldo dompet: initialBalance + Σ income - Σ expense
 */
export async function getWalletBalance(walletId: string): Promise<number> {
    const wallet = await db.wallets.get(walletId);
    if (!wallet) return 0;

    const transactions = await db.transactions
        .where("walletId")
        .equals(walletId)
        .toArray();

    let balance = wallet.initialBalance;
    for (const tx of transactions) {
        if (tx.type === "income") {
            balance += tx.amount;
        } else {
            balance -= tx.amount;
        }
    }
    return balance;
}

/**
 * Get all wallets with calculated balance
 */
export async function getAllWalletsWithBalance(): Promise<WalletWithBalance[]> {
    const wallets = await getAllWallets();
    const result: WalletWithBalance[] = [];

    for (const wallet of wallets) {
        const currentBalance = await getWalletBalance(wallet.id);
        result.push({ ...wallet, currentBalance });
    }

    return result;
}

/**
 * Get total balance across all wallets
 */
export async function getTotalBalance(): Promise<number> {
    const walletsWithBalance = await getAllWalletsWithBalance();
    return walletsWithBalance.reduce((sum, w) => sum + w.currentBalance, 0);
}

// -- Helper: add to sync queue --
async function addToSyncQueue(
    action: "create" | "update" | "delete",
    table: "wallets",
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
