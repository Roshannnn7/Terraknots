'use client';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';

export default function ShippingPolicy() {
    return (
        <>
            <AnnouncementBar />
            <Navbar />

            <main className="min-h-[calc(100vh-140px)] bg-background py-14 px-4">
                <div className="max-w-3xl mx-auto space-y-8">
                    <div className="space-y-2">
                        <span className="section-label">Shipping</span>
                        <h1 className="text-3xl md:text-4xl font-semibold text-dark tracking-tight">
                            Shipping Policy
                        </h1>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white p-6 rounded-2xl border border-black/[0.06] space-y-2">
                            <h2 className="text-base font-semibold text-dark">Processing Time</h2>
                            <p className="text-sm text-light leading-relaxed">
                                Ready-to-ship items dispatch within <strong>2–4 business days</strong>. Custom orders typically take <strong>7–10 business days</strong>.
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded-2xl border border-black/[0.06] space-y-2">
                            <h2 className="text-base font-semibold text-dark">Shipping Rates</h2>
                            <p className="text-sm text-light leading-relaxed">
                                Standard shipping across India is <strong>₹49</strong>, and <strong>free</strong> on orders above <strong>₹499</strong>. Cash on Delivery includes a ₹30 fee.
                            </p>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-2xl border border-black/[0.06] space-y-4 text-sm text-light leading-relaxed">
                        <h2 className="text-base font-semibold text-dark">Delivery &amp; Tracking</h2>
                        <p>
                            We ship across India via trusted courier partners (Delhivery, BlueDart, DTDC, India Post). Once dispatched, your tracking ID is emailed to your account address and available on the Track Order page.
                        </p>
                        <ul className="list-disc pl-5 space-y-2">
                            <li>Estimated delivery time is 3–7 business days after dispatch depending on location.</li>
                            <li>Please verify your address and 6-digit pincode carefully before placing an order.</li>
                            <li>For address corrections before dispatch, email terraknotshere@gmail.com right away.</li>
                        </ul>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
