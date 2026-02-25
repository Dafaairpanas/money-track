"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
    User,
    onAuthStateChanged,
    signInWithPopup,
    GoogleAuthProvider,
    signOut as firebaseSignOut
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import db from "@/lib/db";
import { syncFromCloud } from "@/services/syncService";
import { syncUserProfile } from "@/services/userService";

interface AuthContextType {
    user: User | null;
    loading: boolean;
    isAdmin: boolean;
    signInWithGoogle: () => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    isAdmin: false,
    signInWithGoogle: async () => { },
    signOut: async () => { },
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    // List of admin emails (can be moved to env or db later)
    const ADMIN_EMAILS = [
        "dafaoffic@gmail.com", // Placeholder
        "user@example.com",  // Placeholder
        process.env.NEXT_PUBLIC_ADMIN_EMAIL
    ].filter(Boolean) as string[];

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser: User | null) => {
            setUser(currentUser);
            if (currentUser) {
                // Sync profile and check role
                try {
                    const profile = await syncUserProfile(currentUser);
                    setIsAdmin(profile.role === 'admin' || ADMIN_EMAILS.includes(currentUser.email || ""));
                } catch (error) {
                    console.error("Error syncing profile:", error);
                    setIsAdmin(ADMIN_EMAILS.includes(currentUser.email || ""));
                }
            } else {
                setIsAdmin(false);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
        const provider = new GoogleAuthProvider();
        try {
            console.log("Attempting to sign in with Google...");
            const result = await signInWithPopup(auth, provider);
            console.log("Sign in successful:", result.user);

            // Sync data from cloud after login
            try {
                await syncFromCloud();
            } catch (syncError) {
                console.error("Initial sync failed:", syncError);
            }
        } catch (error: any) {
            console.error("Error signing in with Google:", error);
            console.error("Error code:", error.code);
            console.error("Error message:", error.message);
            alert(`Login failed: ${error.message}`);
            throw error;
        }
    };

    const signOut = async () => {
        try {
            await firebaseSignOut(auth);
            // Clear local data to ensure privacy/isolation
            await Promise.all([
                db.wallets.clear(),
                db.categories.clear(),
                db.transactions.clear(),
                db.syncQueue.clear(),
            ]);
            // Reload page to reset state and re-seed defaults if needed
            window.location.reload();
        } catch (error) {
            console.error("Error signing out", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, isAdmin, signInWithGoogle, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
