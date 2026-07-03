'use client';

import { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import BottomNav from '@/components/BottomNav';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useRouter } from 'next/navigation';

export default function WorkerProfilePage() {
    const router = useRouter();
    const { data: session } = useSession();
    
    // Fallback/Mock data for missing pieces
    const [planData] = useState({
        plan: '3 Months',
        planExpiry: '24 April 2026',
        daysLeft: 84
    });

    const [earnings] = useState({
        online: 12500,
        cash: 4500,
        total: 17000
    });

    const [manualEarnings, setManualEarnings] = useState('');

    const userName = session?.user?.name || 'Worker';
    const userPhone = session?.user?.email || '+91 00000 00000'; // Since we used email for login

    // Edit Profile State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [editForm, setEditForm] = useState({
        name: userName,
        phone: userPhone,
    });

    const handleAddCash = (e: React.FormEvent) => {
        e.preventDefault();
        alert('Cash earnings updated!');
        setManualEarnings('');
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        // Simulate API call for now since we don't have a profile update endpoint
        setTimeout(() => {
            setIsSaving(false);
            setIsEditModalOpen(false);
            alert('Profile updated successfully! (Note: Actual refresh requires backend endpoint)');
        }, 1000);
    };

    const openEditModal = () => {
        setEditForm({ name: userName, phone: userPhone });
        setIsEditModalOpen(true);
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white shadow-sm pt-8 pb-6 px-4">
                <div className="mobile-container flex items-center gap-4">
                    <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center text-3xl border-4 border-white shadow-md">
                        👷
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">{userName}</h1>
                        <p className="text-gray-500">{userPhone}</p>
                        <button 
                            className="text-sm text-primary-600 font-medium mt-1"
                            onClick={openEditModal}
                        >
                            Edit Profile
                        </button>
                    </div>
                </div>
            </div>

            <main className="mobile-container py-6 space-y-6">
                {/* Subscription Info */}
                <Card>
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide">Current Plan</h2>
                            <p className="text-lg font-bold text-gray-900 mt-1">{planData.plan}</p>
                        </div>
                        <div className="text-right">
                            <span className="bg-success-100 text-success-800 text-xs font-bold px-2 py-1 rounded-full">ACTIVE</span>
                            <p className="text-xs text-gray-400 mt-1">Expires {planData.planExpiry}</p>
                        </div>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div className="bg-primary-600 h-2 rounded-full" style={{ width: '70%' }}></div>
                    </div>
                    <p className="text-xs text-gray-500 mb-4">{planData.daysLeft} days remaining</p>

                    <Button variant="outline" fullWidth size="sm" onClick={() => router.push('/worker/subscription')}>
                        Renew Plan
                    </Button>
                </Card>

                {/* Earnings Summary */}
                <div>
                    <h2 className="text-lg font-bold text-gray-900 mb-3">Earnings Overview</h2>
                    <div className="grid grid-cols-2 gap-3 mb-3">
                        <Card className="p-4 bg-primary-50 border-none">
                            <p className="text-xs text-gray-500 mb-1">Online Payment</p>
                            <p className="text-xl font-bold text-primary-700">₹{earnings.online}</p>
                        </Card>
                        <Card className="p-4 bg-green-50 border-none">
                            <p className="text-xs text-gray-500 mb-1">Cash Payment</p>
                            <p className="text-xl font-bold text-green-700">₹{earnings.cash}</p>
                        </Card>
                    </div>
                    <Card className="p-4 bg-gray-900 text-white">
                        <div className="flex justify-between items-center">
                            <span className="opacity-80">Total Earnings</span>
                            <span className="text-2xl font-bold">₹{earnings.total}</span>
                        </div>
                    </Card>
                </div>

                {/* Manual Cash Entry */}
                <Card>
                    <h3 className="font-bold text-gray-900 mb-3">Add Cash Earnings</h3>
                    <form onSubmit={handleAddCash} className="flex gap-2">
                        <div className="flex-1">
                            <Input
                                placeholder="Amount (₹)"
                                type="number"
                                value={manualEarnings}
                                onChange={(e) => setManualEarnings(e.target.value)}
                            />
                        </div>
                        <Button type="submit" variant="secondary">Add</Button>
                    </form>
                </Card>

                {/* Payment Setup */}
                <Card>
                    <h2 className="text-lg font-bold text-gray-900 mb-4">Payment Setup</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">UPI ID</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value="ramesh.worker@upi"
                                    readOnly
                                    className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-gray-600"
                                />
                                <button className="text-primary-600 text-sm font-medium">Change</button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">QR Code</label>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center text-center">
                                <div className="w-32 h-32 bg-gray-100 mb-2 rounded-lg flex items-center justify-center text-gray-400">
                                    [QR Image]
                                </div>
                                <button className="text-sm text-primary-600 font-medium">Upload New QR</button>
                            </div>
                        </div>
                    </div>
                </Card>

                <Button 
                    variant="outline" 
                    fullWidth 
                    className="text-error-600 border-error-200 hover:bg-error-50"
                    onClick={() => signOut({ callbackUrl: '/' })}
                >
                    Logout
                </Button>
            </main>

            {/* Edit Profile Modal */}
            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <Card className="w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-gray-900">Edit Profile</h3>
                            <button 
                                onClick={() => setIsEditModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-1"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleSaveProfile} className="p-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    value={editForm.name}
                                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 outline-none"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                <input
                                    type="text"
                                    value={editForm.phone}
                                    onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:ring-2 focus:ring-primary-500 outline-none"
                                    required
                                />
                            </div>
                            <div className="pt-2 flex gap-3">
                                <Button 
                                    type="button" 
                                    variant="secondary" 
                                    fullWidth 
                                    onClick={() => setIsEditModalOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button 
                                    type="submit" 
                                    variant="primary" 
                                    fullWidth
                                    loading={isSaving}
                                >
                                    Save Changes
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}

            <BottomNav role="WORKER" />
        </div>
    );
}
