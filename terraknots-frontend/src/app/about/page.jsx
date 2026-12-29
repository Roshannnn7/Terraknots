'use client';

import Link from 'next/link';
import Image from 'next/image';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function AboutPage() {
    return (
        <>
            <AnnouncementBar />
            <Navbar />

            <main className="py-14 md:py-20 bg-background">
                <div className="container max-w-5xl space-y-16">
                    <div className="max-w-2xl space-y-4">
                        <span className="section-label">About</span>
                        <h1 className="text-3xl md:text-5xl font-semibold text-dark tracking-tight">
                            Crafted slowly, piece by piece.
                        </h1>
                        <p className="text-base text-light leading-relaxed">
                            TerraKnots started in a small home studio with yarn, clay, and resin—focused on thoughtful objects made by hand rather than mass-produced.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
                        <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-off-white border border-black/[0.06] shadow-card">
                            <Image
                                src="/images/workspace-crochet.jpg"
                                alt="TerraKnots studio workspace"
                                fill
                                className="object-cover"
                            />
                        </div>

                        <div className="space-y-6">
                            <h2 className="text-2xl font-semibold text-dark">How TerraKnots began</h2>
                            <p className="text-sm md:text-base text-light leading-relaxed">
                                “Terra” reflects grounded natural tones and tactile textures; “Knots” reflects the patient handwork behind every crochet stitch, resin pour, and sculpted clay piece.
                            </p>
                            <p className="text-sm md:text-base text-light leading-relaxed">
                                We craft in small batches to reduce waste and inspect every single piece before it is packed for delivery.
                            </p>

                            <div className="grid grid-cols-2 gap-4 pt-2">
                                <div className="bg-white p-4 rounded-xl border border-black/[0.06]">
                                    <p className="text-lg font-semibold text-dark">100%</p>
                                    <p className="text-xs text-light">Handmade in India</p>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-black/[0.06]">
                                    <p className="text-lg font-semibold text-dark">Small Batch</p>
                                    <p className="text-xs text-light">Made to order &amp; limited drops</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { num: '01', title: 'Patient Craft', text: 'Each piece takes the time it needs, from initial sketch to final finish.' },
                            { num: '02', title: 'Thoughtful Sourcing', text: 'Carefully chosen yarns, UV-resistant resins, and durable findings.' },
                            { num: '03', title: 'Personal Detail', text: 'Slight variations are part of what makes handmade work genuinely yours.' },
                        ].map((item) => (
                            <div key={item.num} className="bg-white p-6 rounded-2xl border border-black/[0.06] space-y-2">
                                <span className="text-xs font-medium text-light">{item.num}</span>
                                <h3 className="text-base font-semibold text-dark">{item.title}</h3>
                                <p className="text-sm text-light leading-relaxed">{item.text}</p>
                            </div>
                        ))}
                    </div>

                    <div className="bg-white p-8 md:p-10 rounded-2xl border border-black/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-semibold text-dark">Explore the collection</h2>
                            <p className="text-sm text-light mt-1">Browse ready-to-ship items or request a custom piece.</p>
                        </div>
                        <div className="flex gap-3">
                            <Link href="/shop" className="btn-primary px-6 py-2.5 text-sm">
                                Shop All
                            </Link>
                            <Link href="/contact" className="btn-secondary px-6 py-2.5 text-sm">
                                Contact Us
                            </Link>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
