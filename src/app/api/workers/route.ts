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
  const d = R * c; 
  return d;
}

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== 'HOMEOWNER') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const latStr = searchParams.get('latitude');
        const lngStr = searchParams.get('longitude');
        const radiusStr = searchParams.get('radius');
        const gender = searchParams.get('gender');

        if (!latStr || !lngStr) {
            return NextResponse.json(
                { error: 'Latitude and longitude are required' },
                { status: 400 }
            );
        }

        const lat = parseFloat(latStr);
        const lng = parseFloat(lngStr);
        const radiusKm = parseFloat(radiusStr || '5');

        // Bounding box for efficient geospatial indexing in SQLite
        const latDiff = radiusKm / 111.045;
        const lngDiff = radiusKm / (111.045 * Math.cos(lat * Math.PI / 180));

        const minLat = lat - latDiff;
        const maxLat = lat + latDiff;
        const minLng = lng - lngDiff;
        const maxLng = lng + lngDiff;

        // Find workers in bounding box with active subscription and availability ON
        let workers = await prisma.worker.findMany({
            where: {
                ...(gender && { gender: gender as 'MALE' | 'FEMALE' }),
                isVerified: true,
                isSuspended: false,
                subscriptions: {
                    some: {
                        status: 'ACTIVE',
                        endDate: {
                            gt: new Date(),
                        },
                    },
                },
                workerLocation: {
                    latitude: { gte: minLat, lte: maxLat },
                    longitude: { gte: minLng, lte: maxLng },
                    availabilityStatus: 'ON'
                }
            },
            include: {
                workerLocation: true,
                subscriptions: {
                    where: {
                        status: 'ACTIVE',
                        endDate: {
                            gt: new Date(),
                        },
                    },
                    orderBy: {
                        endDate: 'desc',
                    },
                    take: 1,
                },
            },
        });

        // Refine with exact Haversine formula and add metadata
        const refinedWorkers = workers
            .map(worker => {
                const distance = getDistanceFromLatLonInKm(
                    lat, 
                    lng, 
                    worker.workerLocation!.latitude, 
                    worker.workerLocation!.longitude
                );
                return {
                    ...worker,
                    services: worker.services ? JSON.parse(worker.services) : [],
                    distance: Number(distance.toFixed(1)),
                    estimatedArrivalMins: Math.max(1, Math.round(distance * 3)) // approx 3 mins per km
                };
            })
            .filter(worker => worker.distance <= radiusKm)
            .sort((a, b) => a.distance - b.distance);

        return NextResponse.json({ workers: refinedWorkers });
    } catch (error: any) {
        console.error('Get workers error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch workers' },
            { status: 500 }
        );
    }
}
