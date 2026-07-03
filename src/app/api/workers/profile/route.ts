import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== 'WORKER') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const worker = await prisma.worker.findUnique({
            where: { userId: session.user.id },
            include: {
                availability: true,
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
                    include: {
                        plan: true,
                    },
                },
            },
        });

        if (!worker) {
            return NextResponse.json({ error: 'Worker profile not found' }, { status: 404 });
        }

        // Parse services JSON string to array
        const workerData = {
            ...worker,
            services: worker.services ? JSON.parse(worker.services) : [],
        };

        return NextResponse.json({ worker: workerData });
    } catch (error: any) {
        console.error('Get worker profile error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch worker profile' },
            { status: 500 }
        );
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== 'WORKER') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { fullName, phone, gender, cityId, areaId, services, profilePhoto } = body;

        // Convert services array to JSON string for SQLite storage
        const servicesJson = JSON.stringify(services || []);

        // Check if worker profile exists
        const existingWorker = await prisma.worker.findUnique({
            where: { userId: session.user.id },
        });

        let worker;

        if (existingWorker) {
            // Update existing profile
            worker = await prisma.worker.update({
                where: { userId: session.user.id },
                data: {
                    fullName,
                    phone,
                    gender,
                    cityId,
                    areaId,
                    services: servicesJson,
                    profilePhoto,
                },
            });
        } else {
            // Create new profile and availability status
            worker = await prisma.worker.create({
                data: {
                    userId: session.user.id,
                    fullName,
                    phone,
                    gender,
                    cityId,
                    areaId,
                    services: servicesJson,
                    profilePhoto,
                },
            });

            // Create availability status
            await prisma.availabilityStatus.create({
                data: {
                    workerId: worker.id,
                    isAvailable: false,
                },
            });
        }

        // Parse services back to array for response
        const workerData = {
            ...worker,
            services: JSON.parse(worker.services),
        };

        return NextResponse.json({ worker: workerData });
    } catch (error: any) {
        console.error('Update worker profile error:', error);
        return NextResponse.json(
            { error: 'Failed to update worker profile' },
            { status: 500 }
        );
    }
}
