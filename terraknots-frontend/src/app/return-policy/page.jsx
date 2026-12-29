'use client';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';

export default function ReturnPolicy() {
    return (
        <>
            <AnnouncementBar />
            <Navbar />

            <main className="min-h-[calc(100vh-140px)] bg-background py-14 px-4">
                <div className="max-w-3xl mx-auto space-y-8">
                    <div className="space-y-2">
                        <span className="section-label">Returns</span>
                        <h1 className="text-3xl md:text-4xl font-semibold text-dark tracking-tight">
                            Return &amp; Replacement Policy
                        </h1>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-2xl border border-black/[0.06] space-y-6 text-sm text-light leading-relaxed">
                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-dark">Handmade Nature</h2>
                            <p>
                                Every TerraKnots piece is crafted individually by hand. Subtle variations in stitch tension, shade, or surface texture are natural characteristics of handmade work and not considered defects.
                            </p>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-dark">Damaged in Transit</h2>
                            <p>
                                If your order arrives damaged, please record an uncut unboxing video within <strong>24 hours of delivery</strong> and email it with your Order ID to{' '}
                                <a href="mailto:terraknotshere@gmail.com" className="text-dark underline">
                                    terraknotshere@gmail.com
                                </a>
                                . Once verified, we will send a replacement or issue store credit.
                            </p>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-dark">Cancellations</h2>
                            <p>
                                Orders can be cancelled before dispatch. Once a piece has shipped or custom production has begun, cancellations are not eligible.
                            </p>
                        </section>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
