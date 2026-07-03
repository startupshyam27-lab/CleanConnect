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
        const { requestId } = body;

        if (!requestId) {
            return NextResponse.json({ error: 'Job Request ID is required' }, { status: 400 });
        }

        // Get the worker ID
        const worker = await prisma.worker.findUnique({
            where: { userId: session.user.id }
        });

        if (!worker) {
            return NextResponse.json({ error: 'Worker profile not found' }, { status: 404 });
        }

        // Transaction to ensure atomicity (concurrency locking)
        // If two workers hit this at the same time, the first one to update it from NEW -> ASSIGNED wins.
        const result = await prisma.$transaction(async (tx) => {
            const jobRequest = await tx.jobRequest.findUnique({
                where: { id: requestId }
            });

            if (!jobRequest) {
                throw new Error('Job request not found');
            }

            if (jobRequest.status !== 'NEW') {
                throw new Error('Job request is no longer available');
            }

            // Assign to the worker
            const updatedRequest = await tx.jobRequest.update({
                where: { id: requestId },
                data: {
                    status: 'ASSIGNED',
                    acceptedWorkerId: worker.id,
                }
            });

            return updatedRequest;
        });

        return NextResponse.json({ success: true, request: result });

    } catch (error: any) {
        console.error('Error accepting job:', error);
        
        if (error.message === 'Job request is no longer available') {
            return NextResponse.json({ error: 'This job was already accepted by another worker.' }, { status: 409 });
        }

        return NextResponse.json({ error: 'Failed to accept job' }, { status: 500 });
    }
}
