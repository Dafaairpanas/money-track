"use client";

import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useTransactionModal } from "@/context/TransactionModalContext";

const leftNavItems = [
    { icon: "dashboard", label: "Beranda", href: "/" },
    { icon: "bar_chart", label: "Analisis", href: "/analytics" },
];

const rightNavItems = [
    { icon: "account_balance_wallet", label: "Dompet", href: "/wallets" },
    { icon: "receipt_long", label: "Riwayat", href: "/transactions" },
];

export default function BottomNav() {
    const pathname = usePathname();
    const { openModal } = useTransactionModal();

    const NavItem = ({ item }: { item: typeof leftNavItems[0] }) => {
        const isActive = pathname === item.href;
        return (
            <a
                href={item.href}
                className={clsx(
                    "flex flex-col items-center justify-center space-y-1 transition-all flex-1 min-h-[52px] min-w-[52px] py-2 active:scale-90",
                    isActive ? "text-primary translate-y-[-4px]" : "text-gray-400"
                )}
            >
                <span className={clsx(
                    "material-icons-round text-2xl",
                    isActive ? "" : "opacity-70"
                )}>
                    {item.icon}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider leading-none">
                    {item.label}
                </span>
            </a>
        );
    };

    return (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50">
            {/* Centered FAB */}
            <div className="absolute left-1/2 -top-7 -translate-x-1/2">
                <button
                    onClick={openModal}
                    className="h-16 w-16 rounded-full bg-[#1a1a1a] dark:bg-[#2a2a2a] text-white flex items-center justify-center shadow-[0_8px_16px_rgba(0,0,0,0.3)] border-4 border-white dark:border-card-dark active:scale-90 transition-all"
                >
                    <span className="material-icons-round text-3xl font-light">add</span>
                </button>
            </div>

            {/* Nav Bar */}
            <nav className="bg-card-light dark:bg-card-dark border-t border-gray-100 dark:border-gray-800 px-2 py-1 flex justify-between items-center pb-safe-offset-1">
                <div className="flex flex-1 justify-around">
                    {leftNavItems.map((item) => (
                        <NavItem key={item.href} item={item} />
                    ))}
                </div>

                {/* Spacer for FAB */}
                <div className="w-18" />

                <div className="flex flex-1 justify-around">
                    {rightNavItems.map((item) => (
                        <NavItem key={item.href} item={item} />
                    ))}
                </div>
            </nav>
        </div>
    );
}
