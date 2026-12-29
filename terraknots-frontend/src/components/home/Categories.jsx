'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import api from '@/lib/api';

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await api.get('/categories');
                setCategories((res.data?.data || []).slice(0, 6));
            } catch {
                setCategories([]);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    if (loading) {
        return (
            <section className="section bg-white border-b border-black/[0.06]">
                <div className="container">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="aspect-[4/5] skeleton rounded-2xl" />
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    if (categories.length === 0) return null;

    return (
        <section className="section bg-white border-b border-black/[0.06]">
            <div className="container">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                    <div>
                        <span className="section-label">Collections</span>
                        <h2 className="section-title">Shop by category</h2>
                    </div>
                    <Link
                        href="/shop"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-dark hover:text-primary transition-colors"
                    >
                        View all products
                        <ArrowRight size={15} />
                    </Link>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                    {categories.map((cat) => (
                        <Link
                            key={cat.slug || cat._id}
                            href={`/shop?category=${encodeURIComponent(cat.name)}`}
                            className="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-off-white border border-black/[0.06]"
                        >
                            <Image
                                src={
                                    cat.image ||
                                    'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=600&h=750&fit=crop'
                                }
                                alt={cat.name}
                                fill
                                sizes="(max-width: 768px) 50vw, 33vw"
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                            <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                                <p className="text-[11px] uppercase tracking-[0.12em] text-white/75 mb-1">
                                    {cat.productCount || 0} items
                                </p>
                                <h3 className="text-lg md:text-xl font-semibold text-white tracking-tight">
                                    {cat.name}
                                </h3>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
