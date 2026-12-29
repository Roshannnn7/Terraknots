'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
    ArrowLeft,
    Printer,
    Truck,
    MapPin,
    CreditCard,
    CheckCircle,
    XCircle,
    Mail,
    Send,
    User,
    Package,
    Copy,
    AlertTriangle,
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { safeGet, safePut, safePost } from '@/lib/apiClient';
import { formatPrice } from '@/lib/utils';

const ORDER_STATUSES = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
const PAYMENT_STATUSES = ['pending', 'paid', 'failed'];

const STATUS_BADGE = {
    placed: 'bg-blue-50 text-blue-700 border-blue-200',
    confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    packed: 'bg-amber-50 text-amber-700 border-amber-200',
    shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    delivered: 'bg-green-50 text-green-700 border-green-200',
    cancelled: 'bg-red-50 text-red-700 border-red-200',
};

const PAYMENT_BADGE = {
    paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    failed: 'bg-red-50 text-red-700 border-red-200',
};

const formatPaymentMethod = (method) => {
    if (method === 'upi_manual') return 'Manual UPI';
    if (method === 'cod') return 'Cash on Delivery';
    if (method === 'razorpay') return 'Online';
    return method || 'N/A';
};

export default function OrderDetailsPage() {
    const { id } = useParams();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    const [selectedStatus, setSelectedStatus] = useState('placed');
    const [statusNote, setStatusNote] = useState('');
    const [savingStatus, setSavingStatus] = useState(false);

    const [selectedPaymentStatus, setSelectedPaymentStatus] = useState('pending');
    const [transactionIdInput, setTransactionIdInput] = useState('');
    const [savingPayment, setSavingPayment] = useState(false);

    const [trackingId, setTrackingId] = useState('');
    const [courierName, setCourierName] = useState('');
    const [savingTracking, setSavingTracking] = useState(false);

    const [resendingTarget, setResendingTarget] = useState('');
    const [cancelling, setCancelling] = useState(false);

    const fetchOrder = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        try {
            const data = await safeGet(`/orders/${id}`, { order: null });
            const doc = data?.order || data;
            if (doc && doc._id) {
                setOrder(doc);
                setSelectedStatus(doc.orderStatus || 'placed');
                setSelectedPaymentStatus(doc.paymentStatus || 'pending');
                setTransactionIdInput(doc.manualPaymentTransactionId || '');
                setTrackingId(doc.trackingId || '');
                setCourierName(doc.courierName || '');
            } else {
                setOrder(null);
            }
        } catch (error) {
            console.error('Error fetching order:', error);
            toast.error('Failed to load order');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchOrder();
    }, [fetchOrder]);

    const handleStatusSave = async (e) => {
        e.preventDefault();
        setSavingStatus(true);
        const result = await safePut(`/orders/${id}/status`, {
            orderStatus: selectedStatus,
            note: statusNote.trim() || undefined,
        });
        setSavingStatus(false);

        if (result.success) {
            toast.success(`Order status updated to ${selectedStatus}`);
            setStatusNote('');
            if (result.data?.order) setOrder(result.data.order);
            else fetchOrder();
        } else {
            toast.error(result.error || 'Failed to update status');
        }
    };

    const handlePaymentSave = async (nextStatus = selectedPaymentStatus) => {
        setSavingPayment(true);
        const result = await safePut(`/orders/${id}/payment-status`, {
            paymentStatus: nextStatus,
            transactionId: transactionIdInput.trim() || undefined,
        });
        setSavingPayment(false);

        if (result.success) {
            toast.success(
                nextStatus === 'paid'
                    ? 'Payment marked as paid & customer notified'
                    : `Payment status updated to ${nextStatus}`
            );
            if (result.data?.order) {
                setOrder(result.data.order);
                setSelectedStatus(result.data.order.orderStatus || selectedStatus);
                setSelectedPaymentStatus(result.data.order.paymentStatus || nextStatus);
            } else {
                fetchOrder();
            }
        } else {
            toast.error(result.error || 'Failed to update payment status');
        }
    };

    const handleTrackingSave = async (e) => {
        e.preventDefault();
        setSavingTracking(true);
        const result = await safePut(`/orders/${id}/tracking`, {
            trackingId: trackingId.trim(),
            courierName: courierName.trim(),
        });
        setSavingTracking(false);

        if (result.success) {
            toast.success('Tracking details saved');
            if (result.data?.order) setOrder(result.data.order);
            else fetchOrder();
        } else {
            toast.error(result.error || 'Failed to save tracking');
        }
    };

    const handleResendEmail = async (target) => {
        setResendingTarget(target);
        const result = await safePost(`/orders/${id}/resend-email`, { target });
        setResendingTarget('');

        if (result.success) {
            toast.success(result.data?.message || 'Notification email sent');
            if (result.data?.order) setOrder(result.data.order);
            else fetchOrder();
        } else {
            toast.error(result.error || 'Failed to send email. Check SMTP/Resend settings.');
            fetchOrder();
        }
    };

    const handleCancelOrder = async () => {
        const reason = window.prompt('Enter cancellation reason (optional):', 'Cancelled by store admin');
        if (reason === null) return;

        setCancelling(true);
        const result = await safePut(`/orders/${id}/cancel`, { reason: reason.trim() });
        setCancelling(false);

        if (result.success) {
            toast.success('Order cancelled and stock restored');
            fetchOrder();
        } else {
            toast.error(result.error || 'Failed to cancel order');
        }
    };

    const copyText = (text, label) => {
        if (!text || typeof navigator === 'undefined' || !navigator.clipboard) return;
        navigator.clipboard.writeText(text);
        toast.success(`${label} copied`);
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="h-10 w-64 bg-off-white rounded-xl animate-pulse" />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 h-80 bg-off-white rounded-2xl animate-pulse" />
                    <div className="h-80 bg-off-white rounded-2xl animate-pulse" />
                </div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="bg-white rounded-2xl border border-black/[0.06] p-12 text-center space-y-4">
                <Package className="mx-auto text-light" size={32} />
                <h1 className="text-xl font-semibold text-dark">Order not found</h1>
                <Link href="/admin/orders" className="btn-primary px-5 py-2.5 text-sm inline-block">
                    Back to Orders
                </Link>
            </div>
        );
    }

    const customerName =
        order.user?.name || order.guestInfo?.name || order.shippingAddress?.fullName || 'Customer';
    const customerEmail = order.user?.email || order.guestInfo?.email || '';
    const customerPhone = order.user?.phone || order.shippingAddress?.phone || '';
    const canCancel = !['cancelled', 'shipped', 'delivered'].includes(order.orderStatus);

    return (
        <div className="space-y-6">
            {/* Top Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
                <div className="space-y-1">
                    <Link
                        href="/admin/orders"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-light hover:text-dark transition-colors"
                    >
                        <ArrowLeft size={14} />
                        <span>Back to Orders</span>
                    </Link>
                    <div className="flex flex-wrap items-center gap-3">
                        <h1 className="text-2xl font-semibold text-dark">Order #{order.orderId}</h1>
                        <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${
                                STATUS_BADGE[order.orderStatus] || STATUS_BADGE.placed
                            }`}
                        >
                            {order.orderStatus}
                        </span>
                        <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${
                                PAYMENT_BADGE[order.paymentStatus] || PAYMENT_BADGE.pending
                            }`}
                        >
                            Payment: {order.paymentStatus}
                        </span>
                    </div>
                    <p className="text-xs text-light">
                        Placed on{' '}
                        {order.createdAt
                            ? format(new Date(order.createdAt), 'dd MMM yyyy, hh:mm a')
                            : '—'}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="btn-secondary px-4 py-2 text-xs inline-flex items-center gap-1.5"
                    >
                        <Printer size={14} />
                        <span>Print Invoice</span>
                    </button>

                    {canCancel && (
                        <button
                            type="button"
                            onClick={handleCancelOrder}
                            disabled={cancelling}
                            className="px-4 py-2 rounded-full text-xs font-medium bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50"
                        >
                            {cancelling ? 'Cancelling...' : 'Cancel Order & Restore Stock'}
                        </button>
                    )}
                </div>
            </div>

            {/* Print-only Header */}
            <div className="hidden print:block border-b pb-4 mb-4">
                <h1 className="text-xl font-bold">TerraKnots — Order Invoice #{order.orderId}</h1>
                <p className="text-xs text-light">
                    Date: {order.createdAt ? format(new Date(order.createdAt), 'dd MMM yyyy, hh:mm a') : ''}
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Items & Breakdown */}
                    <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-6 space-y-5">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold text-dark">
                                Items ({order.items?.length || 0})
                            </h2>
                            <span className="text-xs text-light">
                                Method: {formatPaymentMethod(order.paymentMethod)}
                            </span>
                        </div>

                        <div className="divide-y divide-black/[0.05]">
                            {(order.items || []).map((item, idx) => (
                                <div key={idx} className="py-3.5 flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-xl bg-off-white overflow-hidden shrink-0 border border-black/[0.05]">
                                        <img
                                            src={item.image || '/images/logo.png'}
                                            alt={item.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-dark truncate">{item.name}</p>
                                        <p className="text-xs text-light mt-0.5">
                                            Qty {item.quantity} × {formatPrice(item.price || 0)}
                                        </p>
                                    </div>
                                    <div className="text-sm font-semibold text-dark">
                                        {formatPrice((item.price || 0) * (item.quantity || 1))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Totals */}
                        <div className="border-t border-black/[0.06] pt-4 space-y-2 text-sm">
                            <div className="flex justify-between text-light">
                                <span>Subtotal</span>
                                <span className="text-dark">{formatPrice(order.subtotal || 0)}</span>
                            </div>
                            <div className="flex justify-between text-light">
                                <span>Shipping</span>
                                <span className="text-dark">
                                    {order.shippingCharge > 0 ? formatPrice(order.shippingCharge) : 'Free'}
                                </span>
                            </div>
                            {order.codCharge > 0 && (
                                <div className="flex justify-between text-light">
                                    <span>COD Fee</span>
                                    <span className="text-dark">{formatPrice(order.codCharge)}</span>
                                </div>
                            )}
                            {order.discount > 0 && (
                                <div className="flex justify-between text-emerald-700">
                                    <span>
                                        Discount {order.couponCode ? `(${order.couponCode})` : ''}
                                    </span>
                                    <span>-{formatPrice(order.discount)}</span>
                                </div>
                            )}
                            <div className="flex justify-between pt-2 border-t border-black/[0.06] text-base font-semibold text-dark">
                                <span>Total</span>
                                <span>{formatPrice(order.totalAmount || 0)}</span>
                            </div>
                        </div>

                        {order.orderNotes && (
                            <div className="rounded-xl bg-off-white p-3.5 text-xs text-dark">
                                <span className="font-semibold">Customer Note: </span>
                                {order.orderNotes}
                            </div>
                        )}

                        {order.cancelReason && (
                            <div className="rounded-xl bg-red-50 border border-red-100 p-3.5 text-xs text-red-800">
                                <span className="font-semibold">Cancellation Reason: </span>
                                {order.cancelReason}
                            </div>
                        )}
                    </div>

                    {/* Status Update Form */}
                    <form
                        onSubmit={handleStatusSave}
                        className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-6 space-y-4 print:hidden"
                    >
                        <h2 className="text-base font-semibold text-dark">Update Order Fulfillment</h2>
                        <p className="text-xs text-light">
                            Changing status to Confirmed, Packed, Shipped, Delivered, or Cancelled emails the
                            customer automatically.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-light mb-1.5">
                                    Order Status
                                </label>
                                <select
                                    className="input-field py-2.5 text-sm capitalize"
                                    value={selectedStatus}
                                    onChange={(e) => setSelectedStatus(e.target.value)}
                                >
                                    {ORDER_STATUSES.map((s) => (
                                        <option key={s} value={s} className="capitalize">
                                            {s}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-light mb-1.5">
                                    Timeline Note (optional)
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g., Dispatched via Delhivery"
                                    className="input-field py-2.5 text-sm"
                                    value={statusNote}
                                    onChange={(e) => setStatusNote(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={savingStatus}
                                className="btn-primary px-5 py-2.5 text-xs disabled:opacity-50"
                            >
                                {savingStatus ? 'Updating...' : 'Save Order Status'}
                            </button>
                        </div>
                    </form>

                    {/* Tracking Form */}
                    <form
                        onSubmit={handleTrackingSave}
                        className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-6 space-y-4 print:hidden"
                    >
                        <div className="flex items-center gap-2">
                            <Truck size={18} className="text-primary" />
                            <h2 className="text-base font-semibold text-dark">Courier & Tracking</h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-light mb-1.5">
                                    Courier Name
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g., Delhivery, BlueDart, India Post"
                                    className="input-field py-2.5 text-sm"
                                    value={courierName}
                                    onChange={(e) => setCourierName(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-light mb-1.5">
                                    Tracking / AWB Number
                                </label>
                                <input
                                    type="text"
                                    placeholder="AWB or tracking number"
                                    className="input-field py-2.5 text-sm"
                                    value={trackingId}
                                    onChange={(e) => setTrackingId(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={savingTracking}
                                className="btn-secondary px-5 py-2 text-xs disabled:opacity-50"
                            >
                                {savingTracking ? 'Saving...' : 'Save Tracking'}
                            </button>
                        </div>
                    </form>

                    {/* Status History */}
                    {order.statusHistory && order.statusHistory.length > 0 && (
                        <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-6 space-y-3">
                            <h2 className="text-base font-semibold text-dark">Timeline History</h2>
                            <div className="space-y-2.5">
                                {order.statusHistory.map((entry, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-start justify-between gap-4 text-xs border-b last:border-b-0 border-black/[0.05] pb-2.5 last:pb-0"
                                    >
                                        <div>
                                            <span className="font-semibold capitalize text-dark">
                                                {entry.status}
                                            </span>
                                            {entry.note && <p className="text-light mt-0.5">{entry.note}</p>}
                                        </div>
                                        <span className="text-light whitespace-nowrap">
                                            {entry.date
                                                ? format(new Date(entry.date), 'dd MMM, hh:mm a')
                                                : ''}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    {/* Payment Verification Card */}
                    <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-6 space-y-4 print:hidden">
                        <div className="flex items-center gap-2">
                            <CreditCard size={18} className="text-primary" />
                            <h2 className="text-base font-semibold text-dark">Payment & UPI Verification</h2>
                        </div>

                        <div className="rounded-xl bg-off-white p-3.5 space-y-1.5 text-xs">
                            <div className="flex justify-between">
                                <span className="text-light">Method</span>
                                <span className="font-semibold text-dark">
                                    {formatPaymentMethod(order.paymentMethod)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-light">Status</span>
                                <span className="font-semibold capitalize text-dark">
                                    {order.paymentStatus}
                                </span>
                            </div>
                            {order.manualPaymentTransactionId && (
                                <div className="pt-1.5 border-t border-black/[0.06] flex items-center justify-between gap-2">
                                    <div>
                                        <span className="text-light block">Customer UPI UTR / Ref</span>
                                        <span className="font-mono font-semibold text-dark select-all">
                                            {order.manualPaymentTransactionId}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => copyText(order.manualPaymentTransactionId, 'UTR')}
                                        className="p-1.5 rounded-lg hover:bg-white text-light hover:text-dark"
                                        title="Copy UTR"
                                    >
                                        <Copy size={14} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {order.paymentStatus !== 'paid' && (
                            <button
                                type="button"
                                disabled={savingPayment}
                                onClick={() => handlePaymentSave('paid')}
                                className="w-full btn-primary py-2.5 text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                            >
                                <CheckCircle size={14} />
                                <span>Mark Paid & Confirm Order</span>
                            </button>
                        )}

                        <div className="space-y-2.5 pt-2 border-t border-black/[0.06]">
                            <div>
                                <label className="block text-xs font-medium text-light mb-1">
                                    Payment Status
                                </label>
                                <select
                                    className="input-field py-2 text-sm capitalize"
                                    value={selectedPaymentStatus}
                                    onChange={(e) => setSelectedPaymentStatus(e.target.value)}
                                >
                                    {PAYMENT_STATUSES.map((p) => (
                                        <option key={p} value={p} className="capitalize">
                                            {p}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            {order.paymentMethod === 'upi_manual' && (
                                <div>
                                    <label className="block text-xs font-medium text-light mb-1">
                                        UPI Transaction / UTR ID
                                    </label>
                                    <input
                                        type="text"
                                        className="input-field py-2 text-sm font-mono"
                                        value={transactionIdInput}
                                        onChange={(e) => setTransactionIdInput(e.target.value)}
                                        placeholder="Enter or correct UTR"
                                    />
                                </div>
                            )}
                            <button
                                type="button"
                                disabled={savingPayment}
                                onClick={() => handlePaymentSave(selectedPaymentStatus)}
                                className="w-full btn-secondary py-2 text-xs disabled:opacity-50"
                            >
                                {savingPayment ? 'Saving...' : 'Update Payment Details'}
                            </button>
                        </div>
                    </div>

                    {/* Email Notification Status & Resend Card */}
                    <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-6 space-y-4 print:hidden">
                        <div className="flex items-center gap-2">
                            <Mail size={18} className="text-primary" />
                            <h2 className="text-base font-semibold text-dark">Email Notifications</h2>
                        </div>

                        <div className="space-y-2 text-xs">
                            <div className="flex items-center justify-between p-2.5 rounded-xl bg-off-white">
                                <span className="text-dark">Customer Confirmation</span>
                                {order.customerEmailSent ? (
                                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                        <CheckCircle size={13} />
                                        <span>Sent</span>
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                                        <XCircle size={13} />
                                        <span>Not Sent</span>
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center justify-between p-2.5 rounded-xl bg-off-white">
                                <span className="text-dark">Owner Alert (terraknotshere)</span>
                                {order.adminEmailSent ? (
                                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                        <CheckCircle size={13} />
                                        <span>Sent</span>
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                                        <XCircle size={13} />
                                        <span>Not Sent</span>
                                    </span>
                                )}
                            </div>
                        </div>

                        {order.emailLastError && (
                            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-start gap-2">
                                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                                <span className="break-words">{order.emailLastError}</span>
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-2">
                            <button
                                type="button"
                                disabled={!!resendingTarget}
                                onClick={() => handleResendEmail('customer')}
                                className="btn-secondary py-2 text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                            >
                                <Send size={13} />
                                <span>
                                    {resendingTarget === 'customer'
                                        ? 'Sending...'
                                        : 'Resend Customer Confirmation'}
                                </span>
                            </button>
                            <button
                                type="button"
                                disabled={!!resendingTarget}
                                onClick={() => handleResendEmail('admin')}
                                className="btn-secondary py-2 text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                            >
                                <Send size={13} />
                                <span>
                                    {resendingTarget === 'admin' ? 'Sending...' : 'Resend Owner Alert Email'}
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Customer Card */}
                    <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-6 space-y-3">
                        <div className="flex items-center gap-2">
                            <User size={18} className="text-primary" />
                            <h2 className="text-base font-semibold text-dark">Customer</h2>
                        </div>
                        <div className="text-sm space-y-1">
                            <p className="font-medium text-dark">{customerName}</p>
                            {customerEmail && <p className="text-xs text-light break-all">{customerEmail}</p>}
                            {customerPhone && <p className="text-xs text-light">{customerPhone}</p>}
                        </div>
                    </div>

                    {/* Shipping Address Card */}
                    <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-6 space-y-3">
                        <div className="flex items-center gap-2">
                            <MapPin size={18} className="text-primary" />
                            <h2 className="text-base font-semibold text-dark">Shipping Address</h2>
                        </div>
                        <div className="text-xs text-dark space-y-1 leading-relaxed">
                            <p className="font-semibold text-sm">{order.shippingAddress?.fullName}</p>
                            <p>{order.shippingAddress?.addressLine1}</p>
                            {order.shippingAddress?.addressLine2 && (
                                <p>{order.shippingAddress.addressLine2}</p>
                            )}
                            {order.shippingAddress?.landmark && (
                                <p className="text-light">Landmark: {order.shippingAddress.landmark}</p>
                            )}
                            <p>
                                {order.shippingAddress?.city}, {order.shippingAddress?.state} —{' '}
                                <span className="font-semibold">{order.shippingAddress?.pincode}</span>
                            </p>
                            <p className="text-light pt-1">Phone: {order.shippingAddress?.phone}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
