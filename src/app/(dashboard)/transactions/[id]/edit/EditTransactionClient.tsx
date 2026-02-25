"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import TransactionForm from "@/components/forms/TransactionForm";
import { getTransactionById, updateTransaction } from "@/services/transactionService";
import { useRouter } from "next/navigation";
import type { Transaction } from "@/lib/types";

export default function EditTransactionClient({ id }: { id: string }) {
    const router = useRouter();
    const [transaction, setTransaction] = useState<Transaction | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        async function load() {
            try {
                if (!id) return;

                const tx = await getTransactionById(id);
                if (mounted && tx) {
                    setTransaction(tx);
                } else if (mounted) {
                    alert("Transaksi tidak ditemukan");
                    router.push("/transactions");
                }
            } catch (error) {
                console.error("Failed to load transaction:", error);
                if (mounted) router.push("/transactions");
            } finally {
                if (mounted) setIsLoading(false);
            }
        }

        load();

        return () => { mounted = false; };
    }, [id, router]);

    if (isLoading) {
        return (
            <div className="flex justify-center p-12">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
        );
    }

    if (!transaction) return null;

    return (
        <>
            <Header title="Edit Transaksi" />
            <TransactionForm
                title="Edit Transaksi"
                initialData={transaction}
                onSubmit={async (data) => {
                    await updateTransaction(transaction.id, data);
                    router.back();
                }}
            />
        </>
    );
}
