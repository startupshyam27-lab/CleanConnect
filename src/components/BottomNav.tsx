'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavItem {
    label: string;
    icon: string;
    href: string;
}

interface BottomNavProps {
    role: 'HOMEOWNER' | 'WORKER';
}

export default function BottomNav({ role }: BottomNavProps) {
    const pathname = usePathname();

    const workerItems: NavItem[] = [
        {
            label: 'Requests',
            icon: '📋',
            href: '/worker/dashboard',
        },
        {
            label: 'Profile',
            icon: '👤',
            href: '/worker/profile',
        },
    ];

    const ownerItems: NavItem[] = [
        {
            label: 'Home',
            icon: '🏠',
            href: '/homeowner/dashboard',
        },
        {
            label: 'History',
            icon: '📅',
            href: '/homeowner/history',
        },
        {
            label: 'Profile',
            icon: '👤',
            href: '/homeowner/profile',
        },
    ];

    const items = role === 'WORKER' ? workerItems : ownerItems;

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe">
            <div className="mobile-container flex justify-around items-center h-16">
                {items.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-primary-600' : 'text-gray-500 hover:text-gray-900'
                                }`}
                        >
                            <span className="text-xl">{item.icon}</span>
                            <span className="text-xs font-medium">{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
