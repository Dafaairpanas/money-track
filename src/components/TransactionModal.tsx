"use client";

import { useTransactionModal } from "@/context/TransactionModalContext";
import Modal from "@/components/ui/Modal";
import TransactionForm from "@/components/forms/TransactionForm";
import { createTransaction } from "@/services/transactionService";

export default function TransactionModal() {
    const { isOpen, closeModal } = useTransactionModal();

    const handleSubmit = async (data: any) => {
        try {
            await createTransaction(data);
            closeModal();
        } catch (err) {
            console.error("Fatal form error:", err);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={closeModal}>
            <TransactionForm
                title="Tambah Transaksi"
                onSubmit={handleSubmit}
                onCancel={closeModal}
            />
        </Modal>
    );
}
