'use client';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';

export default function TermsPage() {
    return (
        <>
            <AnnouncementBar />
            <Navbar />

            <main className="min-h-[calc(100vh-140px)] bg-background py-14 px-4">
                <div className="max-w-3xl mx-auto space-y-8">
                    <div className="space-y-2">
                        <span className="section-label">Legal</span>
                        <h1 className="text-3xl md:text-4xl font-semibold text-dark tracking-tight">
                            Terms &amp; Conditions
                        </h1>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-2xl border border-black/[0.06] space-y-6 text-sm text-light leading-relaxed">
                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-dark">Orders &amp; Accounts</h2>
                            <p>
                                Customers must sign in with a valid account to place orders so order confirmations, tracking, and support inquiries remain tied to your verified email.
                            </p>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-dark">Product Representation</h2>
                            <p>
                                We photograph items in natural lighting to represent colors accurately. Minor differences may occur across screen displays and handmade batches.
                            </p>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-dark">Payments</h2>
                            <p>
                                Orders paid via UPI require a valid transaction reference ID for verification prior to dispatch. Cash on Delivery orders must be settled in full upon arrival.
                            </p>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-dark">Governing Law</h2>
                            <p>
                                These terms are governed by the laws of India under the jurisdiction of Mumbai, Maharashtra.
                            </p>
                        </section>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
