"use client";

import React, { useMemo } from "react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import { useTransactionsWithDetails, PeriodType } from "@/hooks/useTransactions";
import { formatCurrency } from "@/lib/utils";

ChartJS.register(ArcElement, Tooltip, Legend);

interface CategoryBreakdownChartProps {
    type: "income" | "expense";
    period: PeriodType;
}

export default function CategoryBreakdownChart({ type, period }: CategoryBreakdownChartProps) {
    const transactions = useTransactionsWithDetails();

    const data = useMemo(() => {
        const categoriesByGroup: Record<string, { name: string; amount: number; color: string }> = {};
        const now = new Date();

        transactions.forEach((tx) => {
            const txDate = new Date(tx.date);
            const isMatch = period === 'week'
                ? (now.getTime() - txDate.getTime()) <= 7 * 24 * 60 * 60 * 1000
                : period === 'month'
                    ? txDate.getMonth() === now.getMonth() && txDate.getFullYear() === now.getFullYear()
                    : txDate.getFullYear() === now.getFullYear();

            if (tx.type === type && isMatch) {
                const catId = tx.categoryId;
                if (!categoriesByGroup[catId]) {
                    categoriesByGroup[catId] = {
                        name: tx.category?.name || "Uncategorized",
                        amount: 0,
                        color: tx.category?.color || "#cbd5e1",
                    };
                }
                categoriesByGroup[catId].amount += tx.amount;
            }
        });

        const sortedEntries = Object.values(categoriesByGroup).sort((a, b) => b.amount - a.amount);
        const labels = sortedEntries.map((item) => item.name);
        const amounts = sortedEntries.map((item) => item.amount);
        const colors = sortedEntries.map((item) => item.color);

        return {
            labels,
            datasets: [
                {
                    data: amounts,
                    backgroundColor: colors,
                    borderColor: "transparent",
                    hoverOffset: 12,
                    borderRadius: 4,
                    spacing: 4,
                },
            ],
            total: amounts.reduce((a, b) => a + b, 0),
        };
    }, [transactions, type, period]);

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "bottom" as const,
                labels: {
                    padding: 20,
                    usePointStyle: true,
                    pointStyle: "circle",
                    color: "#94a3b8",
                    font: {
                        size: 11,
                        weight: "bold" as const,
                    }
                },
            },
            tooltip: {
                backgroundColor: "#18181B",
                padding: 12,
                cornerRadius: 12,
                usePointStyle: true,
                callbacks: {
                    label: function (context: any) {
                        const value = context.raw;
                        const total = context.chart._metasets[context.datasetIndex].total;
                        const percentage = ((value / total) * 100).toFixed(1) + "%";
                        return ` ${context.label}: ${formatCurrency(value)} (${percentage})`;
                    },
                },
            },
        },
        cutout: "75%",
    };

    if (data.datasets[0].data.length === 0) {
        return (
            <div className="h-64 flex flex-col items-center justify-center text-gray-400 opacity-40">
                <span className="material-icons-round text-5xl mb-3">donut_large</span>
                <p className="font-medium">No {type} records</p>
            </div>
        );
    }

    return (
        <div className="relative h-80">
            <Doughnut data={data} options={options} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-12">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] mb-1">
                    Total {type}
                </p>
                <p className="text-2xl font-black text-text-main-light dark:text-text-main-dark tracking-tighter">
                    {formatCurrency(data.total)}
                </p>
            </div>
        </div>
    );
}
