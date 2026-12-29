'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
    Search,
    ChevronLeft,
    ChevronRight,
    ArrowUpRight,
    RefreshCw,
    MailCheck,
    MailWarning,
    ShoppingBag,
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { safeGet } from '@/lib/apiClient';
import { formatPrice } from '@/lib/utils';

const ORDER_STATUS_TABS = ['All', 'Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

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

export default function OrderListPage() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [status, setStatus] = useState('All');
    const [paymentMethod, setPaymentMethod] = useState('');
    const [search, setSearch] = useState('');

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: String(page),
                limit: '15',
            });
            if (status !== 'All') params.set('status', status.toLowerCase());
            if (paymentMethod) params.set('paymentMethod', paymentMethod);
            if (search.trim()) params.set('search', search.trim());

            const data = await safeGet(`/orders?${params.toString()}`, {
                orders: [],
                pages: 1,
                total: 0,
            });
            setOrders(data?.orders || []);
            setTotalPages(data?.pages || 1);
            setTotal(data?.total || 0);
        } catch (error) {
            console.error('Error fetching orders:', error);
            setOrders([]);
            toast.error('Error fetching orders');
        } finally {
            setLoading(false);
        }
    }, [page, status, paymentMethod, search]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchOrders();
        }, 250);
        return () => clearTimeout(timer);
    }, [fetchOrders]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-dark">Orders ({total})</h1>
                    <p className="text-sm text-light">
                        Verify UPI payments, update fulfillment statuses, and track customer emails.
                    </p>
                </div>
                <button
                    onClick={fetchOrders}
                    disabled={loading}
                    className="btn-secondary px-4 py-2 text-sm inline-flex items-center gap-2 self-start sm:self-auto"
                >
                    <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-2xl border border-black/[0.06] shadow-card space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex-1 min-w-[240px] relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" size={16} />
                        <input
                            type="text"
                            placeholder="Search order ID, customer name, email, phone, or UPI UTR..."
                            className="input-field pl-10 py-2.5 text-sm"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>
                    <select
                        className="input-field w-auto py-2.5 text-sm"
                        value={paymentMethod}
                        onChange={(e) => {
                            setPaymentMethod(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All Payment Methods</option>
                        <option value="upi_manual">Manual UPI</option>
                        <option value="cod">Cash on Delivery</option>
                    </select>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {ORDER_STATUS_TABS.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => {
                                setStatus(tab);
                                setPage(1);
                            }}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                                status === tab
                                    ? 'bg-dark text-white'
                                    : 'bg-off-white text-light hover:text-dark'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Orders Table */}
            <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-off-white/70 border-b border-black/[0.06]">
                                <th className="px-5 py-3.5 text-xs font-medium text-light">Order</th>
                                <th className="px-5 py-3.5 text-xs font-medium text-light">Customer</th>
                                <th className="px-5 py-3.5 text-xs font-medium text-light">Items</th>
                                <th className="px-5 py-3.5 text-xs font-medium text-light">Payment</th>
                                <th className="px-5 py-3.5 text-xs font-medium text-light">Emails</th>
                                <th className="px-5 py-3.5 text-xs font-medium text-light">Status</th>
                                <th className="px-5 py-3.5 text-xs font-medium text-light text-right">Total</th>
                                <th className="px-5 py-3.5 text-xs font-medium text-light text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/[0.05]">
                            {loading ? (
                                [...Array(6)].map((_, i) => (
                                    <tr key={i}>
                                        <td colSpan={8} className="px-5 py-4">
                                            <div className="h-10 bg-off-white rounded-xl animate-pulse" />
                                        </td>
                                    </tr>
                                ))
                            ) : orders.length > 0 ? (
                                orders.map((order) => {
                                    const customerName =
                                        order?.user?.name ||
                                        order?.guestInfo?.name ||
                                        order?.shippingAddress?.fullName ||
                                        'Customer';
                                    const customerEmail = order?.user?.email || order?.guestInfo?.email || '';
                                    const customerPhone =
                                        order?.user?.phone || order?.shippingAddress?.phone || '';
                                    const firstItem = order?.items?.[0]?.name || 'Order items';
                                    const extraCount = Math.max(0, (order?.items?.length || 1) - 1);

                                    return (
                                        <tr
                                            key={order._id}
                                            className="hover:bg-off-white/50 transition-colors"
                                        >
                                            <td className="px-5 py-4 whitespace-nowrap">
                                                <Link
                                                    href={`/admin/orders/${order._id}`}
                                                    className="text-sm font-semibold text-dark hover:text-primary"
                                                >
                                                    #{order.orderId}
                                                </Link>
                                                <div className="text-xs text-light mt-0.5">
                                                    {order.createdAt
                                                        ? format(new Date(order.createdAt), 'dd MMM yyyy, hh:mm a')
                                                        : '—'}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="text-sm font-medium text-dark">{customerName}</div>
                                                <div className="text-xs text-light truncate max-w-[200px]">
                                                    {customerEmail || customerPhone || '—'}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="text-sm text-dark truncate max-w-[180px]">
                                                    {firstItem}
                                                    {extraCount > 0 ? ` +${extraCount} more` : ''}
                                                </div>
                                                <div className="text-xs text-light">
                                                    {order.items?.reduce((acc, item) => acc + (item.quantity || 1), 0) || 0}{' '}
                                                    units
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span className="text-xs font-medium text-dark">
                                                        {formatPaymentMethod(order.paymentMethod)}
                                                    </span>
                                                    <span
                                                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium border capitalize ${
                                                            PAYMENT_BADGE[order.paymentStatus] ||
                                                            PAYMENT_BADGE.pending
                                                        }`}
                                                    >
                                                        {order.paymentStatus || 'pending'}
                                                    </span>
                                                </div>
                                                {order.manualPaymentTransactionId && (
                                                    <div className="text-[11px] text-light mt-0.5 font-mono">
                                                        UTR: {order.manualPaymentTransactionId}
                                                    </div>
                                                )}
                                            </td>

                                            <td className="px-5 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-1.5">
                                                    <span
                                                        title={
                                                            order.customerEmailSent
                                                                ? 'Customer confirmation email sent'
                                                                : 'Customer confirmation email not sent yet'
                                                        }
                                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                                                            order.customerEmailSent
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : 'bg-amber-50 text-amber-700'
                                                        }`}
                                                    >
                                                        {order.customerEmailSent ? (
                                                            <MailCheck size={12} />
                                                        ) : (
                                                            <MailWarning size={12} />
                                                        )}
                                                        <span>Customer</span>
                                                    </span>
                                                    <span
                                                        title={
                                                            order.adminEmailSent
                                                                ? 'Owner notification email sent'
                                                                : 'Owner notification email not sent yet'
                                                        }
                                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                                                            order.adminEmailSent
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : 'bg-amber-50 text-amber-700'
                                                        }`}
                                                    >
                                                        <span>Owner</span>
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border capitalize ${
                                                        STATUS_BADGE[order.orderStatus] || STATUS_BADGE.placed
                                                    }`}
                                                >
                                                    {order.orderStatus || 'placed'}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-right whitespace-nowrap">
                                                <span className="text-sm font-semibold text-dark">
                                                    {formatPrice(order.totalAmount || 0)}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-right whitespace-nowrap">
                                                <Link
                                                    href={`/admin/orders/${order._id}`}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-off-white hover:bg-dark hover:text-white text-dark text-xs font-medium transition-colors"
                                                >
                                                    <span>Manage</span>
                                                    <ArrowUpRight size={13} />
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={8} className="px-5 py-16 text-center">
                                        <ShoppingBag className="mx-auto text-light/50 mb-3" size={28} />
                                        <p className="text-sm font-medium text-dark">No orders found</p>
                                        <p className="text-xs text-light mt-1">
                                            Try adjusting your status tab, payment filter, or search term.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {totalPages > 1 && (
                    <div className="px-5 py-4 border-t border-black/[0.06] flex items-center justify-between">
                        <span className="text-xs text-light">
                            Page {page} of {totalPages}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                disabled={page === 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="p-2 rounded-lg border border-black/10 text-dark disabled:opacity-40 hover:bg-off-white transition-colors"
                                aria-label="Previous page"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <button
                                disabled={page === totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                className="p-2 rounded-lg border border-black/10 text-dark disabled:opacity-40 hover:bg-off-white transition-colors"
                                aria-label="Next page"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
