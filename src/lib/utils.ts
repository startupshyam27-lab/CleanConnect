import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
    return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return format(d, 'dd MMM yyyy');
}

export function formatPhone(phone: string): string {
    // Format: +91 XXXXX XXXXX
    if (phone.startsWith('+91')) {
        return phone;
    }
    return `+91 ${phone}`;
}

export function getDaysRemaining(endDate: Date | string): number {
    const end = typeof endDate === 'string' ? new Date(endDate) : endDate;
    const now = new Date();
    const diff = end.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function isSubscriptionActive(endDate: Date | string): boolean {
    const end = typeof endDate === 'string' ? new Date(endDate) : endDate;
    return end > new Date();
}
