"use client";

import Header from "@/components/Header";
import CashflowChart from "@/components/CashflowChart";
import { useWalletsWithBalance, useTotalBalance } from "@/hooks/useWallets";
import {
    useTransactionsWithDetails,
    useMonthlyIncome,
    useMonthlyExpense,
} from "@/hooks/useTransactions";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import clsx from "clsx";
import Link from "next/link";
import { useTransactionModal } from "@/context/TransactionModalContext";

export default function Dashboard() {
    const { openModal } = useTransactionModal();
    const walletsWithBalance = useWalletsWithBalance();
    const totalBalance = useTotalBalance();
    const monthlyIncome = useMonthlyIncome();
    const monthlyExpense = useMonthlyExpense();
    const recentTransactions = useTransactionsWithDetails(5);

    // Calculate percentage for progress bars (capped at 100%)
    const incomeTarget = 10000000; // 10 juta target
    const incomePercent = Math.min((monthlyIncome / incomeTarget) * 100, 100);
    const expensePercent = Math.min(
        monthlyExpense > 0 ? (monthlyExpense / monthlyIncome) * 100 : 0,
        100
    );

    const syncStatusBadge = (status: string) => {
        switch (status) {
            case "synced":
                return (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-400">
                        Tersinkron
                    </span>
                );
            case "pending":
                return (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-400">
                        Tertunda
                    </span>
                );
            case "error":
                return (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400">
                        Eror
                    </span>
                );
            default:
                return null;
        }
    };

    return (
        <>
            <Header
                title="Ringkasan Dashboard"
                subtitle="Selamat datang kembali, berikut statistik hari ini."
            />
            <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* Total Balance Card */}
                    <div className="md:col-span-6 lg:col-span-4 bg-primary rounded-2xl p-6 shadow-lg transform transition hover:scale-[1.01] relative overflow-hidden group">
                        <div className="absolute right-0 top-0 h-32 w-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-white/20 transition-all"></div>
                        <div className="relative z-10">
                            <p className="text-secondary/70 font-semibold mb-1 text-sm uppercase tracking-wider">
                                Total Saldo
                            </p>
                            <h3 className="text-4xl font-extrabold text-secondary mb-4">
                                {formatCurrency(totalBalance)}
                            </h3>
                            <div className="flex items-center space-x-2">
                                <span className="bg-secondary/10 text-secondary px-2 py-1 rounded-md text-xs font-bold flex items-center">
                                    <span className="material-icons-round text-sm mr-1">
                                        trending_up
                                    </span>
                                    {walletsWithBalance.length} dompet
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Monthly Income */}
                    <div className="md:col-span-3 lg:col-span-4 bg-card-light dark:bg-card-dark rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col justify-between hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-text-sub-light dark:text-text-sub-dark text-sm font-medium">
                                    Pemasukan Bulanan
                                </p>
                                <h4 className="text-2xl font-bold mt-1 text-text-main-light dark:text-text-main-dark">
                                    {formatCurrency(monthlyIncome)}
                                </h4>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
                                <span className="material-icons-round">arrow_downward</span>
                            </div>
                        </div>
                        <div className="mt-4 w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden">
                            <div
                                className="bg-green-500 h-1.5 rounded-full transition-all duration-500"
                                style={{ width: `${incomePercent}%` }}
                            ></div>
                        </div>
                    </div>

                    {/* Monthly Expense */}
                    <div className="md:col-span-3 lg:col-span-4 bg-card-light dark:bg-card-dark rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col justify-between hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-text-sub-light dark:text-text-sub-dark text-sm font-medium">
                                    Pengeluaran Bulanan
                                </p>
                                <h4 className="text-2xl font-bold mt-1 text-text-main-light dark:text-text-main-dark">
                                    {formatCurrency(monthlyExpense)}
                                </h4>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400">
                                <span className="material-icons-round">arrow_upward</span>
                            </div>
                        </div>
                        <div className="mt-4 w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden">
                            <div
                                className="bg-red-500 h-1.5 rounded-full transition-all duration-500"
                                style={{ width: `${expensePercent}%` }}
                            ></div>
                        </div>
                    </div>
                </div>

                {/* Chart + Wallets */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Chart Section */}
                    <div className="lg:col-span-2 bg-card-light dark:bg-card-dark rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-lg text-text-main-light dark:text-text-main-dark">
                                Aliran Kas dalam 7 Hari
                            </h3>

                        </div>
                        <div className="relative h-64 w-full">
                            <CashflowChart />
                        </div>
                    </div>

                    {/* Wallets Section */}
                    <div className="lg:col-span-1 bg-card-light dark:bg-card-dark rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-lg text-text-main-light dark:text-text-main-dark">
                                Dompet Saya
                            </h3>
                            <Link
                                href="/wallets"
                                className="text-primary hover:text-primary-hover text-sm font-semibold flex items-center"
                            >
                                <span className="material-icons-round text-base mr-1">
                                    add
                                </span>{" "}
                                Baru
                            </Link>
                        </div>
                        <div className="space-y-4">
                            {walletsWithBalance.map((wallet) => (
                                <div
                                    key={wallet.id}
                                    className="p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-background-light dark:bg-background-dark/50 flex items-center justify-between group cursor-pointer hover:border-primary/50 transition-colors"
                                >
                                    <div className="flex items-center space-x-3">
                                        <div
                                            className="h-10 w-10 rounded-full flex items-center justify-center text-white font-bold text-xs"
                                            style={{ backgroundColor: wallet.color }}
                                        >
                                            <span className="material-icons-round text-sm">
                                                {wallet.icon}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="font-semibold text-text-main-light dark:text-text-main-dark">
                                                {wallet.name}
                                            </p>
                                            <p className="text-xs text-text-sub-light dark:text-text-sub-dark">
                                                {wallet.syncStatus === "pending"
                                                    ? "⏳ Sinkronisasi tertunda"
                                                    : "✓ Terhubung"}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="font-bold text-text-main-light dark:text-text-main-dark">
                                        {formatCurrency(wallet.currentBalance)}
                                    </p>
                                </div>
                            ))}
                            {walletsWithBalance.length === 0 && (
                                <p className="text-center text-text-sub-light dark:text-text-sub-dark text-sm py-4">
                                    Belum ada dompet
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="bg-card-light dark:bg-card-dark rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <h3 className="font-bold text-lg text-text-main-light dark:text-text-main-dark">
                            Transaksi Terakhir
                        </h3>
                        <div className="flex space-x-2">
                            <button
                                onClick={openModal}
                                className="flex items-center px-4 py-2 bg-primary text-secondary rounded-lg text-sm font-bold hover:bg-primary-hover transition-colors"
                            >
                                <span className="material-icons-round text-sm mr-2">add</span>
                                Tambah Baru
                            </button>
                        </div>
                    </div>
                    {/* Desktop Table View */}
                    <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-background-light/50 dark:bg-background-dark/50 text-text-sub-light dark:text-text-sub-dark text-xs uppercase tracking-wider font-semibold">
                                    <th className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">Transaksi</th>
                                    <th className="px-6 py-4 border-b border-gray-100 dark:border-gray-800">Tanggal</th>
                                    <th className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 text-center">Status</th>
                                    <th className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 text-right">Nominal</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                {recentTransactions.map((tx) => (
                                    <tr
                                        key={tx.id}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <div
                                                    className="h-10 w-10 rounded-full flex items-center justify-center mr-3 shrink-0 shadow-sm"
                                                    style={{
                                                        backgroundColor: tx.category
                                                            ? `${tx.category.color}20`
                                                            : "#e5e7eb",
                                                        color: tx.category?.color || "#6b7280",
                                                    }}
                                                >
                                                    <span className="material-icons-round text-xl">
                                                        {tx.category?.icon || "receipt"}
                                                    </span>
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="font-bold text-text-main-light dark:text-text-main-dark text-sm truncate">
                                                        {tx.note || tx.category?.name || "Transaksi"}
                                                    </p>
                                                    <p className="text-xs text-text-sub-light dark:text-text-sub-dark truncate">
                                                        {tx.wallet?.name || "Dompet tidak diketahui"}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-text-sub-light dark:text-text-sub-dark whitespace-nowrap">
                                            {formatDateTime(tx.date)}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {syncStatusBadge(tx.syncStatus)}
                                        </td>
                                        <td
                                            className={clsx(
                                                "px-6 py-4 text-right font-black text-base whitespace-nowrap",
                                                tx.type === "income"
                                                    ? "text-green-600 dark:text-green-400"
                                                    : "text-text-main-light dark:text-text-main-dark"
                                            )}
                                        >
                                            {tx.type === "income" ? "+" : "-"}
                                            {formatCurrency(tx.amount)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Card View */}
                    <div className="md:hidden divide-y divide-gray-100 dark:divide-gray-800">
                        {recentTransactions.map((tx) => (
                            <div key={tx.id} className="p-4 flex items-center hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                <div
                                    className="h-10 w-10 rounded-full flex items-center justify-center mr-4 shrink-0 shadow-sm"
                                    style={{
                                        backgroundColor: tx.category ? `${tx.category.color}20` : "#e5e7eb",
                                        color: tx.category?.color || "#6b7280",
                                    }}
                                >
                                    <span className="material-icons-round text-xl">{tx.category?.icon || "receipt"}</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <p className="font-bold text-text-main-light dark:text-text-main-dark text-sm truncate mr-2">
                                            {tx.note || tx.category?.name || "Transaksi"}
                                        </p>
                                        <p className={clsx(
                                            "font-black text-sm whitespace-nowrap",
                                            tx.type === "income" ? "text-green-600 dark:text-green-400" : "text-text-main-light dark:text-text-main-dark"
                                        )}>
                                            {tx.type === "income" ? "+" : "-"}
                                            {formatCurrency(tx.amount)}
                                        </p>
                                    </div>
                                    <div className="flex justify-between items-center text-xs text-text-sub-light dark:text-text-sub-dark">
                                        <p className="truncate mr-2">{tx.wallet?.name} • {formatDateTime(tx.date)}</p>
                                        {syncStatusBadge(tx.syncStatus)}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {recentTransactions.length === 0 && (
                        <div className="px-6 py-12 text-center text-text-sub-light dark:text-text-sub-dark">
                            <span className="material-icons-round text-5xl mb-3 block opacity-20">
                                receipt_long
                            </span>
                            <p className="font-medium">Belum ada transaksi.</p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
