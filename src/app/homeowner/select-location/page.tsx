'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
import Card from '@/components/ui/Card';
import { autoDetectLocation } from '@/lib/geolocation';

export default function SelectLocationPage() {
    const router = useRouter();
    const { data: session } = useSession();
    const [loading, setLoading] = useState(false);
    const [detecting, setDetecting] = useState(false);
    const [cities, setCities] = useState<any[]>([]);
    const [areas, setAreas] = useState<any[]>([]);
    const [selectedCity, setSelectedCity] = useState('');
    const [selectedArea, setSelectedArea] = useState('');
    const [detectionMessage, setDetectionMessage] = useState('');

    useEffect(() => {
        fetchCities();
    }, []);

    useEffect(() => {
        if (selectedCity) {
            const city = cities.find((c) => c.id === selectedCity);
            setAreas(city?.areas || []);
            if (!selectedArea) {
                setSelectedArea('');
            }
        }
    }, [selectedCity, cities]);

    const fetchCities = async () => {
        try {
            const response = await fetch('/api/cities');
            const data = await response.json();
            setCities(data.cities || []);
        } catch (error) {
            console.error('Failed to fetch cities:', error);
        }
    };

    const handleAutoDetect = async () => {
        setDetecting(true);
        setDetectionMessage('');

        try {
            const result = await autoDetectLocation(
                cities.map(c => ({ id: c.id, name: c.name })),
                async (cityId: string) => {
                    const city = cities.find(c => c.id === cityId);
                    return city?.areas.map((a: any) => ({ id: a.id, name: a.name })) || [];
                }
            );

            // Set detected city
            setSelectedCity(result.cityId);

            // Set detected area if found
            if (result.areaId) {
                // Wait for areas to load
                setTimeout(() => {
                    setSelectedArea(result.areaId!);
                    setDetectionMessage(`✓ Detected: ${result.cityName}, ${result.areaName}`);
                }, 100);
            } else {
                setDetectionMessage(`✓ Detected city: ${result.cityName}. Please select your area.`);
            }
        } catch (error: any) {
            console.error('Auto-detect error:', error);
            setDetectionMessage(`⚠️ ${error.message || 'Could not detect location. Please select manually.'}`);
        } finally {
            setDetecting(false);
        }
    };

    const handleContinue = () => {
        if (selectedCity && selectedArea) {
            router.push(`/homeowner/workers?cityId=${selectedCity}&areaId=${selectedArea}`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm">
                <div className="mobile-container py-4">
                    <h1 className="text-xl font-bold text-gray-900">Select Your Location</h1>
                    <p className="text-sm text-gray-600 mt-1">Find workers in your area</p>
                </div>
            </div>

            <div className="mobile-container py-6">
                <Card className="p-6">
                    <div className="space-y-6">
                        <div className="text-center mb-6">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mb-3">
                                <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <h2 className="text-lg font-semibold text-gray-900">Where do you need help?</h2>
                        </div>

                        {/* Auto-Detect Button */}
                        <Button
                            variant="outline"
                            fullWidth
                            onClick={handleAutoDetect}
                            loading={detecting}
                            disabled={detecting || cities.length === 0}
                        >
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {detecting ? 'Detecting Location...' : 'Auto-Detect My Location'}
                        </Button>

                        {/* Detection Message */}
                        {detectionMessage && (
                            <div className={`p-3 rounded-button text-sm ${detectionMessage.startsWith('✓')
                                    ? 'bg-success-50 text-success-700 border border-success-200'
                                    : 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                                }`}>
                                {detectionMessage}
                            </div>
                        )}

                        {/* Divider */}
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-gray-500">or select manually</span>
                            </div>
                        </div>

                        <Select
                            label="City"
                            value={selectedCity}
                            onChange={(e) => setSelectedCity(e.target.value)}
                            options={cities.map((city) => ({
                                value: city.id,
                                label: city.name,
                            }))}
                        />

                        {selectedCity && (
                            <Select
                                label="Area / Locality"
                                value={selectedArea}
                                onChange={(e) => setSelectedArea(e.target.value)}
                                options={areas.map((area) => ({
                                    value: area.id,
                                    label: area.name,
                                }))}
                            />
                        )}

                        <Button
                            variant="primary"
                            fullWidth
                            size="lg"
                            onClick={handleContinue}
                            disabled={!selectedCity || !selectedArea}
                            loading={loading}
                        >
                            Find Workers
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
