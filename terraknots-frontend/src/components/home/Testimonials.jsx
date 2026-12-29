'use client';

import { Star } from 'lucide-react';

const testimonials = [
    {
        id: 1,
        name: 'Priya Sharma',
        location: 'Mumbai',
        product: 'Crochet Bow Keychain',
        text: 'Beautifully finished and sturdier than anything store-bought. The stitching is remarkably neat.',
    },
    {
        id: 2,
        name: 'Arjun Mehta',
        location: 'Bangalore',
        product: 'Resin Butterfly Keychain',
        text: 'Gifted this to my sister and she loved it immediately. Clear finish, clean hardware, arrived on time.',
    },
    {
        id: 3,
        name: 'Sneha Kapoor',
        location: 'Delhi',
        product: 'Ocean Wave Resin Keychain',
        text: 'Even nicer in person. Minimal packaging, careful craftsmanship, and prompt order updates.',
    },
];

export default function Testimonials() {
    return (
        <section className="section bg-white border-b border-black/[0.06]">
            <div className="container">
                <div className="max-w-xl mb-12">
                    <span className="section-label">Customer Notes</span>
                    <h2 className="section-title">Trusted across India.</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {testimonials.map((t) => (
                        <div
                            key={t.id}
                            className="p-6 rounded-2xl bg-off-white/60 border border-black/[0.06] flex flex-col justify-between gap-6"
                        >
                            <div className="space-y-4">
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <Star
                                            key={s}
                                            size={13}
                                            className="fill-dark text-dark"
                                        />
                                    ))}
                                </div>
                                <p className="text-sm text-dark leading-relaxed">
                                    “{t.text}”
                                </p>
                            </div>

                            <div className="pt-4 border-t border-black/[0.06] flex items-center justify-between gap-2">
                                <div>
                                    <p className="text-xs font-semibold text-dark">{t.name}</p>
                                    <p className="text-[11px] text-light">{t.location}</p>
                                </div>
                                <span className="text-[11px] text-light bg-white px-2.5 py-1 rounded-full border border-black/[0.06]">
                                    {t.product}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
