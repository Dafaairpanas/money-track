"use client";

import React from "react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
    ScriptableContext,
} from "chart.js";
import { Line } from "react-chartjs-2";

import { useAnalyticsData, PeriodType } from "@/hooks/useTransactions";
import { formatCurrency } from "@/lib/utils";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

interface CashflowChartProps {
    period?: PeriodType;
}

export default function CashflowChart({ period = "week" }: CashflowChartProps) {
    const { labels, incomeData, expenseData } = useAnalyticsData(period);

    const data = {
        labels: labels.length > 0 ? labels : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        datasets: [
            {
                label: "Income",
                data: incomeData.length > 0 ? incomeData : [0, 0, 0, 0, 0, 0, 0],
                borderColor: "#3B82F6", // Blue-500
                backgroundColor: (context: ScriptableContext<"line">) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
                    gradient.addColorStop(0, "rgba(59, 130, 246, 0.2)");
                    gradient.addColorStop(1, "rgba(59, 130, 246, 0.0)");
                    return gradient;
                },
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: "#FFFFFF",
                pointBorderColor: "#3B82F6",
                pointBorderWidth: 2,
                pointRadius: 3,
                pointHoverRadius: 5,
            },
            {
                label: "Expense",
                data: expenseData.length > 0 ? expenseData : [0, 0, 0, 0, 0, 0, 0],
                borderColor: "#F97316", // Orange-500
                backgroundColor: (context: ScriptableContext<"line">) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
                    gradient.addColorStop(0, "rgba(249, 115, 22, 0.2)");
                    gradient.addColorStop(1, "rgba(249, 115, 22, 0.0)");
                    return gradient;
                },
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: "#FFFFFF",
                pointBorderColor: "#F97316",
                pointBorderWidth: 2,
                pointRadius: 3,
                pointHoverRadius: 5,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: "index" as const,
            intersect: false,
        },
        plugins: {
            legend: {
                display: true,
                position: "top" as const,
                align: "end" as const,
                labels: {
                    usePointStyle: true,
                    boxWidth: 6,
                    padding: 20,
                    font: {
                        size: 11,
                        weight: "bold" as const,
                    },
                    color: "#9CA3AF",
                },
            },
            tooltip: {
                backgroundColor: "#18181B",
                titleColor: "#9CA3AF",
                bodyColor: "#fff",
                bodyFont: {
                    weight: "bold" as const,
                },
                padding: 12,
                cornerRadius: 12,
                displayColors: true,
                usePointStyle: true,
                callbacks: {
                    label: function (context: any) {
                        return ` ${context.dataset.label}: ${formatCurrency(context.raw)}`;
                    },
                },
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: "rgba(107, 114, 128, 0.1)",
                    drawTicks: false,
                },
                border: {
                    display: false,
                    dash: [5, 5],
                },
                ticks: {
                    color: "#9CA3AF",
                    padding: 10,
                    callback: function (value: string | number) {
                        if (typeof value === "number") {
                            if (value >= 1000000) return "Rp" + (value / 1000000).toFixed(1) + "M";
                            if (value >= 1000) return "Rp" + (value / 1000).toFixed(0) + "k";
                            return "Rp" + value;
                        }
                        return value;
                    },
                },
            },
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    color: "#9CA3AF",
                    padding: 10,
                },
            },
        },
    };

    return <Line data={data} options={options} />;
}

