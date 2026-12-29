'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import api from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { CheckCircle2, Package, MapPin } from 'lucide-react';

export default function OrderSuccessPage() {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const { data } = await api.get(`/orders/${id}`);
                setOrder(data.order);
            } catch (error) {
                console.error('Error fetching order:', error);
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchOrder();
    }, [id]);

    if (loading) {
        return (
            <>
                <AnnouncementBar />
                <Navbar />
                <main className="min-h-[70vh] flex items-center justify-center bg-background">
                    <div className="w-7 h-7 border-2 border-dark border-t-transparent rounded-full animate-spin" />
                </main>
                <Footer />
            </>
        );
    }

    if (!order) {
        return (
            <>
                <AnnouncementBar />
                <Navbar />
                <main className="min-h-[70vh] flex flex-col items-center justify-center bg-background px-4 text-center space-y-4">
                    <h1 className="text-2xl font-semibold text-dark">Order not found</h1>
                    <Link href="/account/orders" className="btn-primary text-sm px-6 py-2.5">
                        View My Orders
                    </Link>
                </main>
                <Footer />
            </>
        );
    }

    const paymentLabel =
        order.paymentMethod === 'upi_manual'
            ? 'UPI Transfer'
            : order.paymentMethod === 'cod'
            ? 'Cash on Delivery'
            : order.paymentMethod;

    return (
        <>
            <AnnouncementBar />
            <Navbar />

            <main className="py-14 md:py-20 bg-background min-h-[calc(100vh-140px)]">
                <div className="container max-w-3xl space-y-8">
                    <div className="text-center space-y-3">
                        <div className="w-12 h-12 rounded-full bg-green-50 text-success flex items-center justify-center mx-auto">
                            <CheckCircle2 size={26} />
                        </div>
                        <p className="text-xs font-medium uppercase tracking-[0.14em] text-light">
                            Order #{order.orderId}
                        </p>
                        <h1 className="text-3xl md:text-4xl font-semibold text-dark tracking-tight">
                            Thank you for your order
                        </h1>
                        <p className="text-sm text-light max-w-md mx-auto">
                            Confirmation details have been sent to{' '}
                            <span className="text-dark font-medium">
                                {order.user?.email || 'your email address'}
                            </span>
                            .
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-2xl border border-black/[0.06] shadow-card space-y-4">
                            <div className="flex items-center gap-2 text-dark">
                                <MapPin size={16} />
                                <h2 className="text-sm font-semibold">Shipping Details</h2>
                            </div>
                            <div className="text-sm text-light space-y-1">
                                <p className="font-medium text-dark">{order.shippingAddress?.fullName}</p>
                                <p>{order.shippingAddress?.addressLine1}</p>
                                {order.shippingAddress?.addressLine2 && (
                                    <p>{order.shippingAddress.addressLine2}</p>
                                )}
                                <p>
                                    {order.shippingAddress?.city}, {order.shippingAddress?.state} —{' '}
                                    {order.shippingAddress?.pincode}
                                </p>
                                <p>Phone: {order.shippingAddress?.phone}</p>
                            </div>
                            <div className="pt-3 border-t border-black/[0.06] text-xs text-light space-y-1">
                                <p>
                                    Payment: <span className="text-dark font-medium">{paymentLabel}</span>
                                </p>
                                {order.manualPaymentTransactionId && (
                                    <p>
                                        UPI Ref:{' '}
                                        <span className="text-dark font-medium">
                                            {order.manualPaymentTransactionId}
                                        </span>
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl border border-black/[0.06] shadow-card space-y-4">
                            <div className="flex items-center gap-2 text-dark">
                                <Package size={16} />
                                <h2 className="text-sm font-semibold">Order Summary</h2>
                            </div>
                            <div className="space-y-2.5">
                                {order.items.map((item, idx) => (
                                    <div key={item._id || idx} className="flex justify-between text-sm">
                                        <span className="text-light">
                                            {item.name} × {item.quantity}
                                        </span>
                                        <span className="text-dark font-medium">
                                            {formatPrice(item.price * item.quantity)}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-3 border-t border-black/[0.06] space-y-1.5 text-sm">
                                <div className="flex justify-between text-light">
                                    <span>Shipping</span>
                                    <span className="text-dark">
                                        {order.shippingCharge === 0 ? 'Free' : formatPrice(order.shippingCharge)}
                                    </span>
                                </div>
                                {order.codCharge > 0 && (
                                    <div className="flex justify-between text-light">
                                        <span>COD Fee</span>
                                        <span className="text-dark">{formatPrice(order.codCharge)}</span>
                                    </div>
                                )}
                                {order.discount > 0 && (
                                    <div className="flex justify-between text-success">
                                        <span>Discount</span>
                                        <span>-{formatPrice(order.discount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-semibold text-base text-dark pt-2 border-t border-black/[0.06]">
                                    <span>Total</span>
                                    <span>{formatPrice(order.totalAmount)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <Link href="/account/orders" className="btn-primary px-6 py-3 text-sm">
                            View My Orders
                        </Link>
                        <Link href="/shop" className="btn-secondary px-6 py-3 text-sm">
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
