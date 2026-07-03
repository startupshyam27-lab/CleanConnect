import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
    try {
        const plans = await prisma.subscriptionPlan.findMany({
            where: { isActive: true },
            orderBy: { durationDays: 'asc' },
        });

        return NextResponse.json({ plans });
    } catch (error: any) {
        console.error('Get subscription plans error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch subscription plans' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== 'WORKER') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { planId } = body;

        // Get worker profile
        const worker = await prisma.worker.findUnique({
            where: { userId: session.user.id },
        });

        if (!worker) {
            return NextResponse.json(
                { error: 'Worker profile not found. Please complete your profile first.' },
                { status: 404 }
            );
        }

        // Get plan details
        const plan = await prisma.subscriptionPlan.findUnique({
            where: { id: planId },
        });

        if (!plan || !plan.isActive) {
            return NextResponse.json(
                { error: 'Invalid subscription plan' },
                { status: 400 }
            );
        }

        // Calculate end date
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + plan.durationDays);

        // Create subscription
        const subscription = await prisma.subscription.create({
            data: {
                workerId: worker.id,
                planId: plan.id,
                status: 'ACTIVE',
                startDate,
                endDate,
            },
            include: {
                plan: true,
            },
        });

        return NextResponse.json({ subscription }, { status: 201 });
    } catch (error: any) {
        console.error('Create subscription error:', error);
        return NextResponse.json(
            { error: 'Failed to create subscription' },
            { status: 500 }
        );
    }
}
