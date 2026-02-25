"use client";

import { useLiveQuery } from "dexie-react-hooks";
import db from "@/lib/db";
import type { WalletWithBalance } from "@/lib/types";
import { getWalletBalance } from "@/services/walletService";
import { useEffect, useState } from "react";

/**
 * Hook: Get all wallets (live-updating)
 */
export function useWallets() {
    return useLiveQuery(() => db.wallets.orderBy("createdAt").toArray()) ?? [];
}

/**
 * Hook: Get all wallets with calculated balance
 */
export function useWalletsWithBalance(): WalletWithBalance[] {
    const wallets = useWallets();
    const [walletsWithBalance, setWalletsWithBalance] = useState<WalletWithBalance[]>([]);

    // We also need to re-calc when transactions change
    const txCount = useLiveQuery(() => db.transactions.count()) ?? 0;

    useEffect(() => {
        async function calc() {
            const result: WalletWithBalance[] = [];
            for (const wallet of wallets) {
                const currentBalance = await getWalletBalance(wallet.id);
                result.push({ ...wallet, currentBalance });
            }
            setWalletsWithBalance(result);
        }
        if (wallets.length > 0) {
            calc();
        } else {
            setWalletsWithBalance([]);
        }
    }, [wallets, txCount]);

    return walletsWithBalance;
}

/**
 * Hook: Get total balance across all wallets
 */
export function useTotalBalance(): number {
    const walletsWithBalance = useWalletsWithBalance();
    return walletsWithBalance.reduce((sum, w) => sum + w.currentBalance, 0);
}
