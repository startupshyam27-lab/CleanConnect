import React from 'react';
import { cn } from '@/lib/utils';

interface ToggleProps {
    enabled: boolean;
    onChange: (enabled: boolean) => void;
    disabled?: boolean;
    label?: string;
}

export default function Toggle({ enabled, onChange, disabled = false, label }: ToggleProps) {
    return (
        <div className="flex items-center gap-3">
            <button
                type="button"
                onClick={() => !disabled && onChange(!enabled)}
                disabled={disabled}
                className={cn(
                    'relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
                    enabled ? 'bg-success-600' : 'bg-gray-300',
                    disabled && 'opacity-50 cursor-not-allowed'
                )}
            >
                <span
                    className={cn(
                        'inline-block h-6 w-6 transform rounded-full bg-white transition-transform',
                        enabled ? 'translate-x-7' : 'translate-x-1'
                    )}
                />
            </button>
            {label && (
                <span className={cn(
                    'text-sm font-medium',
                    enabled ? 'text-success-700' : 'text-gray-600'
                )}>
                    {label}
                </span>
            )}
        </div>
    );
}
