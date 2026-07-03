'use client';

import { useRouter } from 'next/navigation';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function SelectionPage() {
    const router = useRouter();

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="mobile-container w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome</h1>
                    <p className="text-gray-600">Choose how adding you want to continue</p>
                </div>

                <div className="space-y-4">
                    <Card
                        hover
                        className="p-6 border-2 border-transparent hover:border-primary-500 transition-all group"
                        onClick={() => router.push('/auth/register/owner')}
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                                🏠
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-gray-900">I am a House Owner</h3>
                                <p className="text-sm text-gray-500">Looking for cleaning services</p>
                            </div>
                            <div className="text-gray-400">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </div>
                        </div>
                    </Card>

                    <Card
                        hover
                        className="p-6 border-2 border-transparent hover:border-primary-500 transition-all group"
                        onClick={() => router.push('/auth/register/worker')}
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                                👷
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-gray-900">I am a Worker</h3>
                                <p className="text-sm text-gray-500">Looking for extensive work</p>
                            </div>
                            <div className="text-gray-400">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </div>
                        </div>
                    </Card>
                </div>

                <div className="mt-8 text-center">
                    <p className="text-gray-600 mb-4">Already have an account?</p>
                    <Button
                        variant="outline"
                        fullWidth
                        onClick={() => router.push('/auth/login')}
                    >
                        Login
                    </Button>
                </div>
            </div>
        </div>
    );
}
