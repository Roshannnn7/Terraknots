'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { formatPrice, formatDate, getStatusInfo } from '@/lib/utils';
import { User, Package, ChevronRight, ShoppingBag } from 'lucide-react';

export default function OrderHistoryPage() {
    const { isAuthenticated, loading: authLoading } = useAuth();
    const router = useRouter();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.replace('/login?redirect=/account/orders');
        }
    }, [authLoading, isAuthenticated, router]);

    useEffect(() => {
        if (!isAuthenticated) return;
        const fetchOrders = async () => {
            try {
                const { data } = await api.get('/orders/my-orders');
                setOrders(data.orders || []);
            } catch (error) {
                console.error('Error fetching orders:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, [isAuthenticated]);

    if (authLoading || !isAuthenticated) return null;

    return (
        <>
            <AnnouncementBar />
            <Navbar />

            <main className="py-12 md:py-16 bg-background min-h-[calc(100vh-140px)]">
                <div className="container max-w-5xl">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        <aside className="lg:col-span-1">
                            <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-2 space-y-1">
                                <Link
                                    href="/account"
                                    className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-light hover:text-dark hover:bg-off-white/60 text-sm font-medium transition-colors"
                                >
                                    <User size={16} />
                                    <span>Profile</span>
                                </Link>
                                <Link
                                    href="/account/orders"
                                    className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-off-white text-dark text-sm font-medium"
                                >
                                    <Package size={16} />
                                    <span>Orders</span>
                                </Link>
                            </div>
                        </aside>

                        <div className="lg:col-span-3 space-y-6">
                            <div className="pb-4 border-b border-black/[0.06]">
                                <h1 className="text-2xl font-semibold text-dark">Order History</h1>
                                <p className="text-sm text-light mt-1">Track and review your TerraKnots orders.</p>
                            </div>

                            {loading ? (
                                <div className="space-y-4">
                                    {[1, 2].map((i) => (
                                        <div key={i} className="h-36 skeleton rounded-2xl" />
                                    ))}
                                </div>
                            ) : orders.length > 0 ? (
                                <div className="space-y-4">
                                    {orders.map((order) => (
                                        <div
                                            key={order._id}
                                            className="bg-white rounded-2xl border border-black/[0.06] shadow-card overflow-hidden"
                                        >
                                            <div className="px-6 py-4 bg-off-white/50 border-b border-black/[0.06] flex flex-wrap items-center justify-between gap-4 text-xs">
                                                <div className="flex flex-wrap gap-6">
                                                    <div>
                                                        <span className="text-light block">Date</span>
                                                        <span className="font-medium text-dark">
                                                            {formatDate(order.createdAt)}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <span className="text-light block">Total</span>
                                                        <span className="font-medium text-dark">
                                                            {formatPrice(order.totalAmount)}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <span className="text-light block">Ship to</span>
                                                        <span className="font-medium text-dark">
                                                            {order.shippingAddress?.city}
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className="font-semibold text-dark">#{order.orderId}</span>
                                            </div>

                                            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                                                <div className="space-y-3">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span
                                                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize ${
                                                                getStatusInfo(order.orderStatus).color
                                                            }`}
                                                        >
                                                            {order.orderStatus}
                                                        </span>
                                                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-off-white text-light">
                                                            {order.paymentMethod === 'cod'
                                                                ? 'Cash on Delivery'
                                                                : order.paymentStatus === 'paid'
                                                                ? 'UPI Verified'
                                                                : 'UPI (Verification Pending)'}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        {order.items?.slice(0, 4).map((item, i) => (
                                                            <div
                                                                key={i}
                                                                className="relative w-12 h-14 rounded-lg overflow-hidden bg-off-white border border-black/[0.06]"
                                                            >
                                                                <Image
                                                                    src={item.image || '/images/logo.png'}
                                                                    alt={item.name}
                                                                    fill
                                                                    className="object-cover"
                                                                />
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <Link
                                                    href={`/account/orders/${order._id}`}
                                                    className="btn-secondary text-xs px-4 py-2.5 inline-flex items-center justify-center gap-1.5"
                                                >
                                                    <span>View Details</span>
                                                    <ChevronRight size={14} />
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-white rounded-2xl border border-black/[0.06] p-12 text-center space-y-4">
                                    <div className="w-12 h-12 rounded-full bg-off-white flex items-center justify-center mx-auto text-light">
                                        <ShoppingBag size={22} />
                                    </div>
                                    <div className="space-y-1">
                                        <h2 className="text-lg font-semibold text-dark">No orders yet</h2>
                                        <p className="text-sm text-light">Your placed orders will appear here.</p>
                                    </div>
                                    <Link href="/shop" className="btn-primary inline-flex px-6 py-2.5 text-sm">
                                        Browse Shop
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
