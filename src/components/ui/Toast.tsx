"use client";

import React from "react";
import { useToast, ToastType } from "@/context/ToastContext";
import clsx from "clsx";

export default function ToastContainer() {
    const { toasts, removeToast } = useToast();

    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
            {toasts.map((toast) => (
                <ToastItem
                    key={toast.id}
                    id={toast.id}
                    message={toast.message}
                    type={toast.type}
                    onClose={removeToast}
                />
            ))}
        </div>
    );
}

interface ToastItemProps {
    id: string;
    message: string;
    type: ToastType;
    onClose: (id: string) => void;
}

function ToastItem({ id, message, type, onClose }: ToastItemProps) {
    const icons: Record<ToastType, string> = {
        success: "check_circle",
        error: "error",
        warning: "warning",
        info: "info",
    };

    const colors: Record<ToastType, string> = {
        success: "border-green-500 bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-400",
        error: "border-red-500 bg-red-50 dark:bg-red-900/10 text-red-700 dark:text-red-400",
        warning: "border-yellow-500 bg-yellow-50 dark:bg-yellow-900/10 text-yellow-700 dark:text-yellow-400",
        info: "border-blue-500 bg-blue-50 dark:bg-blue-900/10 text-blue-700 dark:text-blue-400",
    };

    return (
        <div
            className={clsx(
                "pointer-events-auto flex items-center min-w-[320px] max-w-md p-4 rounded-2xl border-l-4 shadow-xl shadow-black/5 animate-in slide-in-from-right fade-in duration-300",
                colors[type]
            )}
        >
            <span className="material-icons-round mr-3 text-2xl flex-shrink-0">
                {icons[type]}
            </span>
            <p className="flex-1 font-medium text-sm leading-relaxed">{message}</p>
            <button
                onClick={() => onClose(id)}
                className="ml-4 p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
                <span className="material-icons-round text-lg">close</span>
            </button>
        </div>
    );
}
