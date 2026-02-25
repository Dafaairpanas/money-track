"use client";

import { usePathname } from "next/navigation";
import clsx from "clsx";

import { useSidebar } from "@/context/SidebarContext";
import { useAuth } from "@/context/AuthContext";

const menuItems = [
    { icon: "dashboard", label: "Dashboard", href: "/" },
    { icon: "account_balance", label: "Dompet Saya", href: "/wallets" },
    { icon: "receipt_long", label: "Transaksi", href: "/transactions" },
    { icon: "bar_chart", label: "Analisis", href: "/analytics" },
];

const adminItems = [
    { icon: "people", label: "Manajemen User", href: "/admin/users" },
    { icon: "category", label: "Manajemen Kategori", href: "/admin/categories" },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { isCollapsed } = useSidebar();
    const { isAdmin } = useAuth();

    return (
        <aside
            className={clsx(
                "bg-secondary text-white hidden md:flex flex-col h-full shadow-xl z-20 transition-all duration-300 ease-in-out relative",
                isCollapsed ? "w-20" : "w-64"
            )}
        >
            <div className={clsx(
                "p-6 flex items-center transition-all duration-300",
                isCollapsed ? "justify-center" : "space-x-3"
            )}>
                <div className="bg-primary rounded-lg p-2 flex-shrink-0">
                    <span className="material-icons-round text-secondary">
                        account_balance_wallet
                    </span>
                </div>
                {!isCollapsed && (
                    <h1 className="text-xl font-bold tracking-tight animate-in fade-in duration-500">MyUwang</h1>
                )}
            </div>

            <nav className="flex-1 px-4 py-4 space-y-2 overflow-x-hidden">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <a
                            key={item.href}
                            href={item.href}
                            className={clsx(
                                "flex items-center rounded-xl transition-all duration-300 group overflow-hidden whitespace-nowrap",
                                isCollapsed ? "justify-center px-0 py-3 mx-2" : "px-4 py-3",
                                isActive
                                    ? "bg-primary text-secondary shadow-lg shadow-primary/30 scale-[1.02]"
                                    : "text-gray-400 hover:text-white hover:bg-white/5"
                            )}
                            title={isCollapsed ? item.label : ""}
                        >
                            <span
                                className={clsx(
                                    "material-icons-round transition-all duration-300 flex-shrink-0",
                                    isActive ? "text-secondary" : "group-hover:text-primary",
                                    isCollapsed ? "" : "mr-3"
                                )}
                            >
                                {item.icon}
                            </span>
                            {!isCollapsed && (
                                <span className="font-medium animate-in slide-in-from-left-2 fade-in duration-300">
                                    {item.label}
                                </span>
                            )}
                        </a>
                    );
                })}

                {isAdmin && (
                    <div className="pt-4 mt-4 border-t border-white/10">
                        {!isCollapsed && (
                            <p className="px-4 mb-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                                Sistem Admin
                            </p>
                        )}
                        {adminItems.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    className={clsx(
                                        "flex items-center rounded-xl transition-all duration-300 group overflow-hidden whitespace-nowrap",
                                        isCollapsed ? "justify-center px-0 py-3 mx-2" : "px-4 py-3",
                                        isActive
                                            ? "bg-primary text-secondary shadow-lg shadow-primary/30 scale-[1.02]"
                                            : "text-gray-400 hover:text-white hover:bg-white/5"
                                    )}
                                    title={isCollapsed ? item.label : ""}
                                >
                                    <span
                                        className={clsx(
                                            "material-icons-round transition-all duration-300 flex-shrink-0",
                                            isActive ? "text-secondary" : "group-hover:text-primary",
                                            isCollapsed ? "" : "mr-3"
                                        )}
                                    >
                                        {item.icon}
                                    </span>
                                    {!isCollapsed && (
                                        <span className="font-medium animate-in slide-in-from-left-2 fade-in duration-300">
                                            {item.label}
                                        </span>
                                    )}
                                </a>
                            );
                        })}
                    </div>
                )}
            </nav>
        </aside>
    );
}
