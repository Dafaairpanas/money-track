"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LoginPage() {
    const { user, signInWithGoogle, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user) {
            router.push("/");
        }
    }, [user, loading, router]);

    return (
        <div className="min-h-screen bg-background-light dark:bg-background-dark flex flex-col items-center justify-center p-4">
            <div className="bg-card-light dark:bg-card-dark p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100 dark:border-gray-800 text-center">
                <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg rotate-3">
                    <span className="material-icons-round text-3xl text-secondary">
                        account_balance_wallet
                    </span>
                </div>
                <h1 className="text-2xl font-bold text-text-main-light dark:text-text-main-dark mb-2">
                    Selamat datang di MyUwang
                </h1>
                <p className="text-text-sub-light dark:text-text-sub-dark mb-8">
                    Manajer keuangan pribadi dengan sistem offline-first. Sinkronisasi antar perangkat dengan aman.
                </p>

                <button
                    onClick={signInWithGoogle}
                    className="w-full flex items-center justify-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-text-main-light dark:text-text-main-dark font-medium py-3 px-4 rounded-xl transition-all shadow-sm hover:shadow-md group"
                >
                    <img
                        src="https://www.google.com/favicon.ico"
                        alt="Google"
                        className="w-5 h-5 mr-3"
                    />
                    Masuk dengan Google
                </button>

                <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                    <p className="text-xs text-text-sub-light dark:text-text-sub-dark">
                        Dengan melanjutkan, Anda menyetujui Ketentuan Layanan dan Kebijakan Privasi kami.
                    </p>
                </div>
            </div>
        </div>
    );
}
