'use client';

import { useState, useEffect } from 'react';
import BottomNav from '@/components/BottomNav';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function WorkerDashboard() {
    const [isAvailable, setIsAvailable] = useState(false);
    const [requests, setRequests] = useState<any[]>([]);
    const [userLocation, setUserLocation] = useState<{ lat: number, lng: number, acc: number } | null>(null);
    const [radius, setRadius] = useState<number>(0.5); // Default 500m = 0.5km
    const [locationInterval, setLocationInterval] = useState<NodeJS.Timeout | null>(null);
    const [fetchInterval, setFetchInterval] = useState<NodeJS.Timeout | null>(null);

    const updateLocationOnServer = (lat: number, lng: number, acc: number, onlineStatus: boolean) => {
        fetch('/api/location/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ latitude: lat, longitude: lng, accuracy: acc, isOnline: onlineStatus })
        }).catch(console.error);
    };

    const fetchNearbyRequests = async (lat: number, lng: number, r: number) => {
        try {
            const res = await fetch(`/api/requests/nearby?latitude=${lat}&longitude=${lng}&radius=${r}`);
            if (res.ok) {
                const data = await res.json();
                setRequests(data.requests || []);
            }
        } catch (error) {
            console.error('Error fetching nearby requests:', error);
        }
    };

    const startLocationTracking = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser.');
            return false;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude, accuracy } = position.coords;
                if (accuracy > 100) {
                    alert(`GPS accuracy too low (${Math.round(accuracy)}m). Move to a clearer area.`);
                    return;
                }
                
                setUserLocation({ lat: latitude, lng: longitude, acc: accuracy });
                updateLocationOnServer(latitude, longitude, accuracy, true);
                setIsAvailable(true);
                fetchNearbyRequests(latitude, longitude, radius);

                // Set up periodic tracking for location (every 3 mins)
                const locInt = setInterval(() => {
                    navigator.geolocation.getCurrentPosition((pos) => {
                        const newLat = pos.coords.latitude;
                        const newLng = pos.coords.longitude;
                        setUserLocation({ lat: newLat, lng: newLng, acc: pos.coords.accuracy });
                        updateLocationOnServer(newLat, newLng, pos.coords.accuracy, true);
                    }, console.error, { enableHighAccuracy: true });
                }, 3 * 60 * 1000); 

                setLocationInterval(locInt);

            },
            (error) => {
                alert('Location permission required to go online.');
                console.error(error);
            },
            { enableHighAccuracy: true }
        );
    };

    // Effect to poll for requests every 10 seconds if online
    useEffect(() => {
        if (isAvailable && userLocation) {
            const int = setInterval(() => {
                fetchNearbyRequests(userLocation.lat, userLocation.lng, radius);
            }, 10000); // 10 seconds
            setFetchInterval(int);
            
            return () => clearInterval(int);
        }
    }, [isAvailable, userLocation, radius]);

    // Fetch immediately when radius changes
    useEffect(() => {
        if (isAvailable && userLocation) {
            fetchNearbyRequests(userLocation.lat, userLocation.lng, radius);
        }
    }, [radius]);

    const stopLocationTracking = () => {
        setIsAvailable(false);
        setRequests([]);
        if (userLocation) {
            updateLocationOnServer(userLocation.lat, userLocation.lng, userLocation.acc, false);
        }
        if (locationInterval) {
            clearInterval(locationInterval);
            setLocationInterval(null);
        }
        if (fetchInterval) {
            clearInterval(fetchInterval);
            setFetchInterval(null);
        }
    };

    const toggleAvailability = () => {
        if (isAvailable) {
            stopLocationTracking();
        } else {
            startLocationTracking();
        }
    };

    const handleAccept = async (id: string) => {
        try {
            const res = await fetch('/api/requests/accept', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ requestId: id })
            });

            if (res.ok) {
                alert(`Successfully accepted job! Check your bookings.`);
                // Remove from list
                setRequests(requests.filter(r => r.id !== id));
            } else {
                const err = await res.json();
                alert(err.error || 'Failed to accept job.');
                // Refresh list as it might have been taken
                if (userLocation) {
                    fetchNearbyRequests(userLocation.lat, userLocation.lng, radius);
                }
            }
        } catch (error) {
            alert('Error accepting job.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header / Status Toggle */}
            <div className={`py-8 px-4 transition-colors duration-500 rounded-b-3xl shadow-lg relative overflow-hidden ${isAvailable ? 'bg-success-600' : 'bg-gray-800'}`}>
                <div className="absolute inset-0 opacity-10 pattern-dots"></div>

                <div className="relative z-10 mobile-container text-center text-white">
                    <h1 className="text-2xl font-bold mb-2">
                        {isAvailable ? "You are Online" : "You are Offline"}
                    </h1>
                    <p className="opacity-90 mb-8">
                        {isAvailable ? "Waiting for new requests..." : "Go online to receive work"}
                    </p>

                    <button
                        onClick={toggleAvailability}
                        className={`relative inline-flex h-16 w-32 items-center rounded-full transition-colors focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-gray-900 border-4 ${isAvailable ? 'bg-success-500 border-success-400' : 'bg-gray-700 border-gray-600'}`}
                    >
                        <span className="sr-only">Toggle Availability</span>
                        <span
                            className={`${isAvailable ? 'translate-x-18' : 'translate-x-1'} inline-block h-12 w-12 transform rounded-full bg-white transition shadow-lg flex items-center justify-center text-xl`}
                            style={{ transform: isAvailable ? 'translateX(4rem)' : 'translateX(0.25rem)' }}
                        >
                            {isAvailable ? '👍' : '💤'}
                        </span>
                    </button>

                    <div className="mt-4 text-xs font-medium uppercase tracking-wider opacity-75">
                        Tap to change
                    </div>
                </div>
            </div>

            <main className="mobile-container py-6 space-y-6">
                {/* Nearby Jobs Section */}
                <section>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <h2 className="text-lg font-bold text-gray-900">Nearby Jobs</h2>
                            {isAvailable && (
                                <span className="animate-pulse flex h-3 w-3 relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-primary-500"></span>
                                </span>
                            )}
                        </div>
                        {isAvailable && (
                            <select 
                                value={radius}
                                onChange={(e) => setRadius(parseFloat(e.target.value))}
                                className="text-sm bg-white border border-gray-300 rounded-md px-2 py-1 shadow-sm text-gray-700"
                            >
                                <option value={0.5}>500m</option>
                                <option value={1}>1 km</option>
                                <option value={2}>2 km</option>
                                <option value={3}>3 km</option>
                                <option value={5}>5 km</option>
                                <option value={10}>10 km</option>
                                <option value={15}>15 km</option>
                                <option value={20}>20 km</option>
                            </select>
                        )}
                    </div>

                    {!isAvailable ? (
                        <div className="text-center py-12 text-gray-400">
                            <div className="text-4xl mb-3">😴</div>
                            <p>You are currently offline.</p>
                            <p className="text-sm">Go online to see real-time requests.</p>
                        </div>
                    ) : requests.length > 0 ? (
                        <div className="space-y-4">
                            {requests.map((req) => (
                                <Card key={req.id} className="border-l-4 border-l-primary-500">
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h3 className="font-bold text-gray-900">{req.homeownerName}</h3>
                                            <div className="text-sm font-medium text-primary-600 bg-primary-50 inline-block px-2 py-0.5 rounded-full mt-1">
                                                {req.distance} km Away • {req.estimatedTravelMins} min travel
                                            </div>
                                        </div>
                                        {req.budget && (
                                            <div className="bg-success-50 text-success-700 font-bold px-3 py-1 rounded-lg text-sm whitespace-nowrap">
                                                ₹{req.budget}
                                            </div>
                                        )}
                                    </div>

                                    <div className="mb-4 space-y-2">
                                        <div className="text-sm font-medium text-gray-800">
                                            Service: <span className="text-gray-600 font-normal">{req.serviceType}</span>
                                        </div>
                                        <div className="text-sm font-medium text-gray-800">
                                            When: <span className="text-gray-600 font-normal">{req.date} • {req.time} {req.duration ? `(${req.duration})` : ''}</span>
                                        </div>
                                        <div className="text-sm font-medium text-gray-800">
                                            Area: <span className="text-gray-600 font-normal">{req.address}</span>
                                        </div>
                                        {req.specialInstructions && (
                                            <div className="text-sm font-medium text-gray-800">
                                                Notes: <span className="text-gray-600 font-normal italic">{req.specialInstructions}</span>
                                            </div>
                                        )}
                                        {req.isUrgent && (
                                            <div className="inline-block bg-error-100 text-error-700 text-xs font-bold px-2 py-1 rounded">
                                                🔥 URGENT
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex gap-3">
                                        <Button
                                            variant="secondary"
                                            fullWidth
                                            size="sm"
                                            onClick={() => alert('View Details coming soon')}
                                        >
                                            Details
                                        </Button>
                                        <Button
                                            variant="primary"
                                            fullWidth
                                            size="sm"
                                            onClick={() => handleAccept(req.id)}
                                        >
                                            Accept Job
                                        </Button>
                                    </div>
                                    <div className="text-right mt-2 text-xs text-gray-400">
                                        Posted: {new Date(req.createdAt).toLocaleTimeString()}
                                    </div>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-400">
                            <div className="text-4xl mb-3 animate-bounce">📡</div>
                            <p>Scanning for nearby requests...</p>
                            <p className="text-xs mt-2 text-gray-500">Checking radius: {radius < 1 ? radius * 1000 + 'm' : radius + 'km'}</p>
                        </div>
                    )}
                </section>
            </main>

            <BottomNav role="WORKER" />
        </div>
    );
}
