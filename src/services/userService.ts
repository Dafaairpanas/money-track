import { db as firestore } from "@/lib/firebase";
import {
    collection,
    getDocs,
    doc,
    updateDoc,
    query,
    where,
    setDoc,
    getDoc
} from "firebase/firestore";

export interface UserProfile {
    uid: string;
    email: string;
    displayName: string;
    photoURL?: string;
    role: "admin" | "user";
    createdAt: number;
    lastLogin: number;
}

/**
 * Get all users from Firestore
 */
export async function getAllUsers(): Promise<UserProfile[]> {
    const usersRef = collection(firestore, "users_metadata");
    const querySnapshot = await getDocs(usersRef);
    return querySnapshot.docs.map(doc => doc.data() as UserProfile);
}

/**
 * Update user role
 */
export async function updateUserRole(uid: string, role: "admin" | "user"): Promise<void> {
    const userRef = doc(firestore, "users_metadata", uid);
    await updateDoc(userRef, { role });
}

/**
 * Save or update user profile on login
 */
export async function syncUserProfile(user: { uid: string, email: string | null, displayName: string | null, photoURL: string | null }): Promise<UserProfile> {
    const userRef = doc(firestore, "users_metadata", user.uid);
    const userDoc = await getDoc(userRef);

    const now = Date.now();

    if (userDoc.exists()) {
        const existingData = userDoc.data() as UserProfile;
        const updatedData = {
            ...existingData,
            lastLogin: now,
            displayName: user.displayName || existingData.displayName,
            photoURL: user.photoURL || existingData.photoURL,
        };
        await setDoc(userRef, updatedData);
        return updatedData;
    } else {
        const newData: UserProfile = {
            uid: user.uid,
            email: user.email || "",
            displayName: user.displayName || "User",
            photoURL: user.photoURL || undefined,
            role: "user", // Default role
            createdAt: now,
            lastLogin: now,
        };
        await setDoc(userRef, newData);
        return newData;
    }
}
