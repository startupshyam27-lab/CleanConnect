import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcrypt';
import { prisma } from './db';

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: 'Credentials',
            credentials: {
                email: { label: 'Email', type: 'text' },
                password: { label: 'Password', type: 'password' },
                isOtp: { label: 'isOtp', type: 'text' },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error('Email and password are required');
                }

                const user = await prisma.user.findFirst({
                    where: { 
                        OR: [
                            { email: credentials.email },
                            { phone: credentials.email }
                        ]
                    },
                    include: { worker: true }
                });

                if (!user) {
                    throw new Error('User not found');
                }

                if (credentials.isOtp === 'true') {
                    // For simulation, any 6-digit OTP works or specifically 123456
                    if (credentials.password !== '123456') {
                        throw new Error('Invalid OTP. Use 123456 for testing.');
                    }
                } else {
                    const isPasswordValid = await bcrypt.compare(
                        credentials.password,
                        user.password
                    );

                    if (!isPasswordValid) {
                        throw new Error('Invalid password');
                    }
                }

                return {
                    id: user.id,
                    phone: user.phone,
                    role: user.role,
                    name: user.worker?.fullName || 'CleanConnect User',
                };
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.role = user.role;
                token.phone = (user as any).phone;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.role = token.role as string;
                (session.user as any).phone = token.phone as string;
            }
            return session;
        },
    },
    pages: {
        signIn: '/auth/login',
    },
    session: {
        strategy: 'jwt',
    },
    secret: process.env.NEXTAUTH_SECRET,
};
