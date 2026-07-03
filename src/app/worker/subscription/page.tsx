'use client';

import { useRouter } from 'next/navigation';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

const SUBSCRIPTION_PLANS = [
    {
        id: '1_month',
        duration: '1 Month',
        price: 1000,
        popular: false,
        features: ['Valid for 30 days', 'Unlimited leads', 'Profile visibility']
    },
    {
        id: '3_months',
        duration: '3 Months',
        price: 1500,
        popular: true,
        features: ['Valid for 90 days', 'Save ₹1500', 'Priority support', 'Verified badge']
    },
    {
        id: '6_months',
        duration: '6 Months',
        price: 4000,
        popular: false,
        features: ['Valid for 180 days', 'Long term validity', 'Premium listing']
    }
];

export default function SubscriptionPage() {
    const router = useRouter();

    const handleSelectPlan = (planId: string) => {
        // Here we would integrate payment gateway
        // For now, mock success and redirect to dashboard
        router.push('/worker/dashboard');
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="mobile-container max-w-md mx-auto">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Plan</h1>
                    <p className="text-gray-600">Select a subscription to start getting work</p>
                </div>

                <div className="space-y-4">
                    {SUBSCRIPTION_PLANS.map((plan) => (
                        <Card
                            key={plan.id}
                            className={`relative overflow-hidden border-2 transition-all ${plan.popular ? 'border-primary-500 shadow-md transform scale-105 z-10' : 'border-transparent'
                                }`}
                        >
                            {plan.popular && (
                                <div className="absolute top-0 right-0 bg-primary-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                                    RECOMMENDED
                                </div>
                            )}

                            <div className="p-4">
                                <div className="flex justify-between items-baseline mb-4">
                                    <h3 className="text-lg font-bold text-gray-900">{plan.duration}</h3>
                                    <div className="text-2xl font-bold text-primary-600">
                                        ₹{plan.price}
                                    </div>
                                </div>

                                <ul className="space-y-2 mb-6">
                                    {plan.features.map((feature, idx) => (
                                        <li key={idx} className="flex items-center text-sm text-gray-600">
                                            <svg className="w-4 h-4 text-success-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                            {feature}
                                        </li>
                                    ))}
                                </ul>

                                <Button
                                    fullWidth
                                    variant={plan.popular ? 'primary' : 'outline'}
                                    onClick={() => handleSelectPlan(plan.id)}
                                >
                                    Select Plan
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}
