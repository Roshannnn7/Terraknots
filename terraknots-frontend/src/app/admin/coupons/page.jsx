'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Copy,
    Tag,
    X,
    CheckCircle,
    PauseCircle,
    PlayCircle,
    RefreshCw,
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { safeGet, safePost, safePut, safeDelete } from '@/lib/apiClient';
import { formatPrice } from '@/lib/utils';

const EMPTY_FORM = {
    code: '',
    discountType: 'percentage',
    discountValue: '',
    minOrderAmount: '',
    maxUses: '',
    expiryDate: '',
    isActive: true,
};

const getCouponStatus = (coupon) => {
    const isExpired = coupon.expiryDate && new Date(coupon.expiryDate) < new Date();
    const isExhausted = coupon.maxUses && Number(coupon.usedCount || 0) >= Number(coupon.maxUses);

    if (!coupon.isActive) {
        return { label: 'Paused', badge: 'bg-gray-100 text-light border-gray-200' };
    }
    if (isExpired) {
        return { label: 'Expired', badge: 'bg-red-50 text-red-700 border-red-200' };
    }
    if (isExhausted) {
        return { label: 'Exhausted', badge: 'bg-amber-50 text-amber-700 border-amber-200' };
    }
    return { label: 'Active', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
};

export default function CouponListPage() {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCoupon, setEditingCoupon] = useState(null);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);

    const fetchCoupons = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ limit: '100' });
            if (search.trim()) params.set('search', search.trim());
            if (statusFilter === 'active') params.set('active', 'true');
            if (statusFilter === 'paused') params.set('active', 'false');

            const data = await safeGet(`/coupons?${params.toString()}`, { coupons: [] });
            setCoupons(data?.coupons || data?.data || []);
        } catch {
            toast.error('Error fetching coupons');
            setCoupons([]);
        } finally {
            setLoading(false);
        }
    }, [search, statusFilter]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchCoupons();
        }, 200);
        return () => clearTimeout(timer);
    }, [fetchCoupons]);

    const openCreateModal = () => {
        const defaultExpiry = new Date();
        defaultExpiry.setDate(defaultExpiry.getDate() + 30);
        setEditingCoupon(null);
        setFormData({
            ...EMPTY_FORM,
            expiryDate: defaultExpiry.toISOString().split('T')[0],
        });
        setModalOpen(true);
    };

    const openEditModal = (coupon) => {
        setEditingCoupon(coupon);
        setFormData({
            code: coupon.code || '',
            discountType: coupon.discountType || 'percentage',
            discountValue: String(coupon.discountValue ?? ''),
            minOrderAmount:
                coupon.minOrderAmount !== undefined && coupon.minOrderAmount !== null
                    ? String(coupon.minOrderAmount)
                    : '',
            maxUses:
                coupon.maxUses !== undefined && coupon.maxUses !== null
                    ? String(coupon.maxUses)
                    : '',
            expiryDate: coupon.expiryDate
                ? new Date(coupon.expiryDate).toISOString().split('T')[0]
                : '',
            isActive: coupon.isActive !== false,
        });
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const trimmedCode = formData.code.trim().toUpperCase();
        const discountVal = Number(formData.discountValue);

        if (!trimmedCode) {
            toast.error('Please enter a coupon code');
            return;
        }
        if (!Number.isFinite(discountVal) || discountVal <= 0) {
            toast.error('Discount value must be greater than 0');
            return;
        }
        if (formData.discountType === 'percentage' && discountVal > 100) {
            toast.error('Percentage discount cannot exceed 100%');
            return;
        }
        if (!formData.expiryDate) {
            toast.error('Please select an expiry date');
            return;
        }

        const payload = {
            code: trimmedCode,
            discountType: formData.discountType,
            discountValue: discountVal,
            minOrderAmount: formData.minOrderAmount === '' ? 0 : Number(formData.minOrderAmount),
            maxUses:
                formData.maxUses === '' || Number(formData.maxUses) <= 0
                    ? null
                    : Number(formData.maxUses),
            expiryDate: formData.expiryDate,
            isActive: Boolean(formData.isActive),
        };

        setSaving(true);
        const result = editingCoupon
            ? await safePut(`/coupons/${editingCoupon._id}`, payload)
            : await safePost('/coupons', payload);
        setSaving(false);

        if (result.success) {
            toast.success(editingCoupon ? 'Coupon updated' : 'Coupon created');
            setModalOpen(false);
            setEditingCoupon(null);
            fetchCoupons();
        } else {
            toast.error(result.error || 'Failed to save coupon');
        }
    };

    const toggleCoupon = async (coupon) => {
        const nextActive = !coupon.isActive;
        const result = await safePut(`/coupons/${coupon._id}`, { isActive: nextActive });
        if (result.success) {
            toast.success(nextActive ? `${coupon.code} activated` : `${coupon.code} paused`);
            fetchCoupons();
        } else {
            toast.error(result.error || 'Failed to update coupon');
        }
    };

    const deleteCoupon = async (coupon) => {
        if (!window.confirm(`Delete coupon "${coupon.code}" permanently?`)) return;
        const result = await safeDelete(`/coupons/${coupon._id}`);
        if (result.success) {
            toast.success('Coupon deleted');
            fetchCoupons();
        } else {
            toast.error(result.error || 'Error deleting coupon');
        }
    };

    const copyCode = (code) => {
        if (!code || typeof navigator === 'undefined' || !navigator.clipboard) return;
        navigator.clipboard.writeText(code);
        toast.success(`Copied ${code}`);
    };

    const activeCount = coupons.filter(
        (c) =>
            c.isActive &&
            (!c.expiryDate || new Date(c.expiryDate) >= new Date()) &&
            (!c.maxUses || (c.usedCount || 0) < c.maxUses)
    ).length;
    const totalRedemptions = coupons.reduce((sum, c) => sum + Number(c.usedCount || 0), 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-dark">Coupons ({coupons.length})</h1>
                    <p className="text-sm text-light">
                        Create, edit, pause, and track promo codes for checkout discounts.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={fetchCoupons}
                        disabled={loading}
                        className="btn-secondary px-3.5 py-2 text-sm inline-flex items-center gap-1.5"
                    >
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                        <span>Refresh</span>
                    </button>
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2"
                    >
                        <Plus size={16} />
                        <span>Create Coupon</span>
                    </button>
                </div>
            </div>

            {/* Quick Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-5">
                    <p className="text-xs text-light">Total Coupons</p>
                    <p className="text-2xl font-semibold text-dark mt-1">{coupons.length}</p>
                </div>
                <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-5">
                    <p className="text-xs text-light">Currently Active</p>
                    <p className="text-2xl font-semibold text-emerald-700 mt-1">{activeCount}</p>
                </div>
                <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card p-5">
                    <p className="text-xs text-light">Total Redemptions</p>
                    <p className="text-2xl font-semibold text-dark mt-1">{totalRedemptions}</p>
                </div>
            </div>

            {/* Toolbar */}
            <div className="bg-white p-4 rounded-2xl border border-black/[0.06] shadow-card flex flex-wrap items-center justify-between gap-3">
                <div className="flex-1 min-w-[220px] relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" size={16} />
                    <input
                        type="text"
                        placeholder="Search by coupon code..."
                        className="input-field pl-10 py-2.5 text-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-1.5">
                    {[
                        { label: 'All', value: 'all' },
                        { label: 'Active', value: 'active' },
                        { label: 'Paused', value: 'paused' },
                    ].map((tab) => (
                        <button
                            key={tab.value}
                            type="button"
                            onClick={() => setStatusFilter(tab.value)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                                statusFilter === tab.value
                                    ? 'bg-dark text-white'
                                    : 'bg-off-white text-light hover:text-dark'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Coupons Table */}
            <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-off-white/70 border-b border-black/[0.06]">
                                <th className="px-5 py-3.5 text-xs font-medium text-light">Code</th>
                                <th className="px-5 py-3.5 text-xs font-medium text-light">Discount</th>
                                <th className="px-5 py-3.5 text-xs font-medium text-light">Min Order</th>
                                <th className="px-5 py-3.5 text-xs font-medium text-light">Usage</th>
                                <th className="px-5 py-3.5 text-xs font-medium text-light">Expires On</th>
                                <th className="px-5 py-3.5 text-xs font-medium text-light">Status</th>
                                <th className="px-5 py-3.5 text-xs font-medium text-light text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/[0.05]">
                            {loading ? (
                                [...Array(4)].map((_, i) => (
                                    <tr key={i}>
                                        <td colSpan={7} className="px-5 py-4">
                                            <div className="h-10 bg-off-white rounded-xl animate-pulse" />
                                        </td>
                                    </tr>
                                ))
                            ) : coupons.length > 0 ? (
                                coupons.map((coupon) => {
                                    const state = getCouponStatus(coupon);
                                    const used = Number(coupon.usedCount || 0);
                                    const cap = coupon.maxUses ? Number(coupon.maxUses) : null;
                                    const usagePct = cap ? Math.min(100, Math.round((used / cap) * 100)) : 0;

                                    return (
                                        <tr key={coupon._id} className="hover:bg-off-white/50 transition-colors">
                                            <td className="px-5 py-4 whitespace-nowrap">
                                                <div className="inline-flex items-center gap-2">
                                                    <span className="font-mono text-sm font-semibold text-dark px-2.5 py-1 rounded-lg bg-off-white border border-black/[0.06]">
                                                        {coupon.code}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => copyCode(coupon.code)}
                                                        className="p-1.5 rounded-lg text-light hover:text-dark hover:bg-off-white transition-colors"
                                                        title="Copy code"
                                                    >
                                                        <Copy size={13} />
                                                    </button>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 whitespace-nowrap">
                                                <span className="text-sm font-semibold text-dark">
                                                    {coupon.discountType === 'percentage'
                                                        ? `${coupon.discountValue}% OFF`
                                                        : `${formatPrice(coupon.discountValue || 0)} OFF`}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 whitespace-nowrap text-sm text-dark">
                                                {coupon.minOrderAmount > 0
                                                    ? formatPrice(coupon.minOrderAmount)
                                                    : 'No minimum'}
                                            </td>

                                            <td className="px-5 py-4 whitespace-nowrap">
                                                <div className="text-xs font-medium text-dark">
                                                    {used} / {cap ?? 'Unlimited'}
                                                </div>
                                                {cap && (
                                                    <div className="w-24 h-1.5 bg-off-white rounded-full overflow-hidden mt-1">
                                                        <div
                                                            className="h-full bg-dark rounded-full"
                                                            style={{ width: `${usagePct}%` }}
                                                        />
                                                    </div>
                                                )}
                                            </td>

                                            <td className="px-5 py-4 whitespace-nowrap text-xs text-light">
                                                {coupon.expiryDate
                                                    ? format(new Date(coupon.expiryDate), 'dd MMM yyyy')
                                                    : '—'}
                                            </td>

                                            <td className="px-5 py-4 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border ${state.badge}`}
                                                >
                                                    {state.label}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 whitespace-nowrap text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(coupon)}
                                                        className="p-2 rounded-lg text-light hover:text-dark hover:bg-off-white transition-colors"
                                                        title="Edit coupon"
                                                    >
                                                        <Edit2 size={15} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleCoupon(coupon)}
                                                        className="p-2 rounded-lg text-light hover:text-dark hover:bg-off-white transition-colors"
                                                        title={coupon.isActive ? 'Pause coupon' : 'Activate coupon'}
                                                    >
                                                        {coupon.isActive ? (
                                                            <PauseCircle size={15} />
                                                        ) : (
                                                            <PlayCircle size={15} />
                                                        )}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => deleteCoupon(coupon)}
                                                        className="p-2 rounded-lg text-light hover:text-red-600 hover:bg-red-50 transition-colors"
                                                        title="Delete coupon"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={7} className="px-5 py-16 text-center">
                                        <Tag className="mx-auto text-light/50 mb-3" size={28} />
                                        <p className="text-sm font-medium text-dark">No coupons found</p>
                                        <p className="text-xs text-light mt-1">
                                            Create a promo code so customers can apply discounts at checkout.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create / Edit Coupon Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl border border-black/[0.08] shadow-xl max-w-lg w-full p-6 space-y-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold text-dark">
                                    {editingCoupon ? `Edit Coupon (${editingCoupon.code})` : 'Create New Coupon'}
                                </h2>
                                <p className="text-xs text-light">
                                    Validated automatically during customer checkout.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="p-2 rounded-full hover:bg-off-white text-light hover:text-dark"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-light mb-1.5">
                                    Coupon Code *
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g., WELCOME10"
                                    className="input-field py-2.5 text-sm font-mono uppercase"
                                    value={formData.code}
                                    onChange={(e) =>
                                        setFormData({ ...formData, code: e.target.value.toUpperCase() })
                                    }
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-light mb-1.5">
                                        Discount Type *
                                    </label>
                                    <select
                                        className="input-field py-2.5 text-sm"
                                        value={formData.discountType}
                                        onChange={(e) =>
                                            setFormData({ ...formData, discountType: e.target.value })
                                        }
                                    >
                                        <option value="percentage">Percentage (%)</option>
                                        <option value="flat">Flat Amount (₹)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-light mb-1.5">
                                        Discount Value *
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        max={formData.discountType === 'percentage' ? 100 : undefined}
                                        placeholder={formData.discountType === 'percentage' ? '15' : '200'}
                                        className="input-field py-2.5 text-sm"
                                        value={formData.discountValue}
                                        onChange={(e) =>
                                            setFormData({ ...formData, discountValue: e.target.value })
                                        }
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-light mb-1.5">
                                        Min Order Amount (₹)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        placeholder="0 (No minimum)"
                                        className="input-field py-2.5 text-sm"
                                        value={formData.minOrderAmount}
                                        onChange={(e) =>
                                            setFormData({ ...formData, minOrderAmount: e.target.value })
                                        }
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-light mb-1.5">
                                        Max Redemptions
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        placeholder="Leave blank for unlimited"
                                        className="input-field py-2.5 text-sm"
                                        value={formData.maxUses}
                                        onChange={(e) =>
                                            setFormData({ ...formData, maxUses: e.target.value })
                                        }
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-light mb-1.5">
                                    Expiry Date *
                                </label>
                                <input
                                    type="date"
                                    required
                                    className="input-field py-2.5 text-sm"
                                    value={formData.expiryDate}
                                    onChange={(e) =>
                                        setFormData({ ...formData, expiryDate: e.target.value })
                                    }
                                />
                            </div>

                            <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.isActive}
                                    onChange={(e) =>
                                        setFormData({ ...formData, isActive: e.target.checked })
                                    }
                                    className="w-4 h-4 rounded accent-dark"
                                />
                                <span className="text-xs font-medium text-dark">
                                    Coupon is active and redeemable immediately
                                </span>
                            </label>

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-black/[0.06]">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="btn-secondary px-4 py-2 text-xs"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="btn-primary px-5 py-2 text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
                                >
                                    <CheckCircle size={14} />
                                    <span>
                                        {saving
                                            ? 'Saving...'
                                            : editingCoupon
                                            ? 'Save Changes'
                                            : 'Create Coupon'}
                                    </span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
