'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import BottomNav from '@/components/BottomNav';

export default function HomeownerProfilePage() {
    const router = useRouter();
    const { data: session } = useSession();
    const [loading, setLoading] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm">
                <div className="mobile-container py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button onClick={() => router.back()} className="text-gray-600">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <h1 className="text-xl font-bold text-gray-900">My Profile</h1>
                    </div>
                </div>
            </div>

            <div className="mobile-container py-6 space-y-4">
                {/* Profile Card */}
                <Card className="p-6">
                    <div className="flex items-start gap-4">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                            {session?.user?.email?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold text-gray-900">Home Owner</h2>
                            <p className="text-gray-600 mt-1">{session?.user?.email}</p>
                        </div>
                    </div>
                </Card>

                {/* Account Information */}
                <Card className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h3>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Email Address</p>
                                <p className="font-medium text-gray-900">{session?.user?.email}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-success-100 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Account Type</p>
                                <p className="font-medium text-gray-900">Home Owner</p>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Quick Actions */}
                <Card className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                        <button
                            onClick={() => router.push('/homeowner/select-location')}
                            className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-button transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                                    <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                                <span className="text-gray-900 font-medium">Find Workers</span>
                            </div>
                            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                </Card>

                {/* About CleanConnect */}
                <Card className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">About CleanConnect</h3>
                    <p className="text-gray-600 text-sm leading-relaxed mb-4">
                        CleanConnect helps you find trusted home cleaning workers in your area. All workers are verified and you can see their real-time availability.
                    </p>
                    <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                            <div className="text-2xl font-bold text-primary-600">4</div>
                            <div className="text-xs text-gray-600 mt-1">Cities</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-success-600">20</div>
                            <div className="text-xs text-gray-600 mt-1">Areas</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold text-blue-600">5+</div>
                            <div className="text-xs text-gray-600 mt-1">Workers</div>
                        </div>
                    </div>
                </Card>

                {/* Account Settings */}
                <Card className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Settings</h3>
                    <div className="space-y-3">
                        <button
                            onClick={() => signOut({ callbackUrl: '/' })}
                            className="w-full flex items-center justify-between p-3 hover:bg-error-50 rounded-button transition-colors text-error-600"
                        >
                            <div className="flex items-center gap-3">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                                <span className="font-medium">Logout</span>
                            </div>
                        </button>
                    </div>
                </Card>
            </div>
            
            <BottomNav role="HOMEOWNER" />
        </div>
    );
}
