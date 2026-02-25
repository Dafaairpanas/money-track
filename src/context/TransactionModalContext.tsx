"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface TransactionModalContextType {
    isOpen: boolean;
    openModal: () => void;
    closeModal: () => void;
}

const TransactionModalContext = createContext<TransactionModalContextType>({
    isOpen: false,
    openModal: () => { },
    closeModal: () => { },
});

export function TransactionModalProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);

    const openModal = () => setIsOpen(true);
    const closeModal = () => setIsOpen(false);

    return (
        <TransactionModalContext.Provider value={{ isOpen, openModal, closeModal }}>
            {children}
        </TransactionModalContext.Provider>
    );
}

export const useTransactionModal = () => useContext(TransactionModalContext);
