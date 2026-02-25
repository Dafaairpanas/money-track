"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import clsx from "clsx";
import Header from "@/components/Header";
import { useTransactionsWithDetails } from "@/hooks/useTransactions";
import { useCategories } from "@/hooks/useCategories";
import { useWallets } from "@/hooks/useWallets";
import { deleteTransaction } from "@/services/transactionService";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { TransactionWithDetails } from "@/lib/types";
import { useTransactionModal } from "@/context/TransactionModalContext";

export default function TransactionsPage() {
    const transactions = useTransactionsWithDetails();
    const { openModal } = useTransactionModal();
    const categories = useCategories();
    const wallets = useWallets();

    // Filters State
    const now = new Date();
    const [search, setSearch] = useState("");
    const [type, setType] = useState<"all" | "income" | "expense">("all");
    const [month, setMonth] = useState(now.getMonth());
    const [year, setYear] = useState(now.getFullYear());
    const [categoryId, setCategoryId] = useState<string>("all");
    const [walletId, setWalletId] = useState<string>("all");

    // Generate Year Options (Current - 5 to Current + 1)
    const years = Array.from({ length: 7 }, (_, i) => now.getFullYear() - 5 + i);

    // Month Names
    const months = [
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];

    // Filtering Logic
    const filtered = useMemo(() => {
        return transactions.filter((tx) => {
            const txDate = new Date(tx.date);
            const matchesMonth = txDate.getMonth() === month;
            const matchesYear = txDate.getFullYear() === year;
            const matchesType = type === "all" || tx.type === type;
            const matchesCategory = categoryId === "all" || tx.categoryId === categoryId;
            const matchesWallet = walletId === "all" || tx.walletId === walletId;
            const matchesSearch = search
                ? tx.note?.toLowerCase().includes(search.toLowerCase())
                : true;

            return matchesMonth && matchesYear && matchesType && matchesCategory && matchesWallet && matchesSearch;
        });
    }, [transactions, month, year, type, categoryId, walletId, search]);

    // Totals Calculation
    const totals = useMemo(() => {
        return filtered.reduce(
            (acc, tx) => {
                if (tx.type === "income") {
                    acc.income += tx.amount;
                } else {
                    acc.expense += tx.amount;
                }
                return acc;
            },
            { income: 0, expense: 0 }
        );
    }, [filtered]);

    const net = totals.income - totals.expense;

    // Group by Date
    const grouped = useMemo(() => {
        const groups: { date: string; items: TransactionWithDetails[] }[] = [];
        filtered.forEach((tx) => {
            const dateStr = formatDate(tx.date);
            let lastGroup = groups[groups.length - 1];
            if (!lastGroup || lastGroup.date !== dateStr) {
                groups.push({ date: dateStr, items: [] });
                lastGroup = groups[groups.length - 1];
            }
            lastGroup.items.push(tx);
        });
        return groups;
    }, [filtered]);

    const handleDelete = async (id: string) => {
        if (confirm("Apakah Anda yakin ingin menghapus transaksi ini?")) {
            await deleteTransaction(id);
        }
    };

    return (
        <>
            <Header title="Transaksi" subtitle="Lihat dan kelola riwayat keuangan Anda." />
            <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 pb-20 md:pb-8">

                {/* Filters Card */}
                <div className="bg-card-light dark:bg-card-dark rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                        {/* Search */}
                        <div className="col-span-1 md:col-span-2 relative">
                            <span className="material-icons-round absolute left-3 top-2.5 text-gray-400">search</span>
                            <input
                                type="text"
                                placeholder="Cari catatan..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-primary outline-none"
                            />
                        </div>

                        {/* Month & Year */}
                        <select
                            value={month}
                            onChange={(e) => setMonth(parseInt(e.target.value))}
                            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-primary outline-none"
                        >
                            {months.map((m, i) => (
                                <option key={i} value={i}>{m}</option>
                            ))}
                        </select>
                        <select
                            value={year}
                            onChange={(e) => setYear(parseInt(e.target.value))}
                            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-primary outline-none"
                        >
                            {years.map((y) => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>

                        {/* Type */}
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value as any)}
                            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-primary outline-none"
                        >
                            <option value="all">Semua Tipe</option>
                            <option value="income">Pemasukan</option>
                            <option value="expense">Pengeluaran</option>
                        </select>

                        {/* Category */}
                        <select
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-primary outline-none"
                        >
                            <option value="all">Semua Kategori</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Summary of Filtered Data */}
                    <div className="mt-6 flex flex-wrap gap-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                        <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-500">Hasil Filter:</span>
                            <span className="font-bold">{filtered.length} item</span>
                        </div>
                        <div className="flex-1"></div>
                        <div className="flex space-x-6 text-sm">
                            <div className="text-green-500 font-bold">
                                + {formatCurrency(totals.income)}
                            </div>
                            <div className="text-red-500 font-bold">
                                - {formatCurrency(totals.expense)}
                            </div>
                            <div className={clsx("font-bold", net >= 0 ? "text-primary" : "text-red-500")}>
                                = {formatCurrency(net)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Transactions List */}
                <div className="space-y-6">

                    {grouped.length === 0 ? (
                        <div className="text-center py-20 opacity-50">
                            <span className="material-icons-round text-6xl mb-4 text-gray-300">receipt_long</span>
                            <p>Tidak ada transaksi untuk periode ini.</p>
                        </div>
                    ) : (
                        grouped.map((group) => (
                            <div key={group.date}>
                                <h3 className="text-sm font-bold text-gray-500 mb-3 ml-2 uppercase tracking-wider">
                                    {group.date}
                                </h3>
                                <div className="bg-white dark:bg-card-dark rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                                    {group.items.map((tx) => (
                                        <div
                                            key={tx.id}
                                            className="p-4 flex items-center hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors border-b last:border-0 border-gray-100 dark:border-gray-800 group"
                                        >
                                            {/* Icon */}
                                            <div className="h-10 w-10 rounded-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 mr-4 shrink-0">
                                                <span className="material-icons-round text-2xl">{tx.category?.icon || "category"}</span>
                                            </div>

                                            {/* Details */}
                                            <div className="flex-1 min-w-0 mr-4">
                                                <div className="flex items-center space-x-2">
                                                    <p className="font-bold text-text-main-light dark:text-text-main-dark truncate">
                                                        {tx.category?.name || "Tidak diketahui"}
                                                    </p>
                                                    <span className="text-xs px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                                                        {tx.wallet?.name}
                                                    </span>
                                                </div>
                                                {tx.note && (
                                                    <p className="text-sm text-text-sub-light dark:text-text-sub-dark truncate">
                                                        {tx.note}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Amount */}
                                            <div className="text-right mr-4">
                                                <p
                                                    className={clsx(
                                                        "font-bold whitespace-nowrap",
                                                        tx.type === "income" ? "text-green-500" : "text-text-main-light dark:text-text-main-dark"
                                                    )}
                                                >
                                                    {tx.type === "income" ? "+" : "-"}
                                                    {formatCurrency(tx.amount)}
                                                </p>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex opacity-0 group-hover:opacity-100 transition-opacity space-x-1">
                                                <Link
                                                    href={`/transactions/${tx.id}/edit`}
                                                    className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                                >
                                                    <span className="material-icons-round text-xl">edit</span>
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(tx.id)}
                                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                                >
                                                    <span className="material-icons-round text-xl">delete</span>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </>
    );
}
