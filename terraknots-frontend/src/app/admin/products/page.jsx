'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    Plus,
    Search,
    Edit2,
    Trash2,
    Eye,
    EyeOff,
    ChevronLeft,
    ChevronRight,
    Package,
    CheckCircle,
    XCircle,
} from 'lucide-react';
import { safeGet, safePut, safeDelete } from '@/lib/apiClient';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ProductListPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [category, setCategory] = useState('All');
    const [statusFilter, setStatusFilter] = useState('all');
    const [categoriesList, setCategoriesList] = useState([]);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: String(page),
                limit: '15',
                search: search.trim(),
                category,
                status: statusFilter,
            });
            const data = await safeGet(`/products/admin/list?${params.toString()}`, {
                products: [],
                pages: 1,
                total: 0,
            });
            setProducts(data?.products || []);
            setTotalPages(data?.pages || 1);
            setTotal(data?.total || 0);
        } catch {
            toast.error('Error fetching products');
            setProducts([]);
        } finally {
            setLoading(false);
        }
    }, [page, category, search, statusFilter]);

    useEffect(() => {
        const fetchCategories = async () => {
            const data = await safeGet('/categories/all', { data: [] });
            setCategoriesList(data?.data || []);
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchProducts();
        }, 300);
        return () => clearTimeout(timer);
    }, [fetchProducts]);

    const toggleActive = async (product) => {
        const nextActive = !product.isActive;
        const result = await safePut(`/products/${product._id}`, { isActive: nextActive });
        if (result.success) {
            toast.success(nextActive ? 'Product is now visible in shop' : 'Product hidden from shop');
            fetchProducts();
        } else {
            toast.error(result.error || 'Failed to update status');
        }
    };

    const adjustStock = async (product, delta) => {
        const nextStock = Math.max(0, Number(product.stock || 0) + delta);
        const result = await safePut(`/products/${product._id}`, { stock: nextStock });
        if (result.success) {
            toast.success(`Stock updated to ${nextStock}`);
            fetchProducts();
        } else {
            toast.error(result.error || 'Failed to update stock');
        }
    };

    const deleteProduct = async (id, name) => {
        if (!window.confirm(`Delete "${name}" permanently?`)) return;
        const result = await safeDelete(`/products/${id}`);
        if (result.success) {
            toast.success('Product deleted');
            fetchProducts();
        } else {
            toast.error(result.error || 'Error deleting product');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-dark">Products ({total})</h1>
                    <p className="text-sm text-light">Add, edit, hide/unhide, and update stock across your catalog.</p>
                </div>
                <Link href="/admin/products/new" className="btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2">
                    <Plus size={16} />
                    <span>Add Product</span>
                </Link>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-2xl border border-black/[0.06] shadow-card space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex-1 min-w-[220px] relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" size={16} />
                        <input
                            type="text"
                            placeholder="Search products by name or tag..."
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
                        value={category}
                        onChange={(e) => {
                            setCategory(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="All">All Categories</option>
                        {categoriesList.map((cat) => (
                            <option key={cat._id} value={cat.name}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {[
                        { label: 'All', value: 'all' },
                        { label: 'Active', value: 'active' },
                        { label: 'Hidden', value: 'hidden' },
                        { label: 'Low Stock (<5)', value: 'low_stock' },
                        { label: 'Out of Stock', value: 'out_of_stock' },
                    ].map((s) => (
                        <button
                            key={s.value}
                            onClick={() => {
                                setStatusFilter(s.value);
                                setPage(1);
                            }}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                                statusFilter === s.value
                                    ? 'bg-dark text-white'
                                    : 'bg-off-white text-light hover:text-dark'
                            }`}
                        >
                            {s.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-black/[0.06] shadow-card overflow-hidden relative min-h-[380px]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-off-white/60 border-b border-black/[0.06]">
                                <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-light">Product</th>
                                <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-light">Category</th>
                                <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-light">Price</th>
                                <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-light">Stock</th>
                                <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-light">Visibility</th>
                                <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-light text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-black/[0.05]">
                            {products.map((product) => (
                                <tr key={product._id} className="hover:bg-off-white/30 transition-colors">
                                    <td className="px-6 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={product.images?.[0] || '/images/logo.png'}
                                                alt={product.name}
                                                className="w-12 h-12 rounded-xl object-cover bg-off-white border border-black/[0.05] shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-dark truncate max-w-[220px]">
                                                    {product.name}
                                                </p>
                                                <div className="flex items-center gap-1.5 mt-0.5">
                                                    {product.isFeatured && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-off-white text-dark">Featured</span>
                                                    )}
                                                    {product.isBestseller && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-off-white text-dark">Bestseller</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-3.5 text-xs text-dark font-medium">
                                        {product.category}
                                    </td>
                                    <td className="px-6 py-3.5">
                                        <div className="text-sm font-semibold text-dark">
                                            ₹{product.salePrice && product.salePrice < product.price ? product.salePrice : product.price}
                                        </div>
                                        {product.salePrice && product.salePrice < product.price && (
                                            <div className="text-[11px] text-light line-through">₹{product.price}</div>
                                        )}
                                    </td>
                                    <td className="px-6 py-3.5">
                                        <div className="inline-flex items-center gap-2 bg-off-white rounded-full px-2 py-1">
                                            <button
                                                onClick={() => adjustStock(product, -1)}
                                                className="w-5 h-5 rounded-full bg-white text-xs font-bold text-dark hover:bg-black hover:text-white transition-colors"
                                                title="Decrease stock"
                                            >
                                                -
                                            </button>
                                            <span
                                                className={`text-xs font-semibold min-w-[24px] text-center ${
                                                    product.stock <= 0
                                                        ? 'text-error'
                                                        : product.stock < 5
                                                        ? 'text-terracotta'
                                                        : 'text-dark'
                                                }`}
                                            >
                                                {product.stock}
                                            </span>
                                            <button
                                                onClick={() => adjustStock(product, 1)}
                                                className="w-5 h-5 rounded-full bg-white text-xs font-bold text-dark hover:bg-black hover:text-white transition-colors"
                                                title="Increase stock"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </td>
                                    <td className="px-6 py-3.5">
                                        <button
                                            onClick={() => toggleActive(product)}
                                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${
                                                product.isActive
                                                    ? 'bg-green-50 text-success'
                                                    : 'bg-red-50 text-error'
                                            }`}
                                        >
                                            {product.isActive ? <CheckCircle size={12} /> : <XCircle size={12} />}
                                            {product.isActive ? 'Active' : 'Hidden'}
                                        </button>
                                    </td>
                                    <td className="px-6 py-3.5 text-right">
                                        <div className="inline-flex items-center gap-1">
                                            <Link
                                                href={`/product/${product.slug || product._id}`}
                                                target="_blank"
                                                className="p-2 text-light hover:text-dark rounded-lg hover:bg-off-white transition-colors"
                                                title="View in store"
                                            >
                                                <Eye size={16} />
                                            </Link>
                                            <button
                                                onClick={() => toggleActive(product)}
                                                className="p-2 text-light hover:text-dark rounded-lg hover:bg-off-white transition-colors"
                                                title={product.isActive ? 'Hide product' : 'Show product'}
                                            >
                                                {product.isActive ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                            <Link
                                                href={`/admin/products/${product._id}/edit`}
                                                className="p-2 text-light hover:text-dark rounded-lg hover:bg-off-white transition-colors"
                                                title="Edit product"
                                            >
                                                <Edit2 size={16} />
                                            </Link>
                                            <button
                                                onClick={() => deleteProduct(product._id, product.name)}
                                                className="p-2 text-light hover:text-error rounded-lg hover:bg-red-50 transition-colors"
                                                title="Delete product"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {loading && (
                    <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                        <div className="w-7 h-7 border-2 border-dark border-t-transparent rounded-full animate-spin" />
                    </div>
                )}

                {!loading && products.length === 0 && (
                    <div className="py-20 text-center space-y-3">
                        <Package size={32} className="mx-auto text-light" />
                        <p className="text-sm font-medium text-dark">No products found</p>
                        <button
                            onClick={() => {
                                setSearch('');
                                setCategory('All');
                                setStatusFilter('all');
                            }}
                            className="text-xs font-medium text-dark underline"
                        >
                            Reset filters
                        </button>
                    </div>
                )}

                {totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-black/[0.06] flex items-center justify-between">
                        <span className="text-xs text-light">
                            Page {page} of {totalPages}
                        </span>
                        <div className="flex gap-2">
                            <button
                                disabled={page === 1}
                                onClick={() => setPage((p) => p - 1)}
                                className="p-2 rounded-full border border-black/10 disabled:opacity-30"
                            >
                                <ChevronLeft size={15} />
                            </button>
                            <button
                                disabled={page === totalPages}
                                onClick={() => setPage((p) => p + 1)}
                                className="p-2 rounded-full border border-black/10 disabled:opacity-30"
                            >
                                <ChevronRight size={15} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
