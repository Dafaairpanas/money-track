"use client";

import { useState } from "react";
import Header from "@/components/Header";
import { useWalletsWithBalance } from "@/hooks/useWallets";
import { createWallet, updateWallet, deleteWallet } from "@/services/walletService";
import { formatCurrency } from "@/lib/utils";
import clsx from "clsx";
import type { Wallet } from "@/lib/types";

export default function MyWallets() {
    const wallets = useWalletsWithBalance();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);

    // Form State
    const [name, setName] = useState("");
    const [initialBalance, setInitialBalance] = useState("");
    const [color, setColor] = useState("#10B981");
    const [icon, setIcon] = useState("account_balance_wallet");

    const resetForm = () => {
        setName("");
        setInitialBalance("");
        setColor("#10B981");
        setIcon("account_balance_wallet");
        setEditingWallet(null);
    };

    const openAddModal = () => {
        resetForm();
        setIsModalOpen(true);
    };

    const openEditModal = (wallet: Wallet) => {
        setEditingWallet(wallet);
        setName(wallet.name);
        setInitialBalance(wallet.initialBalance.toString());
        setColor(wallet.color);
        setIcon(wallet.icon);
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!name) return alert("Nama dompet wajib diisi");

        try {
            if (editingWallet) {
                // Update
                await updateWallet(editingWallet.id, {
                    name,
                    color,
                    icon,
                    initialBalance: parseFloat(initialBalance) || 0,
                });
            } else {
                // Create
                await createWallet({
                    name,
                    color,
                    icon,
                    initialBalance: parseFloat(initialBalance) || 0,
                });
            }
            setIsModalOpen(false);
            resetForm();
        } catch (err) {
            console.error(err);
            alert("Gagal menyimpan dompet");
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm("Apakah Anda yakin? Seluruh transaksi di dompet ini akan tetap ada namun periksa kembali referensinya.")) {
            await deleteWallet(id);
        }
    };

    // Predefined icons and colors
    const icons = ["account_balance_wallet", "account_balance", "credit_card", "payments", "savings", "attach_money"];
    const colors = ["#10B981", "#3B82F6", "#6366F1", "#8B5CF6", "#EC4899", "#EF4444", "#F59E0B", "#F97316"];

    return (
        <>
            <Header title="Dompet Saya" subtitle="Kelola sumber dana Anda." />
            <div className="p-4 md:p-8 max-w-7xl mx-auto pb-safe">
                {/* Add Button */}
                <button
                    onClick={openAddModal}
                    className="mb-8 flex items-center px-6 py-3 bg-primary text-secondary rounded-xl font-bold shadow-lg hover:bg-primary-hover hover:-translate-y-1 transition-all"
                >
                    <span className="material-icons-round mr-2">add</span>
                    Tambah Dompet Baru
                </button>

                {/* Wallets Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {wallets.map((wallet) => (
                        <div
                            key={wallet.id}
                            className="bg-card-light dark:bg-card-dark rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 relative group"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div
                                    className="h-12 w-12 rounded-xl flex items-center justify-center text-white shadow-lg"
                                    style={{ backgroundColor: wallet.color }}
                                >
                                    <span className="material-icons-round text-2xl">{wallet.icon}</span>
                                </div>
                                <div className="flex space-x-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => openEditModal(wallet)}
                                        className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-primary hover:text-secondary transition-colors"
                                    >
                                        <span className="material-icons-round text-sm">edit</span>
                                    </button>
                                    <button
                                        onClick={() => handleDelete(wallet.id)}
                                        className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-500 hover:text-white transition-colors"
                                    >
                                        <span className="material-icons-round text-sm">delete</span>
                                    </button>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-text-main-light dark:text-text-main-dark mb-1">
                                    {wallet.name}
                                </h3>
                                <p className="text-sm text-text-sub-light dark:text-text-sub-dark mb-4">
                                    Awal: {formatCurrency(wallet.initialBalance)}
                                </p>
                                <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                                    <p className="text-xs text-text-sub-light dark:text-text-sub-dark uppercase tracking-wider font-semibold">
                                        Saldo Saat Ini
                                    </p>
                                    <p className="text-2xl font-extrabold text-primary mt-1">
                                        {formatCurrency(wallet.currentBalance)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}

                    {wallets.length === 0 && (
                        <div className="col-span-full py-12 text-center text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700">
                            <span className="material-icons-round text-4xl mb-2 opacity-50">account_balance_wallet</span>
                            <p>Dompet tidak ditemukan. Buat satu untuk memulai!</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Overlay */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-card-dark w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-800">
                            <h2 className="text-xl font-bold text-text-main-light dark:text-text-main-dark">
                                {editingWallet ? "Edit Dompet" : "Tambah Dompet Baru"}
                            </h2>
                        </div>

                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-text-main-light dark:text-text-main-dark focus:ring-2 focus:ring-primary outline-none"
                                    placeholder="contoh: Dompet Utama"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Saldo Awal</label>
                                <input
                                    type="number"
                                    value={initialBalance}
                                    onChange={(e) => setInitialBalance(e.target.value)}
                                    className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-text-main-light dark:text-text-main-dark focus:ring-2 focus:ring-primary outline-none"
                                    placeholder="0"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Warna</label>
                                <div className="flex flex-wrap gap-2">
                                    {colors.map((c) => (
                                        <button
                                            key={c}
                                            onClick={() => setColor(c)}
                                            className={clsx(
                                                "w-8 h-8 rounded-full border-2 transition-all",
                                                color === c ? "border-text-main-light dark:border-white scale-110" : "border-transparent opacity-70 hover:opacity-100"
                                            )}
                                            style={{ backgroundColor: c }}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Ikon</label>
                                <div className="flex flex-wrap gap-2">
                                    {icons.map((ic) => (
                                        <button
                                            key={ic}
                                            onClick={() => setIcon(ic)}
                                            className={clsx(
                                                "w-10 h-10 rounded-lg flex items-center justify-center border transition-all",
                                                icon === ic ? "border-primary bg-primary/10 text-primary" : "border-gray-200 dark:border-gray-700 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                                            )}
                                        >
                                            <span className="material-icons-round">{ic}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="p-6 bg-gray-50 dark:bg-[#1a1a1a] flex gap-3">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="flex-1 py-2 px-4 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleSave}
                                className="flex-1 py-2 px-4 rounded-xl font-bold text-secondary bg-primary hover:bg-primary-hover shadow-lg shadow-primary/20 transition-colors"
                            >
                                Simpan Dompet
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
