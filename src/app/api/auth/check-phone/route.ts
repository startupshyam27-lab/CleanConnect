import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get('phone');

    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
        return NextResponse.json({ error: 'Invalid phone number' }, { status: 400 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { phone },
            select: {
                id: true,
                role: true,
                phone: true,
            }
        });

        if (user) {
            return NextResponse.json({
                exists: true,
                role: user.role,
            });
        }

        return NextResponse.json({
            exists: false,
        });
    } catch (error: any) {
        console.error('Check-phone error:', error);
        return NextResponse.json({ error: 'Database query failed' }, { status: 500 });
    }
}
