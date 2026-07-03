import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { prisma } from '@/lib/db';
import { signupSchema } from '@/lib/validation';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const validatedData = signupSchema.parse(body);

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { phone: validatedData.phone },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: 'User with this phone number already exists' },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(validatedData.password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                phone: validatedData.phone,
                email: validatedData.email || null,
                password: hashedPassword,
                role: validatedData.role,
            },
        });

        // If worker, initialize availability status
        if (user.role === 'WORKER') {
            // Worker profile will be completed during registration flow.
            // We just create user here.
        }

        return NextResponse.json(
            { message: 'User created successfully', userId: user.id },
            { status: 201 }
        );
    } catch (error: any) {
        let errMessage = 'Failed to create user';
        if (error?.errors) {
             errMessage = error.errors.map((e: any) => e.message).join(', ');
        } else if (error?.message) {
             errMessage = error.message;
        }
        return NextResponse.json(
            { error: errMessage },
            { status: 400 }
        );
    }
}
