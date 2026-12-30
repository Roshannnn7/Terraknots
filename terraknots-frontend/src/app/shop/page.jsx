'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, X, Box, ChevronLeft, ChevronRight } from 'lucide-react';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCard from '@/components/common/ProductCard';
import Filters from '@/components/shop/Filters';
import Sort from '@/components/shop/Sort';
import api from '@/lib/api';

function ShopContent() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const [filters, setFilters] = useState({
        category: searchParams.get('category') || 'All',
        minPrice: '',
        maxPrice: '',
        materials: [],
        inStock: false,
        search: searchParams.get('search') || '',
        sortBy: searchParams.get('sort') || 'newest',
        page: parseInt(searchParams.get('page'), 10) || 1,
        limit: 24,
    });

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams({
                    page: String(filters.page),
                    limit: String(filters.limit),
                    category: filters.category,
                    search: filters.search,
                    sortBy: filters.sortBy,
                });
                if (filters.minPrice) params.set('minPrice', filters.minPrice);
                if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
                if (filters.materials?.length > 0) params.set('materials', filters.materials.join(','));
                if (filters.inStock) params.set('inStock', 'true');

                const res = await api.get(`/products?${params.toString()}`);
                setProducts(res.data?.products || res.data?.data || []);
                setTotal(res.data?.total || 0);
            } catch (error) {
                console.error('Error fetching products:', error);
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [filters]);

    useEffect(() => {
        const params = new URLSearchParams();
        if (filters.category && filters.category !== 'All') params.set('category', filters.category);
        if (filters.sortBy !== 'newest') params.set('sort', filters.sortBy);
        if (filters.search) params.set('search', filters.search);
        if (filters.page > 1) params.set('page', String(filters.page));

        const currentParams = searchParams.toString();
        const newParams = params.toString();

        if (currentParams !== newParams) {
            const newUrl = newParams ? `/shop?${newParams}` : '/shop';
            router.replace(newUrl, { scroll: false });
        }
    }, [filters, router, searchParams]);

    const totalPages = Math.ceil(total / filters.limit);

    return (
        <>
            <main className="min-h-screen bg-background py-10 md:py-14">
                <div className="container">
                    {/* Header */}
                    <div className="mb-8 pb-6 border-b border-black/[0.06] flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <span className="section-label">Catalog</span>
                            <h1 className="text-3xl md:text-4xl font-semibold text-dark tracking-tight">
                                Shop All
                            </h1>
                            <p className="text-sm text-light mt-1">
                                Small-batch crochet, resin, and clay pieces crafted by hand.
                            </p>
                        </div>
                        <p className="text-xs text-light">
                            {total} {total === 1 ? 'item' : 'items'}
                        </p>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-8 bg-white p-3.5 rounded-2xl border border-black/[0.06] shadow-card">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setIsFilterOpen(true)}
                                className="inline-flex items-center gap-2 text-dark font-medium text-xs bg-off-white px-4 py-2 rounded-full hover:bg-light-gray transition-colors"
                            >
                                <SlidersHorizontal size={14} />
                                <span>Filters</span>
                                {(filters.category !== 'All' ||
                                    filters.materials.length > 0 ||
                                    filters.minPrice ||
                                    filters.inStock) && (
                                    <span className="w-1.5 h-1.5 bg-dark rounded-full" />
                                )}
                            </button>
                            {filters.category !== 'All' && (
                                <button
                                    onClick={() => setFilters({ ...filters, category: 'All', page: 1 })}
                                    className="inline-flex items-center gap-1 text-xs bg-dark text-white px-3 py-1.5 rounded-full"
                                >
                                    {filters.category}
                                    <X size={12} />
                                </button>
                            )}
                        </div>

                        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto sm:flex-initial">
                            <div className="relative flex-1 min-w-0 sm:w-64">
                                <input
                                    type="text"
                                    placeholder="Search pieces..."
                                    value={filters.search}
                                    onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                                    className="w-full bg-off-white border border-transparent focus:border-black/15 rounded-full py-2 pl-9 pr-4 text-xs outline-none transition-colors"
                                />
                                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" />
                            </div>
                            <Sort
                                value={filters.sortBy}
                                onChange={(val) => setFilters({ ...filters, sortBy: val, page: 1 })}
                            />
                        </div>
                    </div>

                    {/* Grid */}
                    {loading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className="bg-white rounded-2xl border border-black/[0.06] overflow-hidden">
                                    <div className="aspect-[4/5] skeleton rounded-none" />
                                    <div className="p-4 space-y-2">
                                        <div className="h-3 w-1/3 skeleton" />
                                        <div className="h-4 w-3/4 skeleton" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : products.length > 0 ? (
                        <div className="space-y-10">
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                                {products.map((product) => (
                                    <ProductCard key={product._id} product={product} />
                                ))}
                            </div>

                            {totalPages > 1 && (
                                <div className="flex items-center justify-center gap-2 pt-6 border-t border-black/[0.06]">
                                    <button
                                        onClick={() => setFilters((f) => ({ ...f, page: Math.max(1, f.page - 1) }))}
                                        disabled={filters.page === 1}
                                        className="p-2 rounded-full border border-black/10 disabled:opacity-30 hover:bg-white transition-colors"
                                        aria-label="Previous page"
                                    >
                                        <ChevronLeft size={16} />
                                    </button>
                                    <span className="text-xs text-light px-3">
                                        Page {filters.page} of {totalPages}
                                    </span>
                                    <button
                                        onClick={() => setFilters((f) => ({ ...f, page: Math.min(totalPages, f.page + 1) }))}
                                        disabled={filters.page === totalPages}
                                        className="p-2 rounded-full border border-black/10 disabled:opacity-30 hover:bg-white transition-colors"
                                        aria-label="Next page"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="bg-white py-16 px-6 rounded-2xl border border-black/[0.06] text-center space-y-3">
                            <Box size={32} className="mx-auto text-light" />
                            <h3 className="text-lg font-semibold text-dark">No items found</h3>
                            <p className="text-sm text-light">Try adjusting your filters or search query.</p>
                            <button
                                onClick={() =>
                                    setFilters({
                                        ...filters,
                                        category: 'All',
                                        search: '',
                                        materials: [],
                                        minPrice: '',
                                        maxPrice: '',
                                        inStock: false,
                                        page: 1,
                                    })
                                }
                                className="btn-secondary text-xs px-5 py-2 mt-2"
                            >
                                Clear Filters
                            </button>
                        </div>
                    )}
                </div>
            </main>

            {/* Filter Drawer */}
            <AnimatePresence>
                {isFilterOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsFilterOpen(false)}
                            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[100]"
                        />
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                            className="fixed top-0 left-0 bottom-0 w-full max-w-[320px] bg-white z-[101] shadow-2xl flex flex-col border-r border-black/[0.06]"
                        >
                            <div className="px-6 py-4 border-b border-black/[0.06] flex items-center justify-between">
                                <h2 className="text-base font-semibold text-dark">Filters</h2>
                                <button
                                    onClick={() => setIsFilterOpen(false)}
                                    className="w-8 h-8 rounded-full bg-off-white flex items-center justify-center text-dark"
                                    aria-label="Close filters"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                            <div className="flex-1 overflow-y-auto p-6">
                                <Filters filters={filters} setFilters={setFilters} />
                            </div>
                            <div className="p-4 border-t border-black/[0.06]">
                                <button
                                    onClick={() => setIsFilterOpen(false)}
                                    className="btn-primary w-full py-3 text-sm"
                                >
                                    Show Results ({total})
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}

export default function ShopPage() {
    return (
        <>
            <AnnouncementBar />
            <Navbar />
            <Suspense
                fallback={
                    <div className="min-h-screen bg-background py-14 container">
                        <div className="h-10 w-48 skeleton mb-8" />
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className="aspect-[4/5] skeleton rounded-2xl" />
                            ))}
                        </div>
                    </div>
                }
            >
                <ShopContent />
            </Suspense>
            <Footer />
        </>
    );
}
