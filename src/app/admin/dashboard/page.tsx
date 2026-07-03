'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function AdminDashboard() {
    const router = useRouter();
    const [stats, setStats] = useState({
        totalWorkers: 0,
        activeSubscriptions: 0,
        totalHomeowners: 0,
    });

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm">
                <div className="container-custom py-4 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                        <p className="text-sm text-gray-600">CleanConnect Management</p>
                    </div>
                    <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="container-custom py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <Card className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Workers</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalWorkers}</p>
                            </div>
                            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Active Subscriptions</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{stats.activeSubscriptions}</p>
                            </div>
                            <div className="w-12 h-12 bg-success-100 rounded-full flex items-center justify-center">
                                <svg className="w-6 h-6 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Homeowners</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{stats.totalHomeowners}</p>
                            </div>
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                </svg>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Management Panels */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card hover className="p-6 cursor-pointer" onClick={() => alert('Worker management coming soon')}>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Worker Management</h3>
                        <p className="text-gray-600 text-sm">View, verify, and manage worker profiles</p>
                    </Card>

                    <Card hover className="p-6 cursor-pointer" onClick={() => alert('Subscription plans coming soon')}>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Subscription Plans</h3>
                        <p className="text-gray-600 text-sm">Manage pricing and plan durations</p>
                    </Card>

                    <Card hover className="p-6 cursor-pointer" onClick={() => alert('City management coming soon')}>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Cities & Areas</h3>
                        <p className="text-gray-600 text-sm">Add and manage service locations</p>
                    </Card>

                    <Card hover className="p-6 cursor-pointer" onClick={() => alert('Reports coming soon')}>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Reports & Logs</h3>
                        <p className="text-gray-600 text-sm">View system activity and admin actions</p>
                    </Card>
                </div>

                <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-button">
                    <p className="text-sm text-blue-800">
                        ℹ️ <strong>Admin Note:</strong> Full admin panel features are planned for future releases. Current MVP focuses on core worker and homeowner flows.
                    </p>
                </div>
            </div>
        </div>
    );
}
