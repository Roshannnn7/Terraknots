'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    Palette,
    Mail,
    Phone,
    Calendar,
    Trash2,
    RefreshCw,
    ExternalLink,
    CheckCircle,
    IndianRupee,
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { safeGet, safePut, safeDelete } from '@/lib/apiClient';

const CUSTOM_ORDER_STATUSES = ['New', 'In Discussion', 'Accepted', 'Completed'];

const STATUS_BADGE = {
    New: 'bg-blue-50 text-blue-700 border-blue-200',
    'In Discussion': 'bg-amber-50 text-amber-700 border-amber-200',
    Accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Completed: 'bg-green-50 text-green-700 border-green-200',
};

export default function CustomOrdersAdminPage() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('All');
    const [selected, setSelected] = useState(null);
    const [updatingId, setUpdatingId] = useState('');

    const fetchRequests = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ limit: '50' });
            if (statusFilter !== 'All') {
                params.set('status', statusFilter);
            }
            const data = await safeGet(`/custom-orders?${params.toString()}`, {
                customOrders: [],
            });
            const list = data?.customOrders || data?.data || [];
            setRequests(list);
            setSelected((prev) => {
                if (prev && list.some((item) => item._id === prev._id)) {
                    return list.find((item) => item._id === prev._id);
                }
                return list[0] || null;
            });
        } catch {
            toast.error('Failed to load custom order requests');
            setRequests([]);
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleStatusChange = async (id, nextStatus) => {
        setUpdatingId(id);
        const result = await safePut(`/custom-orders/${id}`, { status: nextStatus });
        setUpdatingId('');

        if (result.success) {
            toast.success(`Status updated to ${nextStatus}`);
            setRequests((prev) =>
                prev.map((item) => (item._id === id ? { ...item, status: nextStatus } : item))
            );
            setSelected((prev) =>
                prev && prev._id === id ? { ...prev, status: nextStatus } : prev
            );
        } else {
            toast.error(result.error || 'Failed to update status');
        }
    };

    const handleDelete = async (reqItem) => {
        const customerName = reqItem?.customer?.name || 'this customer';
        if (!window.confirm(`Delete custom order inquiry from "${customerName}" permanently?`)) {
            return;
        }

        const result = await safeDelete(`/custom-orders/${reqItem._id}`);
        if (result.success) {
            toast.success('Custom order request deleted');
            const remaining = requests.filter((item) => item._id !== reqItem._id);
            setRequests(remaining);
            if (selected?._id === reqItem._id) {
                setSelected(remaining[0] || null);
            }
        } else {
            toast.error(result.error || 'Failed to delete custom order request');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-dark">
                        Custom Orders ({requests.length})
                    </h1>
                    <p className="text-sm text-light">
                        Review bespoke crochet and clay inquiries, discuss quotes, and update progress.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={fetchRequests}
                    disabled={loading}
                    className="btn-secondary px-4 py-2 text-sm inline-flex items-center gap-2 self-start sm:self-auto"
                >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    <span>Refresh</span>
                </button>
            </div>

            {/* Filter Tabs */}
            <div className="bg-white p-3 rounded-2xl border border-black/[0.06] shadow-card flex flex-wrap gap-1.5">
                {['All', ...CUSTOM_ORDER_STATUSES].map((tab) => (
                    <button
                        key={tab}
                        type="button"
                        onClick={() => setStatusFilter(tab)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                            statusFilter === tab
                                ? 'bg-dark text-white'
                                : 'bg-off-white text-light hover:text-dark'
                        }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Master-Detail Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Requests List */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-black/[0.06] shadow-card overflow-hidden">
                    {loading ? (
                        <div className="p-4 space-y-3">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="h-20 rounded-xl bg-off-white animate-pulse" />
                            ))}
                        </div>
                    ) : requests.length > 0 ? (
                        <div className="divide-y divide-black/[0.05] max-h-[650px] overflow-y-auto">
                            {requests.map((item) => {
                                const isActive = selected?._id === item._id;
                                return (
                                    <button
                                        key={item._id}
                                        type="button"
                                        onClick={() => setSelected(item)}
                                        className={`w-full text-left p-4 transition-colors ${
                                            isActive ? 'bg-off-white' : 'hover:bg-off-white/60'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-dark truncate">
                                                    {item.customer?.name || 'Customer'}
                                                </p>
                                                <p className="text-xs text-primary font-medium mt-0.5 truncate">
                                                    {item.productType || 'Custom Piece'}
                                                </p>
                                            </div>
                                            <span
                                                className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                                                    STATUS_BADGE[item.status] || STATUS_BADGE.New
                                                }`}
                                            >
                                                {item.status || 'New'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-light line-clamp-2 mt-2">
                                            {item.description}
                                        </p>
                                        <div className="flex items-center justify-between text-[11px] text-light mt-2">
                                            <span>{item.budget || 'Budget open'}</span>
                                            <span>
                                                {item.createdAt
                                                    ? format(new Date(item.createdAt), 'dd MMM yyyy')
                                                    : ''}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="p-12 text-center space-y-2">
                            <Palette className="mx-auto text-light/50" size={28} />
                            <p className="text-sm font-medium text-dark">No custom requests found</p>
                            <p className="text-xs text-light">
                                Inquiries submitted through Custom Orders will appear here.
                            </p>
                        </div>
                    )}
                </div>

                {/* Selected Detail */}
                <div className="lg:col-span-7">
                    {selected ? (
                        <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-6 space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-black/[0.06] pb-4">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-xl font-semibold text-dark">
                                            {selected.customer?.name || 'Customer'}
                                        </h2>
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                                STATUS_BADGE[selected.status] || STATUS_BADGE.New
                                            }`}
                                        >
                                            {selected.status || 'New'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-light mt-1">
                                        Submitted on{' '}
                                        {selected.createdAt
                                            ? format(new Date(selected.createdAt), 'dd MMM yyyy, hh:mm a')
                                            : '—'}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    {selected.customer?.email && (
                                        <a
                                            href={`mailto:${selected.customer.email}?subject=${encodeURIComponent(
                                                `Re: Your TerraKnots Custom Order (${selected.productType || 'Custom'})`
                                            )}`}
                                            className="btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
                                        >
                                            <Mail size={14} />
                                            <span>Reply via Email</span>
                                        </a>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(selected)}
                                        className="p-2 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                                        title="Delete request"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            </div>

                            {/* Contact & Specs */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div className="rounded-xl bg-off-white p-3.5 space-y-1">
                                    <span className="text-light block">Customer Contact</span>
                                    {selected.customer?.email && (
                                        <p className="font-medium text-dark flex items-center gap-1.5 break-all">
                                            <Mail size={13} className="text-primary shrink-0" />
                                            <span>{selected.customer.email}</span>
                                        </p>
                                    )}
                                    {selected.customer?.phone && (
                                        <p className="text-dark flex items-center gap-1.5">
                                            <Phone size={13} className="text-primary shrink-0" />
                                            <span>{selected.customer.phone}</span>
                                        </p>
                                    )}
                                </div>

                                <div className="rounded-xl bg-off-white p-3.5 space-y-1">
                                    <span className="text-light block">Project Specifications</span>
                                    <p className="font-medium text-dark flex items-center gap-1.5">
                                        <Palette size={13} className="text-primary shrink-0" />
                                        <span>{selected.productType || 'Custom'}</span>
                                    </p>
                                    <p className="text-dark flex items-center gap-1.5">
                                        <IndianRupee size={13} className="text-primary shrink-0" />
                                        <span>Budget: {selected.budget || 'Not specified'}</span>
                                    </p>
                                    {selected.deadline && (
                                        <p className="text-dark flex items-center gap-1.5">
                                            <Calendar size={13} className="text-primary shrink-0" />
                                            <span>Target date: {selected.deadline}</span>
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Description */}
                            <div className="space-y-1.5">
                                <h3 className="text-xs font-medium text-light">Idea & Requirements</h3>
                                <div className="rounded-xl bg-off-white p-4 text-sm text-dark whitespace-pre-wrap leading-relaxed">
                                    {selected.description}
                                </div>
                            </div>

                            {/* Reference Images */}
                            {selected.referenceImages && selected.referenceImages.length > 0 && (
                                <div className="space-y-2">
                                    <h3 className="text-xs font-medium text-light">
                                        Reference Photos ({selected.referenceImages.length})
                                    </h3>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                        {selected.referenceImages.map((imgUrl, idx) => (
                                            <a
                                                key={idx}
                                                href={imgUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="group relative aspect-square rounded-xl overflow-hidden border border-black/[0.06] bg-off-white"
                                            >
                                                <img
                                                    src={imgUrl}
                                                    alt={`Reference ${idx + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                                <span className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-white/90 text-dark opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                                                    <ExternalLink size={12} />
                                                </span>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Workflow Status Actions */}
                            <div className="pt-4 border-t border-black/[0.06] space-y-2.5">
                                <h3 className="text-xs font-medium text-light">Update Request Status</h3>
                                <div className="flex flex-wrap gap-2">
                                    {CUSTOM_ORDER_STATUSES.map((st) => {
                                        const current = selected.status === st;
                                        return (
                                            <button
                                                key={st}
                                                type="button"
                                                disabled={updatingId === selected._id}
                                                onClick={() => handleStatusChange(selected._id, st)}
                                                className={`px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 border transition-colors ${
                                                    current
                                                        ? 'bg-dark text-white border-dark'
                                                        : 'bg-white text-dark border-black/10 hover:bg-off-white'
                                                }`}
                                            >
                                                {current && <CheckCircle size={13} />}
                                                <span>{st}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-12 text-center text-sm text-light">
                            Select a custom order request on the left to view full details.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
