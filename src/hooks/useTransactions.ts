"use client";

import { useLiveQuery } from "dexie-react-hooks";
import db from "@/lib/db";
import type { TransactionWithDetails } from "@/lib/types";
import { useEffect, useState } from "react";

/**
 * Hook: Get all transactions (live-updating, sorted by date desc)
 */
export function useTransactions(limit?: number) {
    return (
        useLiveQuery(async () => {
            const all = await db.transactions.orderBy("date").reverse().toArray();
            return limit ? all.slice(0, limit) : all;
        }, [limit]) ?? []
    );
}

/**
 * Hook: Get transactions with populated category & wallet details
 */
export function useTransactionsWithDetails(limit?: number): TransactionWithDetails[] {
    const transactions = useTransactions(limit);
    const [detailed, setDetailed] = useState<TransactionWithDetails[]>([]);

    useEffect(() => {
        async function populate() {
            const [allCategories, allWallets] = await Promise.all([
                db.categories.toArray(),
                db.wallets.toArray(),
            ]);

            const catMap = new Map(allCategories.map((c) => [c.id, c]));
            const walletMap = new Map(allWallets.map((w) => [w.id, w]));

            const result = transactions.map((tx) => ({
                ...tx,
                category: catMap.get(tx.categoryId),
                wallet: walletMap.get(tx.walletId),
            }));
            setDetailed(result);
        }
        populate();
    }, [transactions]);

    return detailed;
}

/**
 * Hook: Get monthly income total
 */
export function useMonthlyIncome(): number {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999).getTime();

    return (
        useLiveQuery(async () => {
            const txs = await db.transactions
                .where("date")
                .between(start, end, true, true)
                .toArray();
            return txs
                .filter((tx) => tx.type === "income")
                .reduce((sum, tx) => sum + tx.amount, 0);
        }, [start, end]) ?? 0
    );
}

/**
 * Hook: Get monthly expense total
 */
export function useMonthlyExpense(): number {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999).getTime();

    return (
        useLiveQuery(async () => {
            const txs = await db.transactions
                .where("date")
                .between(start, end, true, true)
                .toArray();
            return txs
                .filter((tx) => tx.type === "expense")
                .reduce((sum, tx) => sum + tx.amount, 0);
        }, [start, end]) ?? 0
    );
}
/**
 * Hook: Get analytics data (Income vs Expense) for different periods
 */
export type PeriodType = "week" | "month" | "year";

export function useAnalyticsData(period: PeriodType) {
    return (
        useLiveQuery(async () => {
            const labels: string[] = [];
            const incomeData: number[] = [];
            const expenseData: number[] = [];

            const now = new Date();

            if (period === "week") {
                // Last 7 days
                for (let i = 6; i >= 0; i--) {
                    const d = new Date(now);
                    d.setDate(d.getDate() - i);
                    d.setHours(0, 0, 0, 0);
                    const start = d.getTime();
                    const end = start + 86399999;

                    const dayTxs = await db.transactions
                        .where("date")
                        .between(start, end, true, true)
                        .toArray();

                    const income = dayTxs
                        .filter((tx) => tx.type === "income")
                        .reduce((sum, tx) => sum + tx.amount, 0);
                    const expense = dayTxs
                        .filter((tx) => tx.type === "expense")
                        .reduce((sum, tx) => sum + tx.amount, 0);

                    labels.push(d.toLocaleDateString("id-ID", { weekday: "short" }));
                    incomeData.push(income);
                    expenseData.push(expense);
                }
            } else if (period === "month") {
                // Last 30 days
                for (let i = 29; i >= 0; i -= 3) {
                    // Grouping every 3 days to avoid crowding
                    const d = new Date(now);
                    d.setDate(d.getDate() - i);
                    d.setHours(0, 0, 0, 0);
                    const start = d.getTime();
                    const end = start + 86399999 * 3;

                    const periodTxs = await db.transactions
                        .where("date")
                        .between(start, end, true, true)
                        .toArray();

                    const income = periodTxs
                        .filter((tx) => tx.type === "income")
                        .reduce((sum, tx) => sum + tx.amount, 0);
                    const expense = periodTxs
                        .filter((tx) => tx.type === "expense")
                        .reduce((sum, tx) => sum + tx.amount, 0);

                    labels.push(d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }));
                    incomeData.push(income);
                    expenseData.push(expense);
                }
            } else if (period === "year") {
                // Last 12 months
                for (let i = 11; i >= 0; i--) {
                    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                    const start = d.getTime();
                    const nextMonth = new Date(d.getFullYear(), d.getMonth() + 1, 1);
                    const end = nextMonth.getTime() - 1;

                    const monthTxs = await db.transactions
                        .where("date")
                        .between(start, end, true, true)
                        .toArray();

                    const income = monthTxs
                        .filter((tx) => tx.type === "income")
                        .reduce((sum, tx) => sum + tx.amount, 0);
                    const expense = monthTxs
                        .filter((tx) => tx.type === "expense")
                        .reduce((sum, tx) => sum + tx.amount, 0);

                    labels.push(d.toLocaleDateString("id-ID", { month: "short" }));
                    incomeData.push(income);
                    expenseData.push(expense);
                }
            }

            return { labels, incomeData, expenseData };
        }, [period]) ?? { labels: [], incomeData: [], expenseData: [] }
    );
}

/**
 * Hook: Get daily net cashflow for the last 7 days (Legacy - kept for Dashboard simple view)
 */
export function useDailyCashflow() {
    return (
        useLiveQuery(async () => {
            const now = new Date();
            const labels: string[] = [];
            const data: number[] = [];

            for (let i = 6; i >= 0; i--) {
                const d = new Date(now);
                d.setDate(d.getDate() - i);
                d.setHours(0, 0, 0, 0);
                const start = d.getTime();
                const end = start + 86399999; // + 24h - 1ms

                const dayTxs = await db.transactions
                    .where("date")
                    .between(start, end, true, true)
                    .toArray();

                const net = dayTxs.reduce((sum, tx) => {
                    return tx.type === "income" ? sum + tx.amount : sum - tx.amount;
                }, 0);

                labels.push(d.toLocaleDateString("id-ID", { weekday: "short" }));
                data.push(net);
            }

            return { labels, data };
        }, []) ?? { labels: [], data: [] }
    );
}

