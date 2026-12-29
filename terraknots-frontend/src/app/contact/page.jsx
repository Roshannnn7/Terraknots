'use client';

import { useState } from 'react';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { CONTACT_SUBJECTS } from '@/lib/constants';
import { toast } from 'react-toastify';
import api from '@/lib/api';
import { Mail, Phone, MapPin, Send, MessageCircle } from 'lucide-react';

export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: CONTACT_SUBJECTS[0],
        message: '',
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post('/contact', formData);
            toast.success(data.message);
            setFormData({
                name: '',
                email: '',
                phone: '',
                subject: CONTACT_SUBJECTS[0],
                message: '',
            });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Unable to send message');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <AnnouncementBar />
            <Navbar />

            <main className="py-14 md:py-20 bg-background min-h-[calc(100vh-140px)]">
                <div className="container max-w-5xl">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        <div className="lg:col-span-5 space-y-8">
                            <div className="space-y-2">
                                <span className="section-label">Support</span>
                                <h1 className="text-3xl md:text-4xl font-semibold text-dark tracking-tight">
                                    Get in touch
                                </h1>
                                <p className="text-sm text-light leading-relaxed">
                                    Questions about an order, delivery status, or custom work? Send us a message anytime.
                                </p>
                            </div>

                            <div className="space-y-5">
                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-white border border-black/[0.06] flex items-center justify-center text-dark shrink-0">
                                        <Mail size={17} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-dark">Email</p>
                                        <p className="text-sm text-light">terraknotshere@gmail.com</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-white border border-black/[0.06] flex items-center justify-center text-dark shrink-0">
                                        <Phone size={17} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-dark">WhatsApp</p>
                                        <p className="text-sm text-light">+91 9035999354 · Mon–Sat, 10am–7pm</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-white border border-black/[0.06] flex items-center justify-center text-dark shrink-0">
                                        <MapPin size={17} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-dark">Studio</p>
                                        <p className="text-sm text-light">Mumbai, Maharashtra, India</p>
                                    </div>
                                </div>
                            </div>

                            <a
                                href="https://wa.me/919035999354"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-secondary inline-flex items-center gap-2 text-xs px-5 py-2.5"
                            >
                                <MessageCircle size={15} />
                                Chat on WhatsApp
                            </a>
                        </div>

                        <div className="lg:col-span-7 bg-white p-6 md:p-8 rounded-2xl border border-black/[0.06] shadow-card">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-dark">Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="input-field"
                                        placeholder="Your name"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Email</label>
                                        <input
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="input-field"
                                            placeholder="name@example.com"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Phone (Optional)</label>
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="input-field"
                                            placeholder="10-digit number"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-dark">Subject</label>
                                    <select
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        className="input-field"
                                    >
                                        {CONTACT_SUBJECTS.map((sub) => (
                                            <option key={sub}>{sub}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-dark">Message</label>
                                    <textarea
                                        rows={5}
                                        required
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        className="input-field resize-none"
                                        placeholder="How can we help?"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full btn-primary h-11 flex items-center justify-center gap-2 text-sm"
                                >
                                    {loading ? (
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <Send size={15} />
                                            <span>Send Message</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
