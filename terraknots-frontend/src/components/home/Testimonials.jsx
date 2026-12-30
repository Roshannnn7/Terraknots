'use client';

import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import api from '@/lib/api';

export default function Testimonials() {
    const [items, setItems] = useState([]);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        let active = true;

        const fetchGenuineFeedback = async () => {
            try {
                const [testimonialsRes, reviewsRes] = await Promise.allSettled([
                    api.get('/testimonials'),
                    api.get('/reviews/featured?limit=6'),
                ]);

                if (!active) return;

                const adminTestimonials =
                    testimonialsRes.status === 'fulfilled'
                        ? (testimonialsRes.value?.data?.data || []).map((t) => ({
                              id: `t-${t._id}`,
                              name: t.customerName || 'Verified Customer',
                              rating: Math.min(5, Math.max(1, Number(t.rating) || 5)),
                              comment: t.comment,
                              product: t.productName || '',
                          }))
                        : [];

                const approvedReviews =
                    reviewsRes.status === 'fulfilled'
                        ? (reviewsRes.value?.data?.reviews || []).map((r) => ({
                              id: `r-${r._id}`,
                              name: r.userName || 'Verified Customer',
                              rating: Math.min(5, Math.max(1, Number(r.rating) || 5)),
                              comment: r.comment,
                              product: r.product?.name || '',
                          }))
                        : [];

                const combined = [...adminTestimonials, ...approvedReviews]
                    .filter((entry) => entry.comment && entry.comment.trim())
                    .slice(0, 3);

                setItems(combined);
            } catch {
                if (active) setItems([]);
            } finally {
                if (active) setLoaded(true);
            }
        };

        fetchGenuineFeedback();
        return () => {
            active = false;
        };
    }, []);

    // Only display genuine approved customer reviews/testimonials; stay hidden when none exist yet
    if (!loaded || items.length === 0) {
        return null;
    }

    return (
        <section className="section bg-white border-b border-black/[0.06]">
            <div className="container">
                <div className="max-w-xl mb-12">
                    <span className="section-label">Customer Notes</span>
                    <h2 className="section-title">From real customers.</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {items.map((item) => (
                        <div
                            key={item.id}
                            className="p-6 rounded-2xl bg-off-white/60 border border-black/[0.06] flex flex-col justify-between gap-6"
                        >
                            <div className="space-y-4">
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <Star
                                            key={s}
                                            size={13}
                                            className={
                                                s <= item.rating
                                                    ? 'fill-dark text-dark'
                                                    : 'text-black/15'
                                            }
                                        />
                                    ))}
                                </div>
                                <p className="text-sm text-dark leading-relaxed">
                                    “{item.comment}”
                                </p>
                            </div>

                            <div className="pt-4 border-t border-black/[0.06] flex items-center justify-between gap-2">
                                <div>
                                    <p className="text-xs font-semibold text-dark">{item.name}</p>
                                    <p className="text-[11px] text-light">Verified Buyer</p>
                                </div>
                                {item.product && (
                                    <span className="text-[11px] text-light bg-white px-2.5 py-1 rounded-full border border-black/[0.06] truncate max-w-[160px]">
                                        {item.product}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
