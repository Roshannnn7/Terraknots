'use client';

import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import { Plus, Minus } from 'lucide-react';

const faqs = [
    {
        q: 'Are all products 100% handmade?',
        a: 'Yes. Every item at TerraKnots is crafted by hand in small batches. Slight variations in shape or texture are natural to handmade work.',
    },
    {
        q: 'How long does shipping take?',
        a: 'Ready-to-ship pieces dispatch within 2–4 business days. Custom orders typically take 7–10 business days before shipping.',
    },
    {
        q: 'What payment methods are accepted?',
        a: 'You can pay via UPI transfer (with UTR / Transaction ID confirmation) or choose Cash on Delivery (COD).',
    },
    {
        q: 'Do you accept custom orders?',
        a: 'Yes. Visit the Custom Orders page to share your preferred colors, category, and notes.',
    },
    {
        q: 'What if my item arrives damaged?',
        a: 'Please share an unboxing video within 24 hours of delivery at terraknotshere@gmail.com so we can arrange a replacement.',
    },
];

export default function FAQPage() {
    const [openIndex, setOpenIndex] = useState(0);

    return (
        <>
            <AnnouncementBar />
            <Navbar />

            <main className="min-h-[calc(100vh-140px)] bg-background py-14 px-4">
                <div className="max-w-3xl mx-auto space-y-10">
                    <div className="space-y-2">
                        <span className="section-label">Help</span>
                        <h1 className="text-3xl md:text-4xl font-semibold text-dark tracking-tight">
                            Frequently Asked Questions
                        </h1>
                    </div>

                    <div className="space-y-3">
                        {faqs.map((faq, idx) => {
                            const open = openIndex === idx;
                            return (
                                <div
                                    key={idx}
                                    className="bg-white border border-black/[0.06] rounded-2xl overflow-hidden shadow-card"
                                >
                                    <button
                                        type="button"
                                        aria-expanded={open}
                                        onClick={() => setOpenIndex(open ? -1 : idx)}
                                        className="w-full px-6 py-5 flex items-center justify-between text-left gap-4"
                                    >
                                        <span className="text-sm md:text-base font-medium text-dark">
                                            {faq.q}
                                        </span>
                                        <span className="text-light shrink-0">
                                            {open ? <Minus size={16} /> : <Plus size={16} />}
                                        </span>
                                    </button>
                                    {open && (
                                        <div className="px-6 pb-5 pt-1 text-sm text-light leading-relaxed border-t border-black/[0.04]">
                                            {faq.a}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-black/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold text-dark">Still need help?</p>
                            <p className="text-xs text-light">Reach out anytime and we’ll reply within 24 hours.</p>
                        </div>
                        <Link href="/contact" className="btn-primary text-xs px-5 py-2.5 text-center">
                            Contact Us
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
