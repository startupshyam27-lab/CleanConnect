import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== 'WORKER') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const worker = await prisma.worker.findUnique({
            where: { userId: session.user.id },
            include: {
                subscriptions: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                    include: {
                        plan: true,
                    },
                },
            },
        });

        if (!worker) {
            return NextResponse.json(
                { error: 'Worker profile not found' },
                { status: 404 }
            );
        }

        // Get active subscription
        const activeSubscription = worker.subscriptions.find(
            (sub) => sub.status === 'ACTIVE' && new Date(sub.endDate) > new Date()
        );

        return NextResponse.json({
            activeSubscription,
            allSubscriptions: worker.subscriptions,
        });
    } catch (error: any) {
        console.error('Get subscription status error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch subscription status' },
            { status: 500 }
        );
    }
}
