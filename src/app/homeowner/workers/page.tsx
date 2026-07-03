'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { formatPhone } from '@/lib/utils';

export default function WorkersPage() {
    const searchParams = useSearchParams();
    const cityId = searchParams.get('cityId');
    const areaId = searchParams.get('areaId');

    const [workers, setWorkers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [genderFilter, setGenderFilter] = useState<string>('');

    useEffect(() => {
        if (cityId && areaId) {
            fetchWorkers();
        }
    }, [cityId, areaId, genderFilter]);

    const fetchWorkers = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                cityId: cityId!,
                areaId: areaId!,
                ...(genderFilter && { gender: genderFilter }),
            });

            const response = await fetch(`/api/workers?${params}`);
            const data = await response.json();
            setWorkers(data.workers || []);
        } catch (error) {
            console.error('Failed to fetch workers:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCall = (phone: string) => {
        window.location.href = `tel:${formatPhone(phone)}`;
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm sticky top-0 z-10">
                <div className="mobile-container py-4 flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">Available Workers</h1>
                        <p className="text-sm text-gray-600 mt-1">
                            {workers.length} worker{workers.length !== 1 ? 's' : ''} available
                        </p>
                    </div>
                    <button
                        onClick={() => window.location.href = '/homeowner/profile'}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white border-b">
                <div className="mobile-container py-3">
                    <div className="flex gap-2">
                        <button
                            onClick={() => setGenderFilter('')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${genderFilter === ''
                                ? 'bg-primary-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setGenderFilter('MALE')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${genderFilter === 'MALE'
                                ? 'bg-primary-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Male
                        </button>
                        <button
                            onClick={() => setGenderFilter('FEMALE')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${genderFilter === 'FEMALE'
                                ? 'bg-primary-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Female
                        </button>
                    </div>
                </div>
            </div>

            {/* Workers List */}
            <div className="mobile-container py-4">
                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"></div>
                        <p className="text-gray-600 mt-3">Loading workers...</p>
                    </div>
                ) : workers.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">No workers available</h3>
                        <p className="text-gray-600 text-sm">Try changing your filters or check back later</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {workers.map((worker) => (
                            <Card key={worker.id} className="p-4 hover:shadow-medium transition-shadow">
                                <div className="flex items-start gap-4">
                                    {/* Profile Photo */}
                                    <div className="flex-shrink-0">
                                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xl font-bold">
                                            {worker.fullName.charAt(0).toUpperCase()}
                                        </div>
                                    </div>

                                    {/* Worker Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2 mb-2">
                                            <div>
                                                <h3 className="font-semibold text-gray-900 text-lg">{worker.fullName}</h3>
                                                <p className="text-sm text-gray-600 flex items-center gap-1">
                                                    <span>{worker.gender === 'MALE' ? '♂' : '♀'}</span>
                                                    <span>•</span>
                                                    <span>{worker.area.name}</span>
                                                </p>
                                            </div>
                                            <Badge variant="success">Available</Badge>
                                        </div>

                                        {/* Services */}
                                        {worker.services && worker.services.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mb-3">
                                                {worker.services.slice(0, 3).map((service: string, index: number) => (
                                                    <span
                                                        key={index}
                                                        className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                                                    >
                                                        {service}
                                                    </span>
                                                ))}
                                                {worker.services.length > 3 && (
                                                    <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                                        +{worker.services.length - 3} more
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        {/* Call Button */}
                                        <Button
                                            variant="primary"
                                            fullWidth
                                            onClick={() => handleCall(worker.phone)}
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                            </svg>
                                            Call Now
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
