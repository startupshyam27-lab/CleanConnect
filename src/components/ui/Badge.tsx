import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'success' | 'error' | 'warning' | 'info';
    className?: string;
}

export default function Badge({ children, variant = 'info', className }: BadgeProps) {
    const variants = {
        success: 'badge-success',
        error: 'badge-error',
        warning: 'badge-warning',
        info: 'bg-blue-100 text-blue-800',
    };

    return (
        <span className={cn('badge', variants[variant], className)}>
            {children}
        </span>
    );
}
