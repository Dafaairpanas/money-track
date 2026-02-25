import { v4 as uuidv4 } from "uuid";

/**
 * Generate a unique ID (UUID v4)
 */
export function generateId(): string {
    return uuidv4();
}

/**
 * Get current timestamp in milliseconds
 */
export function now(): number {
    return Date.now();
}

/**
 * Format number as Indonesian Rupiah
 */
export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

/**
 * Format timestamp to readable date string
 */
export function formatDate(timestamp: number): string {
    return new Intl.DateTimeFormat("id-ID", {
        year: "numeric",
        month: "short",
        day: "numeric",
    }).format(new Date(timestamp));
}

/**
 * Format timestamp to readable date+time string
 */
export function formatDateTime(timestamp: number): string {
    return new Intl.DateTimeFormat("id-ID", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(timestamp));
}

/**
 * Get start of day timestamp
 */
export function startOfDay(date: Date = new Date()): number {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
}

/**
 * Get end of day timestamp
 */
export function endOfDay(date: Date = new Date()): number {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d.getTime();
}

/**
 * Get start of month timestamp
 */
export function startOfMonth(date: Date = new Date()): number {
    const d = new Date(date.getFullYear(), date.getMonth(), 1);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
}

/**
 * Get end of month timestamp
 */
export function endOfMonth(date: Date = new Date()): number {
    const d = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    d.setHours(23, 59, 59, 999);
    return d.getTime();
}

/**
 * Get N days ago timestamp
 */
export function daysAgo(n: number): number {
    const d = new Date();
    d.setDate(d.getDate() - n);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
}

/**
 * Parse "YYYY-MM-DD" string to timestamp
 */
export function parseDateString(dateStr: string): number {
    return new Date(dateStr + "T00:00:00").getTime();
}

/**
 * Convert timestamp to "YYYY-MM-DD" for input[type=date]
 */
export function toDateInputValue(timestamp: number): string {
    const d = new Date(timestamp);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}
