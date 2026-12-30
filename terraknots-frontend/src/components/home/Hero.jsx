'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import api from '@/lib/api';

export default function Hero() {
    const [settings, setSettings] = useState(null);
    const [imgError, setImgError] = useState(false);

    useEffect(() => {
        let active = true;
        const fetchSettings = async () => {
            try {
                const { data } = await api.get('/settings');
                if (active) setSettings(data?.settings || data);
            } catch {}
        };
        fetchSettings();
        return () => {
            active = false;
        };
    }, []);

    const heading =
        settings?.heroHeading ||
        settings?.heroSection?.heading ||
        'Handmade with heart, knot by knot.';
    const subtext =
        settings?.heroSubtext ||
        settings?.heroSection?.subtext ||
        'Thoughtfully crafted crochet, resin, and clay pieces made in small batches — designed to be kept and gifted.';
    const configuredHero = settings?.heroImage || settings?.heroSection?.image;
    const primaryHero =
        configuredHero && configuredHero !== '/images/workspace-paint.jpg'
            ? configuredHero
            : '/images/hero-studio.jpg';
    const heroImage = imgError ? '/images/workspace-paint.jpg' : primaryHero;

    return (
        <section className="bg-background border-b border-black/[0.06]">
            <div className="container py-14 md:py-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                    {/* Left Copy */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                        className="lg:col-span-7 space-y-6 text-center lg:text-left"
                    >
                        <span className="inline-block text-[11px] font-medium uppercase tracking-[0.14em] text-light">
                            Small-Batch Studio · Handcrafted in India
                        </span>

                        <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-semibold text-dark tracking-[-0.03em] leading-[1.08]">
                            {heading}
                        </h1>

                        <p className="text-base md:text-lg text-light leading-relaxed max-w-xl mx-auto lg:mx-0">
                            {subtext}
                        </p>

                        <div className="flex flex-wrap gap-3 justify-center lg:justify-start pt-1">
                            <Link href="/shop" className="btn-primary px-7 py-3.5 text-sm">
                                Shop Collection
                                <ArrowRight size={16} />
                            </Link>
                            <Link href="/custom-orders" className="btn-secondary px-7 py-3.5 text-sm">
                                Custom Orders
                            </Link>
                        </div>

                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-3 text-xs text-light">
                            <span>100% Handcrafted</span>
                            <span className="text-black/20">·</span>
                            <span>Free shipping ₹499+</span>
                            <span className="text-black/20">·</span>
                            <span>UPI &amp; Cash on Delivery</span>
                        </div>
                    </motion.div>

                    {/* Right Studio Photo */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="lg:col-span-5 order-first lg:order-last"
                    >
                        <div className="relative aspect-[3/4] max-w-md mx-auto rounded-3xl overflow-hidden bg-off-white border border-black/[0.06] shadow-card">
                            <Image
                                src={heroImage}
                                alt="TerraKnots handmade studio"
                                fill
                                priority
                                quality={95}
                                sizes="(max-width: 1024px) 92vw, 448px"
                                className="object-cover"
                                onError={() => setImgError(true)}
                            />
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
