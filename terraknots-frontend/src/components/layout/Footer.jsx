'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Instagram, Mail, Phone } from 'lucide-react';
import api from '@/lib/api';

const helpLinks = [
    { label: 'Track Order', href: '/track-order' },
    { label: 'Custom Orders', href: '/custom-orders' },
    { label: 'Shipping Policy', href: '/shipping-policy' },
    { label: 'Return Policy', href: '/return-policy' },
    { label: 'FAQ', href: '/faq' },
    { label: 'Contact Us', href: '/contact' },
];

const legalLinks = [
    { label: 'About TerraKnots', href: '/about' },
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms & Conditions', href: '/terms' },
];

export default function Footer() {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await api.get('/categories');
                setCategories(res.data?.data || []);
            } catch {}
        };
        fetchCategories();
    }, []);

    const shopLinks = [
        { label: 'All Products', href: '/shop' },
        ...categories.slice(0, 5).map((cat) => ({
            label: cat.name,
            href: `/shop?category=${encodeURIComponent(cat.name)}`,
        })),
        { label: 'New Arrivals', href: '/shop?sort=newest' },
    ];

    return (
        <footer className="bg-off-white border-t border-black/[0.06] text-dark">
            <div className="container py-14 md:py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                    {/* Brand */}
                    <div className="space-y-4">
                        <Link href="/" className="inline-flex items-center gap-2.5">
                            <div className="relative w-7 h-7 rounded-lg overflow-hidden">
                                <Image src="/images/logo.png" alt="TerraKnots" fill className="object-contain" />
                            </div>
                            <span className="font-semibold text-base tracking-tight text-dark">
                                TerraKnots
                            </span>
                        </Link>
                        <p className="text-[13px] text-light leading-relaxed max-w-xs">
                            Small-batch handmade crochet, resin, and clay pieces crafted slowly in India.
                        </p>
                        <div className="flex items-center gap-2 pt-1">
                            <a
                                href="https://instagram.com/terra_knots"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram"
                                className="w-8 h-8 rounded-full bg-white border border-black/[0.08] flex items-center justify-center text-light hover:text-dark transition-colors"
                            >
                                <Instagram size={15} />
                            </a>
                            <a
                                href="https://wa.me/919035999354"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="WhatsApp"
                                className="w-8 h-8 rounded-full bg-white border border-black/[0.08] flex items-center justify-center text-light hover:text-dark transition-colors"
                            >
                                <Phone size={14} />
                            </a>
                            <a
                                href="mailto:terraknotshere@gmail.com"
                                aria-label="Email"
                                className="w-8 h-8 rounded-full bg-white border border-black/[0.08] flex items-center justify-center text-light hover:text-dark transition-colors"
                            >
                                <Mail size={15} />
                            </a>
                        </div>
                    </div>

                    {/* Shop */}
                    <div className="space-y-3">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-dark">
                            Shop
                        </h4>
                        <ul className="space-y-2.5">
                            {shopLinks.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className="text-[13px] text-light hover:text-dark transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Help */}
                    <div className="space-y-3">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-dark">
                            Customer Care
                        </h4>
                        <ul className="space-y-2.5">
                            {helpLinks.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className="text-[13px] text-light hover:text-dark transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company */}
                    <div className="space-y-3">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-dark">
                            Studio
                        </h4>
                        <ul className="space-y-2.5">
                            {legalLinks.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className="text-[13px] text-light hover:text-dark transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <p className="text-[12px] text-light pt-2">
                            terraknotshere@gmail.com
                        </p>
                    </div>
                </div>
            </div>

            <div className="border-t border-black/[0.06]">
                <div className="container py-5 md:pr-28 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-[12px] text-light">
                        © {new Date().getFullYear()} TerraKnots. All rights reserved.
                    </p>
                    <div className="flex items-center gap-2 text-[11px] font-medium text-light">
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-black/[0.08]">UPI</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-black/[0.08]">Cash on Delivery</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
