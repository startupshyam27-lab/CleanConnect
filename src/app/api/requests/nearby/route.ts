import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// Haversine formula to calculate exact distance in kilometers
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
}

export async function GET(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const url = new URL(req.url);
        const latStr = url.searchParams.get('latitude');
        const lngStr = url.searchParams.get('longitude');
        const radiusStr = url.searchParams.get('radius');

        if (!latStr || !lngStr || !radiusStr) {
            return NextResponse.json({ error: 'Latitude, longitude, and radius are required' }, { status: 400 });
        }

        const userLat = parseFloat(latStr);
        const userLng = parseFloat(lngStr);
        const maxRadiusKm = parseFloat(radiusStr);

        // Fetch all NEW requests (in a production DB with millions of requests, we'd use a bounding box first)
        // Since we are using SQLite, we fetch active requests and filter in JS.
        const allRequests = await prisma.jobRequest.findMany({
            where: {
                status: 'NEW',
            },
            include: {
                homeowner: true
            },
            orderBy: {
                createdAt: 'desc' // Newest first
            }
        });

        // Calculate distance and filter
        const nearbyRequests = allRequests.map(request => {
            const distance = getDistanceFromLatLonInKm(userLat, userLng, request.latitude, request.longitude);
            return {
                ...request,
                distance: parseFloat(distance.toFixed(1)),
                // Estimated 3 mins per km in city traffic roughly
                estimatedTravelMins: Math.max(1, Math.round(distance * 4))
            };
        }).filter(request => request.distance <= maxRadiusKm);

        // Sort by distance (nearest first)
        nearbyRequests.sort((a, b) => a.distance - b.distance);

        // Format for frontend
        const formattedRequests = nearbyRequests.map(req => ({
            id: req.id,
            homeownerName: req.homeowner?.name?.split(' ')[0] + ' ' + (req.homeowner?.name?.split(' ')[1]?.[0] ? req.homeowner?.name?.split(' ')[1]?.[0] + '.' : ''), // E.g., Rohan S.
            serviceType: req.serviceType,
            date: req.date,
            time: req.time,
            duration: req.duration,
            budget: req.budget,
            specialInstructions: req.specialInstructions,
            isUrgent: req.isUrgent,
            distance: req.distance,
            estimatedTravelMins: req.estimatedTravelMins,
            // Mask the exact address until accepted
            address: req.address.split(',').slice(-3).join(',').trim(), // Show only last parts (e.g. Area, City)
            createdAt: req.createdAt,
        }));

        return NextResponse.json({ requests: formattedRequests });

    } catch (error) {
        console.error('Error fetching nearby requests:', error);
        return NextResponse.json({ error: 'Failed to fetch requests' }, { status: 500 });
    }
}
