"use client";

import Header from "@/components/Header";
import CategoryBreakdownChart from "@/components/CategoryBreakdownChart";
import CashflowChart from "@/components/CashflowChart";
import { useTransactionsWithDetails, PeriodType } from "@/hooks/useTransactions";
import { useCategories } from "@/hooks/useCategories";
import { formatCurrency } from "@/lib/utils";
import { useMemo, useState } from "react";
import clsx from "clsx";

export default function AnalyticsPage() {
    const [period, setPeriod] = useState<PeriodType>("week");
    const transactions = useTransactionsWithDetails();
    const categories = useCategories();

    const periodLabels: Record<PeriodType, string> = {
        week: "Minggu Ini",
        month: "Bulan Ini",
        year: "Tahun Ini",
    };

    // Helper for category analysis
    const getTopCategories = (type: 'income' | 'expense') => {
        const categoryTotals: Record<string, number> = {};
        const now = new Date();

        transactions.forEach(tx => {
            const txDate = new Date(tx.date);
            const isMatch = period === 'week'
                ? (now.getTime() - txDate.getTime()) <= 7 * 24 * 60 * 60 * 1000
                : period === 'month'
                    ? txDate.getMonth() === now.getMonth() && txDate.getFullYear() === now.getFullYear()
                    : txDate.getFullYear() === now.getFullYear();

            if (tx.type === type && isMatch) {
                categoryTotals[tx.categoryId] = (categoryTotals[tx.categoryId] || 0) + tx.amount;
            }
        });

        const sorted = Object.entries(categoryTotals)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 4); // Top 4

        const topAmount = sorted.length > 0 ? sorted[0][1] : 0;

        return sorted.map(([id, total]) => {
            const cat = categories.find(c => c.id === id);
            return { ...cat, total, percentageOfTop: topAmount > 0 ? (total / topAmount) * 100 : 0 };
        });
    };

    const topExpenses = useMemo(() => getTopCategories('expense'), [transactions, categories, period]);
    const topIncomes = useMemo(() => getTopCategories('income'), [transactions, categories, period]);

    return (
        <>
            <Header title="Analisis" subtitle="Wawasan tentang kebiasaan pengeluaran Anda." />
            <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 pb-20 md:pb-12">

                {/* Main Filter */}
                <div className="flex justify-end">
                    <div className="bg-card-light dark:bg-card-dark p-1 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex">
                        {(['week', 'month', 'year'] as PeriodType[]).map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={clsx(
                                    "px-6 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-wider",
                                    period === p
                                        ? "bg-primary text-secondary shadow-lg scale-105"
                                        : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                                )}
                            >
                                {p === 'week' ? 'Minggu' : p === 'month' ? 'Bulan' : 'Tahun'}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Line Chart Section */}
                <div className="bg-card-light dark:bg-card-dark rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-gray-100 dark:border-gray-800">
                    <div className="mb-8">
                        <h3 className="font-black text-2xl text-text-main-light dark:text-text-main-dark tracking-tight">
                            Alur Pemasukan vs Pengeluaran
                        </h3>
                        <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">{periodLabels[period]}</p>
                    </div>
                    <div className="h-80 w-full">
                        <CashflowChart period={period} />
                    </div>
                </div>

                {/* Donut Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Expense Breakdown */}
                    <div className="bg-card-light dark:bg-card-dark rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-gray-100 dark:border-gray-800">
                        <h3 className="font-black text-xl text-text-main-light dark:text-text-main-dark mb-8 tracking-tight">
                            Rincian Pengeluaran
                        </h3>
                        <CategoryBreakdownChart type="expense" period={period} />
                    </div>

                    {/* Income Breakdown */}
                    <div className="bg-card-light dark:bg-card-dark rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-gray-100 dark:border-gray-800">
                        <h3 className="font-black text-xl text-text-main-light dark:text-text-main-dark mb-8 tracking-tight">
                            Sumber Pemasukan
                        </h3>
                        <CategoryBreakdownChart type="income" period={period} />
                    </div>
                </div>

                {/* Top Categories Lists */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Top Spending */}
                    <div className="bg-card-light dark:bg-card-dark rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-gray-100 dark:border-gray-800">
                        <h3 className="font-black text-xl text-text-main-light dark:text-text-main-dark mb-8 flex items-center tracking-tight">
                            <span className="material-icons-round mr-3 text-red-500 bg-red-50 dark:bg-red-500/10 p-2 rounded-xl">trending_down</span>
                            Pengeluaran Terbesar
                        </h3>
                        <div className="space-y-4">
                            {topExpenses.length === 0 ? (
                                <div className="py-12 text-center">
                                    <span className="material-icons-round text-5xl text-gray-200 dark:text-gray-800 mb-2">empty_dashboard</span>
                                    <p className="text-gray-400 font-medium italic">Tidak ada pengeluaran tercatat untuk periode ini.</p>
                                </div>
                            ) : (
                                topExpenses.map((cat, idx) => (
                                    <div key={idx} className="flex items-center p-5 rounded-[1.5rem] bg-background-light dark:bg-background-dark/30 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all group border border-transparent hover:border-red-100 dark:hover:border-red-900/50">
                                        <div
                                            className="h-12 w-12 rounded-2xl flex items-center justify-center text-white mr-4 shadow-lg group-hover:rotate-12 transition-all"
                                            style={{ backgroundColor: cat.color || '#94a3b8' }}
                                        >
                                            <span className="material-icons-round text-2xl">{cat.icon || 'category'}</span>
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-black text-sm text-text-main-light dark:text-text-main-dark">{cat.name || 'Unknown'}</p>
                                            <div className="w-full bg-gray-100 dark:bg-gray-800 h-2 rounded-full mt-2.5 overflow-hidden">
                                                <div
                                                    className="h-2 rounded-full transition-all duration-1000 ease-out"
                                                    style={{
                                                        width: `${cat.percentageOfTop}%`,
                                                        backgroundColor: cat.color || '#94a3b8'
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                        <div className="ml-6 text-right">
                                            <p className="font-black text-base text-text-main-light dark:text-text-main-dark">
                                                {formatCurrency(cat.total)}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Top Income */}
                    <div className="bg-card-light dark:bg-card-dark rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-gray-100 dark:border-gray-800">
                        <h3 className="font-black text-xl text-text-main-light dark:text-text-main-dark mb-8 flex items-center tracking-tight">
                            <span className="material-icons-round mr-3 text-green-500 bg-green-50 dark:bg-green-500/10 p-2 rounded-xl">trending_up</span>
                            Pemasukan Terbesar
                        </h3>
                        <div className="space-y-4">
                            {topIncomes.length === 0 ? (
                                <div className="py-12 text-center">
                                    <span className="material-icons-round text-5xl text-gray-200 dark:text-gray-800 mb-2">empty_dashboard</span>
                                    <p className="text-gray-400 font-medium italic">Tidak ada pemasukan tercatat untuk periode ini.</p>
                                </div>
                            ) : (
                                topIncomes.map((cat, idx) => (
                                    <div key={idx} className="flex items-center p-5 rounded-[1.5rem] bg-background-light dark:bg-background-dark/30 hover:bg-green-50 dark:hover:bg-green-900/10 transition-all group border border-transparent hover:border-green-100 dark:hover:border-green-900/50">
                                        <div
                                            className="h-12 w-12 rounded-2xl flex items-center justify-center text-white mr-4 shadow-lg group-hover:rotate-12 transition-all"
                                            style={{ backgroundColor: cat.color || '#94a3b8' }}
                                        >
                                            <span className="material-icons-round text-2xl">{cat.icon || 'category'}</span>
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-black text-sm text-text-main-light dark:text-text-main-dark">{cat.name || 'Tidak diketahui'}</p>
                                            <div className="w-full bg-gray-100 dark:bg-gray-800 h-2 rounded-full mt-2.5 overflow-hidden">
                                                <div
                                                    className="h-2 rounded-full transition-all duration-1000 ease-out"
                                                    style={{
                                                        width: `${cat.percentageOfTop}%`,
                                                        backgroundColor: cat.color || '#94a3b8'
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                        <div className="ml-6 text-right">
                                            <p className="font-black text-base text-text-main-light dark:text-text-main-dark">
                                                {formatCurrency(cat.total)}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </>
    );
}
