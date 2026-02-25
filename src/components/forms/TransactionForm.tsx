"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/context/ToastContext";
import clsx from "clsx";
import { useCategoriesByType } from "@/hooks/useCategories";
import { useWalletsWithBalance } from "@/hooks/useWallets";
import { parseDateString, toDateInputValue, now } from "@/lib/utils";
import type { TransactionType, Transaction, WalletWithBalance } from "@/lib/types";

interface TransactionFormProps {
    initialData?: Transaction;
    onSubmit: (data: {
        type: TransactionType;
        amount: number;
        categoryId: string;
        walletId: string;
        date: number;
        note: string;
    }) => Promise<void>;
    onCancel?: () => void;
    title: string;
}

export default function TransactionForm({
    initialData,
    onSubmit,
    onCancel,
    title,
}: TransactionFormProps) {
    const router = useRouter();
    const { showToast } = useToast();
    const [type, setType] = useState<TransactionType>(
        initialData?.type || "expense"
    );
    const [amount, setAmount] = useState(
        initialData ? initialData.amount.toString() : ""
    );
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
        initialData?.categoryId || null
    );
    const [selectedWalletId, setSelectedWalletId] = useState<string | null>(
        initialData?.walletId || null
    );
    const [date, setDate] = useState(
        initialData ? toDateInputValue(initialData.date) : toDateInputValue(now())
    );
    const [note, setNote] = useState(initialData?.note || "");
    const [isSaving, setIsSaving] = useState(false);

    const categories = useCategoriesByType(type);
    const wallets = useWalletsWithBalance();

    // Auto-select first wallet if none selected (only for new transactions)
    useEffect(() => {
        if (!initialData && !selectedWalletId && wallets.length > 0) {
            setSelectedWalletId(wallets[0].id);
        }
    }, [wallets, selectedWalletId, initialData]);

    // Reset category if not found in new type list (unless it's initial load)
    useEffect(() => {
        if (
            selectedCategoryId &&
            categories.length > 0 &&
            !categories.find((c) => c.id === selectedCategoryId)
        ) {
            // Only reset if we are switching types manually, not on initial load
            if (initialData?.type !== type) {
                setSelectedCategoryId(null);
            }
        }
    }, [type, categories, selectedCategoryId, initialData]);

    const handleAmountChange = (value: string) => {
        const numericValue = value.replace(/[^0-9]/g, "");
        setAmount(numericValue);
    };

    const formatDisplayAmount = (value: string): string => {
        if (!value || value === "0") return "Rp 0";
        const num = parseInt(value, 10);
        return `Rp ${num.toLocaleString("id-ID")}`;
    };

    const handleSubmit = async () => {
        const numericAmount = parseInt(amount, 10);
        if (!numericAmount || numericAmount <= 0) {
            showToast("Masukkan nominal yang valid!", "warning");
            return;
        }
        if (!selectedCategoryId) {
            showToast("Pilih kategori!", "warning");
            return;
        }
        if (!selectedWalletId) {
            showToast("Pilih dompet!", "warning");
            return;
        }

        // Check balance for expenses
        if (type === "expense") {
            const wallet = wallets.find((w: WalletWithBalance) => w.id === selectedWalletId);
            if (wallet && numericAmount > wallet.currentBalance) {
                showToast(
                    `Saldo tidak mencukupi! Saldo saat ini di ${wallet.name
                    } adalah ${formatDisplayAmount(wallet.currentBalance.toString())}`,
                    "error"
                );
                return;
            }
        }

        setIsSaving(true);
        try {
            await onSubmit({
                type,
                amount: numericAmount,
                categoryId: selectedCategoryId,
                walletId: selectedWalletId,
                date: parseDateString(date),
                note,
            });
        } catch (err) {
            console.error(err);
            showToast("Gagal menyimpan transaksi!", "error");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold text-center mb-6 text-text-main-light dark:text-text-main-dark">
                {title}
            </h1>

            {/* Type Toggle */}
            <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mb-8 relative">
                <div
                    className={clsx(
                        "w-1/2 h-full absolute top-0 p-1 transition-all duration-300 ease-in-out",
                        type === "expense" ? "left-0" : "left-1/2"
                    )}
                >
                    <div className="w-full h-full bg-primary rounded-lg shadow-sm"></div>
                </div>
                <button
                    onClick={() => setType("expense")}
                    className={clsx(
                        "flex-1 relative z-10 py-2.5 text-sm font-bold text-center transition-colors rounded-lg",
                        type === "expense"
                            ? "text-secondary"
                            : "text-gray-500 dark:text-gray-400"
                    )}
                >
                    Pengeluaran
                </button>
                <button
                    onClick={() => setType("income")}
                    className={clsx(
                        "flex-1 relative z-10 py-2.5 text-sm font-bold text-center transition-colors rounded-lg",
                        type === "income"
                            ? "text-secondary"
                            : "text-gray-500 dark:text-gray-400"
                    )}
                >
                    Pemasukan
                </button>
            </div>

            {/* Amount Input */}
            <div className="mb-8 text-center group">
                <label
                    className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2"
                    htmlFor="amount"
                >
                    Nominal
                </label>
                <div className="relative inline-block w-full">
                    <input
                        className="w-full text-center text-5xl font-extrabold bg-transparent border-none focus:ring-0 p-0 text-text-main-light dark:text-text-main-dark placeholder-gray-300 dark:placeholder-gray-600 outline-none"
                        id="amount"
                        placeholder="Rp 0"
                        type="text"
                        value={formatDisplayAmount(amount)}
                        onChange={(e) => handleAmountChange(e.target.value)}
                    />
                    <span className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-16 h-1 bg-primary rounded-full opacity-50 group-hover:w-32 group-hover:opacity-100 transition-all duration-300"></span>
                </div>
            </div>

            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Date Input */}
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Tanggal
                        </label>
                        <div className="relative">
                            <input
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all cursor-pointer"
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                            />
                            <span className="material-icons-round absolute left-3 top-3.5 text-gray-400 pointer-events-none">
                                event
                            </span>
                        </div>
                    </div>

                    {/* Wallet Select */}
                    <div className="relative">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Sumber Dompet
                        </label>
                        <div className="relative">
                            <select
                                className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white appearance-none focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all cursor-pointer"
                                value={selectedWalletId || ""}
                                onChange={(e) => setSelectedWalletId(e.target.value)}
                            >
                                <option value="" disabled>
                                    Pilih Dompet
                                </option>
                                {wallets.map((w: WalletWithBalance) => (
                                    <option key={w.id} value={w.id}>
                                        {w.name}
                                    </option>
                                ))}
                            </select>
                            <span className="material-icons-round absolute left-3 top-3.5 text-gray-400 pointer-events-none">
                                account_balance_wallet
                            </span>
                            <span className="material-icons-round absolute right-3 top-3.5 text-gray-400 pointer-events-none">
                                expand_more
                            </span>
                        </div>
                    </div>
                </div>

                {/* Kategori */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        Kategori
                    </label>
                    <div className="grid grid-cols-4 gap-3">
                        {categories.map((cat) => {
                            const isActive = selectedCategoryId === cat.id;
                            return (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategoryId(cat.id)}
                                    className={clsx(
                                        "flex flex-col items-center justify-center p-3 rounded-xl border transition-all group focus:outline-none focus:ring-2 focus:ring-primary ring-offset-2 dark:ring-offset-card-dark",
                                        isActive
                                            ? "border-2 border-primary bg-yellow-50 dark:bg-yellow-900/10"
                                            : "border-gray-200 dark:border-gray-700 hover:border-primary dark:hover:border-primary hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
                                    )}
                                >
                                    <div
                                        className={clsx(
                                            "w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors",
                                            isActive
                                                ? "bg-primary text-secondary"
                                                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 group-hover:bg-primary group-hover:text-secondary"
                                        )}
                                    >
                                        <span className="material-icons-round text-xl">
                                            {cat.icon}
                                        </span>
                                    </div>
                                    <span
                                        className={clsx(
                                            "text-xs transition-colors truncate w-full text-center",
                                            isActive
                                                ? "font-bold text-secondary dark:text-white"
                                                : "font-medium text-gray-600 dark:text-gray-400 group-hover:text-secondary dark:group-hover:text-primary"
                                        )}
                                    >
                                        {cat.name}
                                    </span>
                                </button>
                            );
                        })}
                        {categories.length === 0 && (
                            <p className="col-span-4 text-center text-gray-400 text-sm py-4">
                                Belum ada kategori
                            </p>
                        )}
                    </div>
                </div>

                {/* Note Input */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Catatan (Opsional)
                    </label>
                    <div className="relative">
                        <input
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                            placeholder="Untuk keperluan apa?"
                            type="text"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                        />
                        <span className="material-icons-round absolute left-3 top-3.5 text-gray-400 pointer-events-none">
                            edit
                        </span>
                    </div>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="flex gap-4 mt-8 pt-8 border-t border-gray-100 dark:border-gray-800">
                <button
                    onClick={() => onCancel ? onCancel() : router.back()}
                    className="flex-1 py-3.5 px-6 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                    Batal
                </button>
                <button
                    onClick={handleSubmit}
                    disabled={isSaving}
                    className={clsx(
                        "flex-1 py-3.5 px-6 rounded-xl font-bold text-white bg-secondary hover:bg-black dark:bg-primary dark:text-secondary dark:hover:bg-primary-hover shadow-lg shadow-black/10 transition-all transform hover:-translate-y-0.5",
                        isSaving && "opacity-50 cursor-not-allowed"
                    )}
                >
                    {isSaving ? "Menyimpan..." : "Simpan Transaksi"}
                </button>
            </div>
        </div>
    );
}
