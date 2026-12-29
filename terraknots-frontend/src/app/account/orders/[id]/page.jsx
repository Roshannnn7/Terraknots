'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Copy, CheckCircle, Truck, MapPin, CreditCard, Printer } from 'lucide-react';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { formatPrice, copyToClipboard } from '@/lib/utils';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

const STATUS_STEPS = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'];

const STATUS_COLORS = {
    placed: { bg: '#EBF4FF', text: '#1D4ED8', label: 'Placed' },
    confirmed: { bg: '#FEF3C7', text: '#B45309', label: 'Confirmed' },
    packed: { bg: '#F3E8FF', text: '#7E22CE', label: 'Packed' },
    shipped: { bg: '#E0E7FF', text: '#4338CA', label: 'Shipped' },
    delivered: { bg: '#DCFCE7', text: '#15803D', label: 'Delivered' },
    cancelled: { bg: '#FEE2E2', text: '#B91C1C', label: 'Cancelled' },
};

export default function OrderDetailPage() {
    const { id } = useParams();
    const { isAuthenticated, loading: authLoading } = useAuth();
    const router = useRouter();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.replace(`/login?redirect=/account/orders/${id}`);
        }
    }, [authLoading, isAuthenticated, router, id]);

    useEffect(() => {
        if (!isAuthenticated || !id) return;
        const fetchOrder = async () => {
            try {
                const { data } = await api.get(`/orders/${id}`);
                setOrder(data.order);
            } catch {
                router.push('/account/orders');
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [id, isAuthenticated, router]);

    const handleCopyOrderId = async () => {
        if (!order?.orderId) return;
        await copyToClipboard(order.orderId);
        setCopied(true);
        toast.success('Order ID copied');
        setTimeout(() => setCopied(false), 2000);
    };

    if (authLoading || loading) {
        return (
            <>
                <AnnouncementBar />
                <Navbar />
                <main className="min-h-screen py-14 bg-background">
                    <div className="container max-w-3xl">
                        <div className="skeleton h-80 rounded-2xl" />
                    </div>
                </main>
                <Footer />
            </>
        );
    }

    if (!order) return null;

    const statusInfo = STATUS_COLORS[order.orderStatus] || STATUS_COLORS.placed;
    const currentStepIndex = STATUS_STEPS.indexOf(order.orderStatus);
    const isCancelled = order.orderStatus === 'cancelled';

    return (
        <>
            <AnnouncementBar />
            <Navbar />

            <main className="min-h-screen py-12 md:py-16 bg-background">
                <div className="container max-w-3xl space-y-5">
                    <Link
                        href="/account/orders"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-light hover:text-dark transition-colors no-print"
                    >
                        <ArrowLeft size={14} /> Back to Orders
                    </Link>

                    <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-6 md:p-8 space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-black/[0.06]">
                            <div>
                                <div className="flex items-center gap-2.5 mb-1">
                                    <h1 className="text-xl font-semibold text-dark">Order #{order.orderId}</h1>
                                    <button
                                        onClick={handleCopyOrderId}
                                        className="text-light hover:text-dark transition-colors"
                                        aria-label="Copy Order ID"
                                    >
                                        {copied ? <CheckCircle size={14} className="text-success" /> : <Copy size={14} />}
                                    </button>
                                    <span
                                        className="text-[11px] font-medium px-2.5 py-0.5 rounded-full"
                                        style={{ backgroundColor: statusInfo.bg, color: statusInfo.text }}
                                    >
                                        {statusInfo.label}
                                    </span>
                                </div>
                                <p className="text-xs text-light">
                                    Placed on {order.createdAt ? format(new Date(order.createdAt), 'dd MMM yyyy, hh:mm a') : 'N/A'}
                                </p>
                            </div>
                        </div>

                        {!isCancelled && (
                            <div className="grid grid-cols-5 gap-2 py-2">
                                {STATUS_STEPS.map((step, i) => {
                                    const done = i <= currentStepIndex;
                                    return (
                                        <div key={step} className="text-center space-y-1.5">
                                            <div
                                                className={`h-1.5 rounded-full ${
                                                    done ? 'bg-dark' : 'bg-off-white'
                                                }`}
                                            />
                                            <p
                                                className={`text-[11px] capitalize font-medium ${
                                                    done ? 'text-dark' : 'text-light'
                                                }`}
                                            >
                                                {step}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {order.trackingId && (
                            <div className="p-4 rounded-xl bg-off-white/70 border border-black/[0.06] flex items-center justify-between text-xs">
                                <span className="text-light">
                                    Courier: <strong className="text-dark">{order.courierName || 'Courier'}</strong>
                                </span>
                                <span className="text-light">
                                    Tracking ID: <strong className="text-dark">{order.trackingId}</strong>
                                </span>
                            </div>
                        )}

                        {/* Items */}
                        <div className="space-y-3">
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-light">Items</h2>
                            {(order.items || []).map((item, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-4 p-3 bg-off-white/50 rounded-xl border border-black/[0.04]"
                                >
                                    <img
                                        src={item.image || '/images/logo.png'}
                                        alt={item.name}
                                        className="w-14 h-14 rounded-lg object-cover bg-white shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-dark text-sm truncate">{item.name}</p>
                                        <p className="text-xs text-light">
                                            Qty {item.quantity} × {formatPrice(item.price)}
                                        </p>
                                    </div>
                                    <p className="font-semibold text-dark text-sm shrink-0">
                                        {formatPrice(item.price * item.quantity)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-6 space-y-3">
                            <div className="flex items-center gap-2 text-dark">
                                <MapPin size={16} />
                                <h2 className="text-sm font-semibold">Shipping Address</h2>
                            </div>
                            <div className="text-sm text-light space-y-0.5">
                                <p className="font-medium text-dark">{order.shippingAddress?.fullName}</p>
                                <p>{order.shippingAddress?.addressLine1}</p>
                                {order.shippingAddress?.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                                <p>
                                    {order.shippingAddress?.city}, {order.shippingAddress?.state} —{' '}
                                    {order.shippingAddress?.pincode}
                                </p>
                                <p>Phone: {order.shippingAddress?.phone}</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-6 space-y-3">
                            <div className="flex items-center gap-2 text-dark">
                                <CreditCard size={16} />
                                <h2 className="text-sm font-semibold">Payment Summary</h2>
                            </div>
                            <div className="text-xs space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-light">Method</span>
                                    <span className="font-medium text-dark">
                                        {order.paymentMethod === 'upi_manual'
                                            ? 'UPI Transfer'
                                            : order.paymentMethod === 'cod'
                                            ? 'Cash on Delivery'
                                            : order.paymentMethod}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-light">Status</span>
                                    <span
                                        className={`font-medium capitalize ${
                                            order.paymentStatus === 'paid' ? 'text-success' : 'text-warning'
                                        }`}
                                    >
                                        {order.paymentStatus}
                                    </span>
                                </div>
                                {order.manualPaymentTransactionId && (
                                    <div className="flex justify-between">
                                        <span className="text-light">UPI Ref</span>
                                        <span className="font-medium text-dark">{order.manualPaymentTransactionId}</span>
                                    </div>
                                )}
                                <div className="border-t border-black/[0.06] pt-2 space-y-1.5">
                                    <div className="flex justify-between text-light">
                                        <span>Subtotal</span>
                                        <span className="text-dark">{formatPrice(order.subtotal || 0)}</span>
                                    </div>
                                    <div className="flex justify-between text-light">
                                        <span>Shipping</span>
                                        <span className="text-dark">
                                            {order.shippingCharge === 0 ? 'Free' : formatPrice(order.shippingCharge || 0)}
                                        </span>
                                    </div>
                                    {(order.codCharge || 0) > 0 && (
                                        <div className="flex justify-between text-light">
                                            <span>COD Fee</span>
                                            <span className="text-dark">{formatPrice(order.codCharge)}</span>
                                        </div>
                                    )}
                                    {(order.discount || 0) > 0 && (
                                        <div className="flex justify-between text-success">
                                            <span>Discount</span>
                                            <span>-{formatPrice(order.discount)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between font-semibold text-sm text-dark pt-2 border-t border-black/[0.06]">
                                        <span>Total</span>
                                        <span>{formatPrice(order.totalAmount || 0)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-3 no-print">
                        <Link href="/track-order" className="btn-secondary text-xs px-5 py-2.5 inline-flex items-center gap-1.5">
                            <Truck size={14} /> Track Order
                        </Link>
                        <button
                            onClick={() => window.print()}
                            className="btn-secondary text-xs px-5 py-2.5 inline-flex items-center gap-1.5"
                        >
                            <Printer size={14} /> Print Receipt
                        </button>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
