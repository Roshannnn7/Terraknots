'use client';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';

export default function PrivacyPolicy() {
    return (
        <>
            <AnnouncementBar />
            <Navbar />

            <main className="min-h-[calc(100vh-140px)] bg-background py-14 px-4">
                <div className="max-w-3xl mx-auto space-y-8">
                    <div className="space-y-2">
                        <span className="section-label">Legal</span>
                        <h1 className="text-3xl md:text-4xl font-semibold text-dark tracking-tight">
                            Privacy Policy
                        </h1>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-2xl border border-black/[0.06] space-y-6 text-sm text-light leading-relaxed">
                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-dark">Information We Collect</h2>
                            <p>
                                When you create an account or place an order, we collect your name, email address, phone number, and shipping address strictly to fulfill and communicate about your orders.
                            </p>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-dark">How We Use Your Data</h2>
                            <p>
                                Your information is used to confirm orders, verify UPI/COD payments, arrange courier delivery, and send status updates. We never sell or rent personal information to third parties.
                            </p>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-dark">Third-Party Services</h2>
                            <p>
                                We share only necessary delivery details with our courier partners and store media securely via Cloudinary.
                            </p>
                        </section>

                        <p className="text-xs pt-2 border-t border-black/[0.06]">
                            Questions about privacy? Email{' '}
                            <a href="mailto:terraknotshere@gmail.com" className="text-dark underline">
                                terraknotshere@gmail.com
                            </a>
                            .
                        </p>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
