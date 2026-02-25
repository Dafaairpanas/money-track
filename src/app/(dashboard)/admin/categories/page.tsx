"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { useCategoriesByType } from "@/hooks/useCategories";
import { createCategory, updateCategory, deleteCategory } from "@/services/categoryService";
import { useToast } from "@/context/ToastContext";
import clsx from "clsx";
import type { Category, TransactionType, CategoryInput } from "@/lib/types";

export default function CategoryManagementPage() {
    const { isAdmin, loading } = useAuth();
    const router = useRouter();
    const { showToast } = useToast();
    const [type, setType] = useState<TransactionType>("expense");
    const categories = useCategoriesByType(type);

    // UI State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [formData, setFormData] = useState<CategoryInput>({
        name: "",
        icon: "category",
        color: "#fbbf24",
        type: "expense"
    });

    useEffect(() => {
        if (!loading && !isAdmin) {
            router.push("/");
        }
    }, [isAdmin, loading, router]);

    const handleOpenAdd = () => {
        setEditingCategory(null);
        setFormData({
            name: "",
            icon: "category",
            color: type === "expense" ? "#ef4444" : "#10b981",
            type: type
        });
        setIsModalOpen(true);
    };

    const handleOpenEdit = (cat: Category) => {
        setEditingCategory(cat);
        setFormData({
            name: cat.name,
            icon: cat.icon,
            color: cat.color,
            type: cat.type
        });
        setIsModalOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            showToast("Nama kategori tidak boleh kosong", "warning");
            return;
        }

        try {
            if (editingCategory) {
                await updateCategory(editingCategory.id, formData);
                showToast("Kategori diperbarui", "success");
            } else {
                await createCategory(formData);
                showToast("Kategori baru ditambahkan", "success");
            }
            setIsModalOpen(false);
        } catch (error) {
            console.error("Error saving category:", error);
            showToast("Gagal menyimpan kategori", "error");
        }
    };

    const handleDelete = async (cat: Category) => {
        if (!confirm(`Hapus kategori "${cat.name}"?`)) return;

        try {
            await deleteCategory(cat.id);
            showToast("Kategori dihapus", "success");
        } catch (error) {
            console.error("Error deleting category:", error);
            showToast("Gagal menghapus kategori", "error");
        }
    };

    if (loading || !isAdmin) {
        return (
            <div className="flex justify-center p-12">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="pb-20 md:pb-8">
            <Header title="Manajemen Kategori" />

            <div className="p-6">
                <div className="bg-card-light dark:bg-card-dark rounded-3xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-bold">Daftar Kategori</h2>
                            <p className="text-sm text-text-sub-light dark:text-text-sub-dark">
                                Kelola kategori pemasukan dan pengeluaran sistem (Local & Cloud Sync).
                            </p>
                        </div>

                        <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                            <button
                                onClick={() => setType("expense")}
                                className={clsx(
                                    "px-4 py-2 text-xs font-bold rounded-lg transition-all",
                                    type === "expense" ? "bg-white dark:bg-gray-700 text-secondary shadow-sm" : "text-gray-400"
                                )}
                            >
                                Pengeluaran
                            </button>
                            <button
                                onClick={() => setType("income")}
                                className={clsx(
                                    "px-4 py-2 text-xs font-bold rounded-lg transition-all",
                                    type === "income" ? "bg-white dark:bg-gray-700 text-secondary shadow-sm" : "text-gray-400"
                                )}
                            >
                                Pemasukan
                            </button>
                        </div>
                    </div>

                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {categories.map((cat) => (
                                <div
                                    key={cat.id}
                                    className="flex items-center justify-between p-4 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-primary/30 transition-all group bg-white dark:bg-gray-900/40 shadow-sm"
                                >
                                    <div className="flex items-center space-x-3">
                                        <div
                                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md shadow-inner"
                                            style={{ backgroundColor: cat.color }}
                                        >
                                            <span className="material-icons-round text-xl">{cat.icon}</span>
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm">{cat.name}</p>
                                            <p className="text-[10px] text-gray-400 uppercase tracking-widest">{cat.type}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleOpenEdit(cat)}
                                            className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                                        >
                                            <span className="material-icons-round text-sm">edit</span>
                                        </button>
                                        <button
                                            onClick={() => handleDelete(cat)}
                                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                        >
                                            <span className="material-icons-round text-sm">delete</span>
                                        </button>
                                    </div>
                                </div>
                            ))}

                            <button
                                onClick={handleOpenAdd}
                                className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800 hover:border-primary/50 text-gray-400 hover:text-primary transition-all hover:bg-primary/5 group"
                            >
                                <span className="material-icons-round text-3xl mb-1 group-hover:scale-110 transition-transform">add_circle</span>
                                <span className="text-xs font-bold">Tambah Baru</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Simple Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-card-dark rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                            <h3 className="text-xl font-bold">{editingCategory ? "Edit Kategori" : "Tambah Kategori"}</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <span className="material-icons-round">close</span>
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Nama Kategori</label>
                                <input
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 outline-none focus:ring-2 focus:ring-primary"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="Contoh: Belanja, Gaji..."
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Ikon (Material)</label>
                                    <input
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 outline-none focus:ring-2 focus:ring-primary"
                                        value={formData.icon}
                                        onChange={e => setFormData({ ...formData, icon: e.target.value })}
                                        placeholder="shopping_bag, sports_esports..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 ml-1">Warna (Hex)</label>
                                    <div className="flex items-center space-x-2">
                                        <input
                                            type="color"
                                            className="w-10 h-10 p-0 rounded-lg border-none outline-none cursor-pointer"
                                            value={formData.color}
                                            onChange={e => setFormData({ ...formData, color: e.target.value })}
                                        />
                                        <input
                                            className="flex-1 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 outline-none text-xs font-mono"
                                            value={formData.color}
                                            onChange={e => setFormData({ ...formData, color: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 py-3 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 text-sm font-bold text-secondary bg-primary hover:bg-primary-hover rounded-xl shadow-lg shadow-primary/20 transition-all"
                                >
                                    Simpan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
