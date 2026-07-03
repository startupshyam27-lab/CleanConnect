import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function PATCH(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== 'WORKER') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { isAvailable } = body;

        // Get worker profile
        const worker = await prisma.worker.findUnique({
            where: { userId: session.user.id },
            include: {
                subscriptions: {
                    where: {
                        status: 'ACTIVE',
                        endDate: {
                            gt: new Date(),
                        },
                    },
                    take: 1,
                },
            },
        });

        if (!worker) {
            return NextResponse.json(
                { error: 'Worker profile not found' },
                { status: 404 }
            );
        }

        // Check if worker has active subscription
        if (isAvailable && worker.subscriptions.length === 0) {
            return NextResponse.json(
                { error: 'Active subscription required to become available' },
                { status: 403 }
            );
        }

        // Update or create availability status
        const availability = await prisma.availabilityStatus.upsert({
            where: { workerId: worker.id },
            update: { isAvailable },
            create: {
                workerId: worker.id,
                isAvailable,
            },
        });

        return NextResponse.json({ availability });
    } catch (error: any) {
        console.error('Update availability error:', error);
        return NextResponse.json(
            { error: 'Failed to update availability' },
            { status: 500 }
        );
    }
}
