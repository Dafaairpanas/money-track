import { useSyncStatus } from "@/hooks/useSyncStatus";
import { useAuth } from "@/context/AuthContext";
import { useSidebar } from "@/context/SidebarContext";
import clsx from "clsx";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function Header({
    title,
    subtitle,
}: {
    title: string;
    subtitle?: string;
}) {
    const [isDarkMode, setIsDarkMode] = useState(false);
    const { statusText, statusColor, isOnline, isSyncing, pendingCount } =
        useSyncStatus();
    const { user, signOut } = useAuth();
    const { isCollapsed, toggleSidebar } = useSidebar();

    // Initialize theme from localStorage
    useEffect(() => {
        const savedTheme = localStorage.getItem("theme");
        const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

        if (savedTheme === "dark" || (!savedTheme && systemPrefersDark)) {
            setIsDarkMode(true);
            document.documentElement.classList.add("dark");
        } else {
            setIsDarkMode(false);
            document.documentElement.classList.remove("dark");
        }
    }, []);

    const toggleTheme = () => {
        const newMode = !isDarkMode;
        setIsDarkMode(newMode);
        if (newMode) {
            document.documentElement.classList.add("dark");
            localStorage.setItem("theme", "dark");
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.setItem("theme", "light");
        }
    };

    const syncIconMap: Record<string, string> = {
        green: "cloud_done",
        yellow: "cloud_sync",
        blue: "sync",
        red: "cloud_off",
    };

    return (
        <header className="bg-card-light dark:bg-card-dark sticky top-0 z-40 px-4 md:px-8 py-2 md:py-4 flex justify-between items-center shadow-sm">
            <div className="flex items-center">
                {/* Sidebar Toggle */}
                <button
                    onClick={toggleSidebar}
                    className="hidden md:block mr-3 md:mr-6 p-2 rounded-xl bg-background-light dark:bg-background-dark text-gray-500 hover:text-primary transition-all shadow-sm active:scale-95"
                    title={isCollapsed ? "Buka Sidebar" : "Tutup Sidebar"}
                >
                    <span className="material-icons-round">
                        {isCollapsed ? "menu_open" : "menu"}
                    </span>
                </button>

                <div>
                    <h2 className="text-lg md:text-2xl font-bold text-text-main-light dark:text-text-main-dark leading-tight">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="text-xs text-text-sub-light dark:text-text-sub-dark hidden md:block">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>
            <div className="flex items-center space-x-4">
                {/* Sync Status Badge */}
                <div
                    className={clsx(
                        "hidden md:flex items-center text-xs font-medium px-3 py-1 rounded-full",
                        statusColor === "green" &&
                        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                        statusColor === "yellow" &&
                        "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
                        statusColor === "blue" &&
                        "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
                        statusColor === "red" &&
                        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    )}
                >
                    <span
                        className={clsx(
                            "material-icons-round text-sm mr-1",
                            isSyncing && "animate-spin"
                        )}
                    >
                        {statusColor === "red" ? "sync_problem" : (syncIconMap[statusColor] || "cloud_done")}
                    </span>
                    {statusText}
                    {!isOnline && pendingCount > 0 && ` (${pendingCount})`}
                </div>

                {/* Theme Toggle */}
                <button
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    onClick={toggleTheme}
                >
                    <span className="material-icons-round text-text-sub-light dark:text-text-sub-dark">
                        {isDarkMode ? "light_mode" : "dark_mode"}
                    </span>
                </button>

                {/* User Profile Dropdown */}
                {user ? (
                    <div className="relative group">
                        <button className="flex items-center space-x-3 pl-3 md:border-l border-gray-200 dark:border-gray-700 outline-none">
                            <div className="text-right hidden md:block">
                                <p className="text-sm font-bold text-text-main-light dark:text-text-main-dark leading-none">
                                    {user.displayName || "Pengguna"}
                                </p>
                                <p className="text-xs text-text-sub-light dark:text-text-sub-dark mt-0.5">
                                    {user.email}
                                </p>
                            </div>
                            {user.photoURL ? (
                                <img
                                    src={user.photoURL}
                                    alt="Profile"
                                    className="h-9 w-9 rounded-full shadow-md hover:ring-2 ring-primary/20 transition-all object-cover"
                                />
                            ) : (
                                <div className="h-9 w-9 rounded-full bg-primary text-secondary flex items-center justify-center font-bold shadow-md hover:ring-2 ring-primary/20 transition-all">
                                    {user.displayName?.[0] || "U"}
                                </div>
                            )}
                        </button>
                        {/* Dropdown Menu */}
                        <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-card-dark rounded-xl shadow-xl border border-gray-100 dark:border-gray-800 transform scale-95 opacity-0 invisible group-hover:scale-100 group-hover:opacity-100 group-hover:visible transition-all duration-200 origin-top-right z-50">
                            <div className="p-1 space-y-0.5">
                                <button className="w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-left transition-colors">
                                    <span className="material-icons-round text-lg mr-3 text-gray-400">person</span>
                                    Profil
                                </button>
                                <button className="w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-left transition-colors">
                                    <span className="material-icons-round text-lg mr-3 text-gray-400">settings</span>
                                    Pengaturan
                                </button>
                                <div className="h-px bg-gray-100 dark:bg-gray-800 my-1 mx-2"></div>
                                <button
                                    className="w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 text-left transition-colors"
                                    onClick={() => signOut()}
                                >
                                    <span className="material-icons-round text-lg mr-3">logout</span>
                                    Keluar
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <Link href="/login" className="text-sm font-bold text-primary hover:text-primary-hover">
                        Masuk
                    </Link>
                )}
            </div>
        </header>
    );
}
