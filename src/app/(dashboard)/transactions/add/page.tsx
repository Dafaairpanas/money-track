"use client";

import Header from "@/components/Header";
import TransactionForm from "@/components/forms/TransactionForm";
import { createTransaction } from "@/services/transactionService";
import { useRouter } from "next/navigation";

export default function AddTransaction() {
    const router = useRouter();

    return (
        <>
            <Header title="Add Transaction" />
            <TransactionForm
                title="New Transaction"
                onSubmit={async (data) => {
                    await createTransaction(data);
                    router.push("/");
                }}
            />
        </>
    );
}
