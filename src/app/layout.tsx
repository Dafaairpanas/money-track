import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import AppProvider from "@/context/AppProvider";
import { AuthProvider } from "@/context/AuthContext";
import { TransactionModalProvider } from "@/context/TransactionModalContext";
import TransactionModal from "@/components/TransactionModal";
import { ToastProvider } from "@/context/ToastContext";
import ToastContainer from "@/components/ui/Toast";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MyUwang",
  description: "Catat pemasukan dan pengeluaran Anda dengan mudah.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#EAB308",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/icon?family=Material+Icons+Round"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${inter.variable} font-sans antialiased bg-background-light dark:bg-background-dark text-text-main-light dark:text-text-main-dark transition-colors duration-200`}
      >
        <AuthProvider>
          <ToastProvider>
            <AppProvider>
              <TransactionModalProvider>
                {children}
                <TransactionModal />
                <ToastContainer />
              </TransactionModalProvider>
            </AppProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
