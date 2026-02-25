"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { getAllUsers, updateUserRole, UserProfile } from "@/services/userService";
import { useToast } from "@/context/ToastContext";
import clsx from "clsx";

export default function UserManagementPage() {
    const { isAdmin, loading, user: currentUser } = useAuth();
    const router = useRouter();
    const { showToast } = useToast();
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [isFetching, setIsFetching] = useState(true);

    useEffect(() => {
        if (!loading && !isAdmin) {
            router.push("/");
            return;
        }

        if (isAdmin) {
            fetchUsers();
        }
    }, [isAdmin, loading, router]);

    const fetchUsers = async () => {
        try {
            setIsFetching(true);
            const data = await getAllUsers();
            setUsers(data);
        } catch (error) {
            console.error("Error fetching users:", error);
            showToast("Gagal mengambil data user", "error");
        } finally {
            setIsFetching(false);
        }
    };

    const handleToggleRole = async (targetUser: UserProfile) => {
        if (targetUser.uid === currentUser?.uid) {
            showToast("Anda tidak bisa mengubah peran Anda sendiri", "error");
            return;
        }

        const newRole = targetUser.role === "admin" ? "user" : "admin";
        const confirmMsg = `Ubah peran ${targetUser.displayName} menjadi ${newRole.toUpperCase()}?`;

        if (!confirm(confirmMsg)) return;

        try {
            await updateUserRole(targetUser.uid, newRole);
            setUsers(prev => prev.map(u => u.uid === targetUser.uid ? { ...u, role: newRole } : u));
            showToast(`Berhasil mengubah peran menjadi ${newRole}`, "success");
        } catch (error) {
            console.error("Error updating role:", error);
            showToast("Gagal mengubah peran user", "error");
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
            <Header title="Manajemen User" />

            <div className="p-6">
                <div className="bg-card-light dark:bg-card-dark rounded-3xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                        <div>
                            <h2 className="text-lg font-bold">Daftar Pengguna</h2>
                            <p className="text-sm text-text-sub-light dark:text-text-sub-dark">
                                Kelola hak akses dan peran pengguna di sistem Cloud.
                            </p>
                        </div>
                        <button
                            onClick={fetchUsers}
                            className="p-2 text-gray-400 hover:text-primary transition-colors"
                            title="Refresh"
                        >
                            <span className={clsx("material-icons-round", isFetching && "animate-spin")}>refresh</span>
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        {isFetching && users.length === 0 ? (
                            <div className="p-12 text-center text-gray-400 italic">Memuat data...</div>
                        ) : users.length === 0 ? (
                            <div className="p-12 text-center text-gray-400 italic">Tidak ada user ditemukan.</div>
                        ) : (
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 dark:bg-gray-900/50">
                                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">User</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Email</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Peran</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {users.map((u) => (
                                        <tr key={u.uid} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/10 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center space-x-3">
                                                    {u.photoURL ? (
                                                        <img src={u.photoURL} alt="" className="w-8 h-8 rounded-full" />
                                                    ) : (
                                                        <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-xs">
                                                            {u.displayName?.charAt(0) || "U"}
                                                        </div>
                                                    )}
                                                    <span className="font-medium">{u.displayName}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                                            <td className="px-6 py-4">
                                                <span className={clsx(
                                                    "px-2 py-1 text-[10px] font-bold rounded-full uppercase",
                                                    u.role === "admin" ? "bg-primary/20 text-primary" : "bg-gray-100 dark:bg-gray-800 text-gray-500"
                                                )}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleToggleRole(u)}
                                                    disabled={u.uid === currentUser?.uid}
                                                    className={clsx(
                                                        "px-3 py-1 text-xs font-bold rounded-lg transition-all border",
                                                        u.role === "admin"
                                                            ? "border-red-100 text-red-500 hover:bg-red-50"
                                                            : "border-primary-light text-primary hover:bg-primary/10",
                                                        u.uid === currentUser?.uid && "opacity-30 cursor-not-allowed"
                                                    )}
                                                >
                                                    {u.role === "admin" ? "Jadikan User" : "Jadikan Admin"}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
