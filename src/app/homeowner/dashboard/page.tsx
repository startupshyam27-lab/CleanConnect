'use client';

import React, { useState, useEffect } from 'react';
import BottomNav from '@/components/BottomNav';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

export default function HomeOwnerDashboard() {
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [accuracy, setAccuracy] = useState('');
    const [address, setAddress] = useState('Detecting Location...');
    const [lastUpdated, setLastUpdated] = useState('Just now');
    const [radius, setRadius] = useState('5');
    
    const [workers, setWorkers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [detectingLoc, setDetectingLoc] = useState(false);

    // Reverse geocode to get address
    const fetchAddress = async (lat: string, lng: string) => {
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            const data = await res.json();
            if (data && data.address) {
                const addr = data.address.suburb || data.address.neighbourhood || data.address.residential || data.address.city || data.address.town;
                setAddress(addr ? `${addr}, ${data.address.state || ''}` : 'Unknown Location');
            }
        } catch (e) {
            setAddress('Address unavailable');
        }
    };

    const fetchWorkers = async (lat: string, lng: string, rad: string) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/workers?latitude=${lat}&longitude=${lng}&radius=${rad}`);
            const data = await res.json();
            if (data.workers) setWorkers(data.workers);
        } catch (e) {
            console.error('Error fetching workers:', e);
        } finally {
            setLoading(false);
            setLastUpdated('Just now');
        }
    };

    const handleAutoLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser.');
            return;
        }

        setDetectingLoc(true);
        setAddress('Detecting your precise location...');

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude: newLat, longitude: newLng, accuracy: newAcc } = position.coords;
                
                if (newAcc > 100) {
                    alert(`GPS accuracy too low (${Math.round(newAcc)}m). Move to a clearer area and try again.`);
                    setDetectingLoc(false);
                    return;
                }

                setLatitude(newLat.toString());
                setLongitude(newLng.toString());
                setAccuracy(newAcc.toString());

                // Save to backend
                fetch('/api/location/update', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ latitude: newLat, longitude: newLng, accuracy: newAcc })
                }).catch(console.error);

                fetchAddress(newLat.toString(), newLng.toString());
                fetchWorkers(newLat.toString(), newLng.toString(), radius);
                setDetectingLoc(false);
            },
            (error) => {
                let msg = 'Unable to retrieve location.';
                if (error.code === error.PERMISSION_DENIED) {
                    msg = 'Location permission denied. Please allow location access to find nearby workers.';
                }
                alert(msg);
                setAddress('Location Denied');
                setDetectingLoc(false);
                setLoading(false);
            },
            { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
        );
    };

    // Auto-detect on mount if no location
    useEffect(() => {
        if (!latitude || !longitude) {
            handleAutoLocation();
        }
    }, []);

    // Re-fetch when radius changes
    useEffect(() => {
        if (latitude && longitude) {
            fetchWorkers(latitude, longitude, radius);
        }
    }, [radius]);

    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const [requestForm, setRequestForm] = useState({
        serviceType: 'Full House Cleaning',
        date: 'Today',
        time: '3:00 PM',
        budget: '',
        specialInstructions: '',
        isUrgent: false
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleRequestSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!latitude || !longitude) {
            alert('Location is required to broadcast a request.');
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch('/api/requests/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...requestForm,
                    latitude: parseFloat(latitude),
                    longitude: parseFloat(longitude),
                    address
                })
            });

            if (res.ok) {
                alert('Request broadcasted successfully! Nearby workers will see it instantly.');
                setIsRequestModalOpen(false);
            } else {
                alert('Failed to broadcast request.');
            }
        } catch (error) {
            console.error('Error creating request:', error);
            alert('Error creating request.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="mobile-container py-4">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-gray-700">
                            <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span className="font-medium truncate max-w-[200px]">{address}</span>
                        </div>
                        <button onClick={handleAutoLocation} className="text-primary-600 text-sm font-medium" disabled={detectingLoc}>
                            {detectingLoc ? 'Detecting...' : 'Auto Location'}
                        </button>
                    </div>
                    
                    {accuracy && (
                        <div className="text-xs text-gray-400 mb-4 ml-7">
                            Accuracy: {Math.round(Number(accuracy))}m • Updated: {lastUpdated}
                        </div>
                    )}

                    <Button 
                        fullWidth 
                        variant="primary" 
                        className="mt-2 py-3 shadow-md animate-pulse"
                        onClick={() => setIsRequestModalOpen(true)}
                    >
                        📡 Broadcast Job Request
                    </Button>
                </div>
            </header>

            <main className="mobile-container py-6 space-y-6">
                {/* Available Workers Section */}
                <section>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-gray-900">Available Workers Nearby</h2>
                        <select 
                            className="bg-white border border-gray-200 text-sm rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-primary-500"
                            value={radius}
                            onChange={(e) => setRadius(e.target.value)}
                        >
                            <option value="0.5">Within 500 meters</option>
                            <option value="1">Within 1 km</option>
                            <option value="2">Within 2 km</option>
                            <option value="3">Within 3 km</option>
                            <option value="5">Within 5 km</option>
                            <option value="10">Within 10 km</option>
                            <option value="15">Within 15 km</option>
                            <option value="20">Within 20 km</option>
                        </select>
                    </div>

                    <div className="space-y-4">
                        {loading || detectingLoc ? (
                            <div className="space-y-4">
                                <div className="text-center py-4 text-primary-600 font-medium animate-pulse">
                                    <p>{detectingLoc ? 'Detecting your precise location...' : 'Finding nearby cleaning professionals...'}</p>
                                </div>
                            </div>
                        ) : workers.length === 0 ? (
                            <div className="text-center py-10 text-gray-500 bg-white rounded-xl shadow-sm border border-gray-100">
                                <p>No available workers found within {radius} km.</p>
                                <p className="text-sm mt-2">Try increasing your search radius.</p>
                            </div>
                        ) : (
                            workers.map((worker) => (
                                <Card key={worker.id} className="overflow-visible">
                                    <div className="flex gap-4">
                                        <div className="relative">
                                            {worker.profilePhoto ? (
                                                <img
                                                    src={worker.profilePhoto}
                                                    alt={worker.fullName}
                                                    className="w-16 h-16 rounded-xl object-cover border-2 border-white shadow-sm"
                                                />
                                            ) : (
                                                <div className="w-16 h-16 rounded-xl bg-gray-200 flex items-center justify-center font-bold text-gray-500 text-xl border-2 border-white shadow-sm">
                                                    {worker.fullName[0]}
                                                </div>
                                            )}
                                            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white bg-success-500"></div>
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="font-bold text-gray-900">{worker.fullName}</h3>
                                                    <div className="flex items-center gap-1 text-sm text-gray-500">
                                                        <span>{worker.gender}</span>
                                                        <span>•</span>
                                                        <span>⭐ 4.8</span>
                                                    </div>
                                                </div>
                                                <Badge variant="success" className="text-xs">
                                                    Available
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {worker.services.slice(0, 3).map((service: string, idx: number) => (
                                                <div key={idx} className="bg-gray-50 px-3 py-1 rounded-lg text-xs font-medium text-gray-700 border border-gray-200">
                                                    {service}
                                                </div>
                                            ))}
                                        </div>

                                        <a href={`tel:${worker.phone}`} className="block">
                                            <Button fullWidth variant="primary" size="sm">
                                                Call Now
                                            </Button>
                                        </a>
                                        <div className="text-center mt-3 text-xs text-gray-500 font-medium bg-gray-50 py-1.5 rounded-lg border border-gray-100 flex items-center justify-center gap-2">
                                            <span>📏 {worker.distance} km away</span>
                                        </div>
                                    </div>
                                </Card>
                            ))
                        )}
                    </div>
                </section>
            </main>

            {/* Broadcast Modal */}
            {isRequestModalOpen && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <Card className="w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 shadow-2xl">
                        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-gray-900">Broadcast Job Request</h3>
                            <button 
                                onClick={() => setIsRequestModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-1"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleRequestSubmit} className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Service Required</label>
                                <select 
                                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-900 outline-none focus:ring-2 focus:ring-primary-500"
                                    value={requestForm.serviceType}
                                    onChange={(e) => setRequestForm({...requestForm, serviceType: e.target.value})}
                                >
                                    <option>Full House Cleaning</option>
                                    <option>Bathroom Cleaning</option>
                                    <option>Kitchen Cleaning</option>
                                    <option>Car Washing</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">When</label>
                                    <select 
                                        className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-900 outline-none focus:ring-2 focus:ring-primary-500"
                                        value={requestForm.date}
                                        onChange={(e) => setRequestForm({...requestForm, date: e.target.value})}
                                    >
                                        <option>Today</option>
                                        <option>Tomorrow</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                                    <input 
                                        type="time" 
                                        className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-900 outline-none focus:ring-2 focus:ring-primary-500"
                                        value={requestForm.time.replace(' PM', '').replace(' AM', '')}
                                        onChange={(e) => setRequestForm({...requestForm, time: e.target.value})}
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Budget (₹) - Optional</label>
                                <input 
                                    type="number" 
                                    placeholder="e.g. 500"
                                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-900 outline-none focus:ring-2 focus:ring-primary-500"
                                    value={requestForm.budget}
                                    onChange={(e) => setRequestForm({...requestForm, budget: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Special Instructions</label>
                                <textarea 
                                    placeholder="Any specific details..."
                                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-900 outline-none focus:ring-2 focus:ring-primary-500 min-h-[80px]"
                                    value={requestForm.specialInstructions}
                                    onChange={(e) => setRequestForm({...requestForm, specialInstructions: e.target.value})}
                                />
                            </div>
                            <div className="flex items-center gap-2 mt-2 bg-error-50 p-3 rounded-lg border border-error-100">
                                <input 
                                    type="checkbox" 
                                    id="urgent"
                                    checked={requestForm.isUrgent}
                                    onChange={(e) => setRequestForm({...requestForm, isUrgent: e.target.checked})}
                                    className="w-4 h-4 text-error-600 rounded border-error-300 focus:ring-error-500"
                                />
                                <label htmlFor="urgent" className="text-sm font-bold text-error-700">Mark as Urgent Job 🔥</label>
                            </div>
                            <div className="pt-4 flex gap-3">
                                <Button 
                                    type="button" 
                                    variant="secondary" 
                                    fullWidth 
                                    onClick={() => setIsRequestModalOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button 
                                    type="submit" 
                                    variant="primary" 
                                    fullWidth
                                    loading={isSubmitting}
                                >
                                    Broadcast Now
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            <BottomNav role="HOMEOWNER" />
        </div>
    );
}
