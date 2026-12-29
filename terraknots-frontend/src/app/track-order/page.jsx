'use client';

import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import { Package, Truck, CheckCircle, MapPin, Inbox, XCircle } from 'lucide-react';
import api from '@/lib/api';

const statusSteps = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'];

export default function TrackOrderPage() {
    const [orderId, setOrderId] = useState('');
    const [email, setEmail] = useState('');
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const handleTrack = async (e) => {
        e.preventDefault();
        setLoading(true);
        setSearched(true);
        try {
            const { data } = await api.post('/orders/track', {
                orderId: orderId.trim(),
                email: email.trim(),
            });
            setOrder(data.order);
        } catch {
            setOrder(null);
        } finally {
            setLoading(false);
        }
    };

    const currentStep = order ? statusSteps.indexOf(order.orderStatus) : -1;

    return (
        <>
            <AnnouncementBar />
            <Navbar />

            <main className="min-h-[calc(100vh-140px)] bg-background py-14 px-4">
                <div className="max-w-3xl mx-auto space-y-8">
                    <div className="text-center space-y-2">
                        <span className="section-label">Order Lookup</span>
                        <h1 className="text-3xl md:text-4xl font-semibold text-dark tracking-tight">
                            Track your order
                        </h1>
                        <p className="text-sm text-light">
                            Enter your Order ID (e.g. TK-10001) and the account email used at checkout.
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-6 md:p-8 space-y-8">
                        <form onSubmit={handleTrack} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark">Order ID</label>
                                <input
                                    type="text"
                                    required
                                    className="input-field"
                                    placeholder="TK-10001"
                                    value={orderId}
                                    onChange={(e) => setOrderId(e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark">Account Email</label>
                                <input
                                    type="email"
                                    required
                                    className="input-field"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <button type="submit" disabled={loading} className="w-full btn-primary h-11 text-sm">
                                    {loading ? 'Checking order...' : 'Track Order'}
                                </button>
                            </div>
                        </form>

                        {searched && !loading && (
                            <div className="pt-6 border-t border-black/[0.06]">
                                {order ? (
                                    <div className="space-y-6">
                                        {order.orderStatus === 'cancelled' ? (
                                            <div className="p-4 rounded-xl bg-red-50 text-error text-sm font-medium">
                                                This order ({order.orderId}) has been cancelled.
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-5 gap-2">
                                                {statusSteps.map((step, idx) => {
                                                    const done = idx <= currentStep;
                                                    return (
                                                        <div key={step} className="flex flex-col items-center gap-2 text-center">
                                                            <div
                                                                className={`w-9 h-9 rounded-full flex items-center justify-center border ${
                                                                    done
                                                                        ? 'bg-dark border-dark text-white'
                                                                        : 'bg-off-white border-black/10 text-light'
                                                                }`}
                                                            >
                                                                {idx === 0 && <Inbox size={15} />}
                                                                {idx === 1 && <CheckCircle size={15} />}
                                                                {idx === 2 && <Package size={15} />}
                                                                {idx === 3 && <Truck size={15} />}
                                                                {idx === 4 && <MapPin size={15} />}
                                                            </div>
                                                            <span
                                                                className={`text-[11px] capitalize font-medium ${
                                                                    done ? 'text-dark' : 'text-light'
                                                                }`}
                                                            >
                                                                {step}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="p-4 rounded-xl bg-off-white/60 border border-black/[0.06] space-y-1.5">
                                                <p className="text-[11px] uppercase tracking-wider text-light">Shipment</p>
                                                {order.trackingId ? (
                                                    <div className="text-xs space-y-1">
                                                        <p>
                                                            Courier: <strong className="text-dark">{order.courierName}</strong>
                                                        </p>
                                                        <p>
                                                            Tracking ID: <strong className="text-dark">{order.trackingId}</strong>
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-light">
                                                        Tracking details will appear once dispatched.
                                                    </p>
                                                )}
                                            </div>
                                            <div className="p-4 rounded-xl bg-off-white/60 border border-black/[0.06] space-y-1">
                                                <p className="text-[11px] uppercase tracking-wider text-light">Destination</p>
                                                <p className="text-sm font-medium text-dark">
                                                    {order.shippingAddress?.fullName}
                                                </p>
                                                <p className="text-xs text-light">
                                                    {order.shippingAddress?.city}, {order.shippingAddress?.state} —{' '}
                                                    {order.shippingAddress?.pincode}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-8 space-y-2">
                                        <XCircle size={28} className="mx-auto text-light" />
                                        <h3 className="text-base font-semibold text-dark">Order not found</h3>
                                        <p className="text-xs text-light">
                                            Please double-check your Order ID and email address.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
