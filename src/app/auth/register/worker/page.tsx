'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';

export default function WorkerRegistrationPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        email: '', // Added as it was in original auth
        phone: '',
        password: '',
        gender: 'male',
        idType: 'aadhaar',
        idProof: null as File | null,
        city: '',
        area: '',
        role: 'WORKER'
    });

    const handleNext = () => {
        // Basic validation before next
        if (step === 1) {
            if (!formData.name || !formData.email || !formData.phone || !formData.password) {
                setError('Please fill all fields');
                return;
            }
        }
        setError('');
        setStep(step + 1);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Register API call
            const response = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                    role: 'WORKER',
                    name: formData.name, // Assuming API supports these additional fields or we need to update API
                    phone: formData.phone,
                    city: formData.city,
                    area: formData.area
                    // We might need to handle file upload separately or mock it for now
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || 'Registration failed');
                setLoading(false);
                return;
            }

            // Auto login
            const result = await signIn('credentials', {
                email: formData.email,
                password: formData.password,
                redirect: false,
            });

            if (result?.error) {
                setError('Account created but login failed.');
                setLoading(false);
                return;
            }

            // Redirect to worker subscription plan selection
            router.push('/worker/subscription');
        } catch (err) {
            setError('Something went wrong. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="mobile-container w-full max-w-md">
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <button
                            onClick={() => step > 1 ? setStep(step - 1) : router.back()}
                            className="text-gray-500 hover:text-gray-700"
                        >
                            ← Back
                        </button>
                        <span className="text-sm font-medium text-gray-500">Step {step} of 2</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary-600 transition-all duration-300"
                            style={{ width: `${(step / 2) * 100}%` }}
                        />
                    </div>
                </div>

                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">Worker Registration</h1>
                    <p className="text-gray-600">Join as a cleaning professional</p>
                </div>

                <Card className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {step === 1 ? (
                            <>
                                <Input
                                    label="Full Name"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                                <Input
                                    type="email"
                                    label="Email Address"
                                    placeholder="your@email.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                                <Input
                                    label="Phone Number"
                                    placeholder="9876543210"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    required
                                />
                                <Input
                                    type="password"
                                    label="Create Password"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                />
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                                    <div className="flex gap-4">
                                        <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="male"
                                                checked={formData.gender === 'male'}
                                                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                                className="mr-2"
                                            />
                                            Male
                                        </label>
                                        <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="female"
                                                checked={formData.gender === 'female'}
                                                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                                className="mr-2"
                                            />
                                            Female
                                        </label>
                                    </div>
                                </div>

                                <Button
                                    type="button"
                                    fullWidth
                                    onClick={handleNext}
                                >
                                    Continue
                                </Button>
                            </>
                        ) : (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">ID Proof Type</label>
                                    <select
                                        className="input"
                                        value={formData.idType}
                                        onChange={(e) => setFormData({ ...formData, idType: e.target.value })}
                                    >
                                        <option value="aadhaar">Aadhaar Card</option>
                                        <option value="pan">PAN Card</option>
                                        <option value="ration">Ration Card</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Upload ID Proof</label>
                                    <div 
                                        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
                                            formData.idProof ? 'border-success-500 bg-success-50' : 'border-gray-300 hover:border-primary-500'
                                        }`}
                                        onClick={() => document.getElementById('id-upload')?.click()}
                                    >
                                        {formData.idProof ? (
                                            <div className="text-success-700">
                                                <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                <p className="font-medium text-sm">{formData.idProof.name}</p>
                                                <p className="text-xs mt-1 text-success-600">Click to change file</p>
                                            </div>
                                        ) : (
                                            <>
                                                <svg className="w-8 h-8 mx-auto mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                                </svg>
                                                <p className="text-sm text-gray-500">Click to upload or drag and drop</p>
                                                <p className="text-xs text-gray-400 mt-1">PNG, JPG, PDF up to 5MB</p>
                                            </>
                                        )}
                                        <input 
                                            id="id-upload"
                                            type="file" 
                                            className="hidden" 
                                            accept="image/png, image/jpeg, application/pdf"
                                            onChange={(e) => {
                                                if (e.target.files && e.target.files[0]) {
                                                    setFormData({ ...formData, idProof: e.target.files[0] });
                                                }
                                            }}
                                        />
                                    </div>
                                </div>

                                <Input
                                    label="City"
                                    placeholder="e.g. Mumbai"
                                    value={formData.city}
                                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                    required
                                />
                                <Input
                                    label="Area / Locality"
                                    placeholder="e.g. Andheri West"
                                    value={formData.area}
                                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                                    required
                                />

                                {error && (
                                    <div className="p-3 bg-error-50 border border-error-200 rounded-button text-error-700 text-sm">
                                        {error}
                                    </div>
                                )}

                                <Button
                                    type="submit"
                                    variant="primary"
                                    fullWidth
                                    loading={loading}
                                >
                                    Complete Registration
                                </Button>
                            </>
                        )}
                    </form>
                </Card>
            </div>
        </div>
    );
}
