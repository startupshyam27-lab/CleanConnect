import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request: NextRequest) {
    const token = await getToken({ req: request });
    const { pathname } = request.nextUrl;

    // Public routes
    if (pathname === '/' || pathname.startsWith('/api/auth')) {
        return NextResponse.next();
    }

    // Redirect to login if not authenticated
    if (!token) {
        return NextResponse.redirect(new URL('/', request.url));
    }

    const role = token.role as string;

    // Role-based route protection
    if (pathname.startsWith('/worker') && role !== 'WORKER') {
        return NextResponse.redirect(new URL('/', request.url));
    }

    if (pathname.startsWith('/homeowner') && role !== 'HOMEOWNER') {
        return NextResponse.redirect(new URL('/', request.url));
    }

    if (pathname.startsWith('/admin') && role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/worker/:path*',
        '/homeowner/:path*',
        '/admin/:path*',
        '/api/workers/:path*',
        '/api/subscriptions/:path*',
        '/api/admin/:path*',
    ],
};
