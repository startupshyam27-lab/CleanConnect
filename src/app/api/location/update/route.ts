import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { latitude, longitude, accuracy, isOnline } = body;

    if (latitude === undefined || longitude === undefined) {
      return NextResponse.json({ error: 'Latitude and longitude are required' }, { status: 400 });
    }

    const userId = session.user.id;
    const role = session.user.role;

    if (role === 'WORKER') {
      const worker = await prisma.worker.findUnique({ where: { userId } });
      if (!worker) {
        return NextResponse.json({ error: 'Worker profile not found' }, { status: 404 });
      }

      const statusText = isOnline ? 'ON' : 'OFF';

      // Update AvailabilityStatus table as well
      await prisma.availabilityStatus.upsert({
        where: { workerId: worker.id },
        update: { isAvailable: !!isOnline },
        create: { workerId: worker.id, isAvailable: !!isOnline }
      });

      await prisma.workerLocation.upsert({
        where: { workerId: worker.id },
        update: {
          latitude,
          longitude,
          accuracy: accuracy || 0,
          availabilityStatus: statusText,
          updatedAt: new Date()
        },
        create: {
          workerId: worker.id,
          latitude,
          longitude,
          accuracy: accuracy || 0,
          availabilityStatus: statusText
        }
      });
    } else {
      await prisma.homeOwnerLocation.upsert({
        where: { ownerId: userId },
        update: {
          latitude,
          longitude,
          accuracy: accuracy || 0,
          updatedAt: new Date()
        },
        create: {
          ownerId: userId,
          latitude,
          longitude,
          accuracy: accuracy || 0
        }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update location error', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
