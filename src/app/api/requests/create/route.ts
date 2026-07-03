import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { serviceType, date, time, budget, isUrgent, specialInstructions, latitude, longitude, address } = body;

        if (!serviceType || !date || !time || latitude === undefined || longitude === undefined) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const jobRequest = await prisma.jobRequest.create({
            data: {
                homeownerId: session.user.id,
                serviceType,
                date,
                time,
                budget: budget ? parseInt(budget) : null,
                isUrgent: !!isUrgent,
                specialInstructions,
                latitude,
                longitude,
                address: address || 'Unknown Location'
            }
        });

        return NextResponse.json({ success: true, request: jobRequest });
    } catch (error) {
        console.error('Error creating job request:', error);
        return NextResponse.json({ error: 'Failed to create request' }, { status: 500 });
    }
}
