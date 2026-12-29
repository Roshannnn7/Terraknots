'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-toastify';
import { User, MapPin, Save, Package } from 'lucide-react';

export default function AccountPage() {
    const { user, updateProfile, loading: authLoading, isAuthenticated } = useAuth();
    const router = useRouter();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: {
            street: '',
            city: '',
            state: '',
            pincode: '',
        },
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.replace('/login?redirect=/account');
        }

        if (user) {
            setFormData({
                name: user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                address: {
                    street: user.address?.street || '',
                    city: user.address?.city || '',
                    state: user.address?.state || '',
                    pincode: user.address?.pincode || '',
                },
            });
        }
    }, [user, authLoading, isAuthenticated, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.phone && !/^[6-9]\d{9}$/.test(formData.phone)) {
            return toast.error('Please enter a valid 10-digit mobile number');
        }

        if (formData.address?.pincode && !/^[1-9][0-9]{5}$/.test(formData.address.pincode)) {
            return toast.error('Please enter a valid 6-digit pincode');
        }

        setLoading(true);
        try {
            await updateProfile({
                name: formData.name,
                phone: formData.phone,
                address: formData.address,
            });
            toast.success('Profile saved');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Unable to update profile');
        } finally {
            setLoading(false);
        }
    };

    if (authLoading || !isAuthenticated) return null;

    return (
        <>
            <AnnouncementBar />
            <Navbar />

            <main className="py-12 md:py-16 bg-background min-h-[calc(100vh-140px)]">
                <div className="container max-w-5xl">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        {/* Sidebar */}
                        <aside className="lg:col-span-1 space-y-4">
                            <div className="bg-white p-6 rounded-2xl border border-black/[0.06] shadow-card text-center">
                                <div className="w-14 h-14 bg-off-white text-dark rounded-full flex items-center justify-center mx-auto mb-3 text-lg font-semibold">
                                    {user?.name?.charAt(0).toUpperCase()}
                                </div>
                                <h2 className="text-base font-semibold text-dark truncate">{user?.name}</h2>
                                <p className="text-xs text-light truncate mt-0.5">{user?.email}</p>
                            </div>

                            <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-2 space-y-1">
                                <Link
                                    href="/account"
                                    className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-off-white text-dark text-sm font-medium"
                                >
                                    <User size={16} />
                                    <span>Profile</span>
                                </Link>
                                <Link
                                    href="/account/orders"
                                    className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-light hover:text-dark hover:bg-off-white/60 text-sm font-medium transition-colors"
                                >
                                    <Package size={16} />
                                    <span>Orders</span>
                                </Link>
                            </div>
                        </aside>

                        {/* Main Form */}
                        <div className="lg:col-span-3">
                            <div className="bg-white p-6 md:p-8 rounded-2xl border border-black/[0.06] shadow-card space-y-6">
                                <div className="pb-4 border-b border-black/[0.06]">
                                    <h1 className="text-2xl font-semibold text-dark">Account Details</h1>
                                    <p className="text-sm text-light mt-1">
                                        Keep your contact and shipping details ready for faster checkout.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium text-dark">Full Name</label>
                                            <input
                                                type="text"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="input-field"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium text-dark">Email</label>
                                            <input
                                                type="email"
                                                disabled
                                                value={formData.email}
                                                className="input-field bg-off-white text-light cursor-not-allowed"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium text-dark">Phone Number</label>
                                            <input
                                                type="tel"
                                                value={formData.phone}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                                                    })
                                                }
                                                className="input-field"
                                                placeholder="10-digit mobile number"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-4 pt-5 border-t border-black/[0.06]">
                                        <div className="flex items-center gap-2 text-dark">
                                            <MapPin size={16} />
                                            <h2 className="text-base font-semibold">Default Shipping Address</h2>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="sm:col-span-2 space-y-1.5">
                                                <label className="text-xs font-medium text-dark">Street Address</label>
                                                <input
                                                    type="text"
                                                    value={formData.address.street}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            address: { ...formData.address, street: e.target.value },
                                                        })
                                                    }
                                                    className="input-field"
                                                    placeholder="House no., street, area"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-medium text-dark">City</label>
                                                <input
                                                    type="text"
                                                    value={formData.address.city}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            address: { ...formData.address, city: e.target.value },
                                                        })
                                                    }
                                                    className="input-field"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-medium text-dark">State</label>
                                                <input
                                                    type="text"
                                                    value={formData.address.state}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            address: { ...formData.address, state: e.target.value },
                                                        })
                                                    }
                                                    className="input-field"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-medium text-dark">Pincode</label>
                                                <input
                                                    type="text"
                                                    value={formData.address.pincode}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            address: {
                                                                ...formData.address,
                                                                pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                                                            },
                                                        })
                                                    }
                                                    className="input-field"
                                                    placeholder="6-digit PIN"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="btn-primary px-6 py-3 text-sm inline-flex items-center gap-2"
                                    >
                                        {loading ? (
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                <Save size={15} />
                                                <span>Save Changes</span>
                                            </>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
