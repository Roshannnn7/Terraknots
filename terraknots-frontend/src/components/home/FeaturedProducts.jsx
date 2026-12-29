'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import api from '@/lib/api';
import ProductCard from '@/components/common/ProductCard';

function ProductSkeleton() {
    return (
        <div className="rounded-2xl overflow-hidden bg-white border border-black/[0.06]">
            <div className="skeleton aspect-[4/5] rounded-none" />
            <div className="p-4 space-y-2.5">
                <div className="skeleton h-3 w-1/3" />
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-4 w-1/2" />
            </div>
        </div>
    );
}

export default function FeaturedProducts() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('');

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await api.get('/categories');
                setCategories(res.data?.data || []);
            } catch {}
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        const fetchFeatured = async () => {
            try {
                setLoading(true);
                const params = { featured: true, limit: 8 };
                if (activeTab) params.category = activeTab;
                const { data } = await api.get('/products', { params });
                setProducts(data?.products || []);
            } catch {
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };
        fetchFeatured();
    }, [activeTab]);

    const tabs = [
        { label: 'All', value: '' },
        ...categories.slice(0, 5).map((cat) => ({
            label: cat.name,
            value: cat.name,
        })),
    ];

    return (
        <section className="section bg-background border-b border-black/[0.06]">
            <div className="container">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                        <span className="section-label">Curated Selection</span>
                        <h2 className="section-title">Featured pieces</h2>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {tabs.map((tab) => (
                            <button
                                key={tab.value || 'all'}
                                onClick={() => setActiveTab(tab.value)}
                                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                                    activeTab === tab.value
                                        ? 'bg-dark text-white'
                                        : 'bg-white text-light border border-black/[0.08] hover:text-dark'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {[...Array(8)].map((_, i) => (
                            <ProductSkeleton key={i} />
                        ))}
                    </div>
                ) : products.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {products.map((product, index) => (
                            <ProductCard
                                key={product._id}
                                product={product}
                                priority={index < 4}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-white rounded-2xl border border-black/[0.06]">
                        <p className="text-sm text-light">No featured products in this category yet.</p>
                    </div>
                )}

                <div className="text-center mt-10">
                    <Link href="/shop" className="btn-secondary px-7 py-3 text-sm">
                        Browse Full Catalog
                        <ArrowRight size={15} />
                    </Link>
                </div>
            </div>
        </section>
    );
}
