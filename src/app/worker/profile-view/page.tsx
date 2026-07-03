'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { formatDate, formatPhone, getDaysRemaining } from '@/lib/utils';

export default function WorkerProfileViewPage() {
    const router = useRouter();
    const [worker, setWorker] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchWorkerData();
    }, []);

    const fetchWorkerData = async () => {
        try {
            const response = await fetch('/api/workers/profile');
            const data = await response.json();
            setWorker(data.worker);
        } catch (error) {
            console.error('Failed to fetch worker data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"></div>
                    <p className="text-gray-600 mt-3">Loading profile...</p>
                </div>
            </div>
        );
    }

    if (!worker) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="mobile-container py-8">
                    <Card className="p-6 text-center">
                        <h2 className="text-xl font-bold text-gray-900 mb-3">No Profile Found</h2>
                        <p className="text-gray-600 mb-6">Please complete your profile first</p>
                        <Button onClick={() => router.push('/worker/profile')}>
                            Create Profile
                        </Button>
                    </Card>
                </div>
            </div>
        );
    }

    const activeSubscription = worker.subscriptions?.[0];
    const hasActiveSubscription = activeSubscription && new Date(activeSubscription.endDate) > new Date();
    const isAvailable = worker.availability?.isAvailable || false;
    const services = worker.services ? JSON.parse(worker.services) : [];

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
                    <button
                        onClick={() => router.push('/worker/profile')}
                        className="text-primary-600 text-sm font-medium"
                    >
                        Edit
                    </button>
                </div>
            </div>

            <div className="mobile-container py-6 space-y-4">
                {/* Profile Photo & Basic Info */}
                <Card className="p-6">
                    <div className="flex items-start gap-4">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                            {worker.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold text-gray-900">{worker.fullName}</h2>
                            <div className="flex items-center gap-2 mt-2">
                                <Badge variant={isAvailable ? 'success' : 'error'}>
                                    {isAvailable ? 'Available' : 'Busy'}
                                </Badge>
                                {worker.isVerified && (
                                    <Badge variant="info">✓ Verified</Badge>
                                )}
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Contact Information */}
                <Card className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Phone Number</p>
                                <p className="font-medium text-gray-900">{formatPhone(worker.phone)}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Gender</p>
                                <p className="font-medium text-gray-900">{worker.gender === 'MALE' ? '♂ Male' : '♀ Female'}</p>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Location */}
                <Card className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Location</h3>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-success-100 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">City</p>
                                <p className="font-medium text-gray-900">{worker.city?.name}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-success-100 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Area / Locality</p>
                                <p className="font-medium text-gray-900">{worker.area?.name}</p>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Services Offered */}
                <Card className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Services Offered</h3>
                    <div className="flex flex-wrap gap-2">
                        {services.map((service: string, index: number) => (
                            <span
                                key={index}
                                className="px-3 py-2 bg-primary-50 text-primary-700 rounded-button text-sm font-medium"
                            >
                                {service}
                            </span>
                        ))}
                    </div>
                </Card>

                {/* Subscription Status */}
                <Card className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">Subscription Status</h3>
                        {hasActiveSubscription ? (
                            <Badge variant="success">Active</Badge>
                        ) : (
                            <Badge variant="error">Expired</Badge>
                        )}
                    </div>

                    {hasActiveSubscription ? (
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Plan</span>
                                <span className="font-medium text-gray-900">{activeSubscription.plan.name}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Start Date</span>
                                <span className="font-medium text-gray-900">{formatDate(activeSubscription.startDate)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">End Date</span>
                                <span className="font-medium text-gray-900">{formatDate(activeSubscription.endDate)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Days Remaining</span>
                                <span className="font-medium text-success-600">{getDaysRemaining(activeSubscription.endDate)} days</span>
                            </div>

                            {/* Progress bar */}
                            <div className="mt-4">
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-success-600 h-2 rounded-full transition-all"
                                        style={{
                                            width: `${Math.max(0, Math.min(100, (getDaysRemaining(activeSubscription.endDate) / activeSubscription.plan.durationDays) * 100))}%`
                                        }}
                                    ></div>
                                </div>
                            </div>

                            {getDaysRemaining(activeSubscription.endDate) < 7 && (
                                <Button
                                    variant="primary"
                                    fullWidth
                                    onClick={() => router.push('/worker/subscription')}
                                    className="mt-4"
                                >
                                    Renew Subscription
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-4">
                            <p className="text-gray-600 mb-4">No active subscription</p>
                            <Button
                                variant="primary"
                                fullWidth
                                onClick={() => router.push('/worker/subscription')}
                            >
                                Subscribe Now
                            </Button>
                        </div>
                    )}
                </Card>

                {/* Account Actions */}
                <Card className="p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Account</h3>
                    <div className="space-y-3">
                        <button
                            onClick={() => router.push('/worker/dashboard')}
                            className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-button transition-colors"
                        >
                            <span className="text-gray-900">Dashboard</span>
                            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                        <button
                            onClick={() => router.push('/worker/subscription')}
                            className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-button transition-colors"
                        >
                            <span className="text-gray-900">Subscription Plans</span>
                            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                        <button
                            onClick={() => signOut({ callbackUrl: '/' })}
                            className="w-full flex items-center justify-between p-3 hover:bg-error-50 rounded-button transition-colors text-error-600"
                        >
                            <span>Logout</span>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                        </button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
