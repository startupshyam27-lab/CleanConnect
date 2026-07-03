'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SplashScreen() {
    const router = useRouter();

    useEffect(() => {
        // Auto redirect after 2.5 seconds
        const timer = setTimeout(() => {
            router.push('/auth/selection');
        }, 2500);

        return () => clearTimeout(timer);
    }, [router]);

    return (
        <div className="min-h-screen bg-primary-600 flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full mix-blend-overlay filter blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute bottom-0 right-0 w-64 h-64 bg-white rounded-full mix-blend-overlay filter blur-3xl translate-x-1/2 translate-y-1/2"></div>
            </div>

            <div className="relative z-10 flex flex-col items-center text-center">
                {/* Logo Animation */}
                <div className="bg-white p-6 rounded-3xl shadow-xl mb-8 animate-fade-in">
                    <svg className="w-16 h-16 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                </div>

                {/* Text Animation */}
                <h1 className="text-4xl font-bold text-white mb-2 animate-fade-in animation-delay-200">
                    CleanConnect
                </h1>
                <p className="text-primary-100 text-lg animate-fade-in animation-delay-400">
                    Find Trusted Cleaners Near You
                </p>

                {/* Loading Indicator */}
                <div className="mt-12 flex space-x-2 animate-pulse-slow">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
            </div>
        </div>
    );
}
