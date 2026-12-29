'use client';

import { useState, useEffect } from 'react';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { CUSTOM_ORDER_BUDGETS } from '@/lib/constants';
import { toast } from 'react-toastify';
import api from '@/lib/api';
import { Send } from 'lucide-react';

export default function CustomOrderPage() {
    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        productType: 'Crochet',
        description: '',
        budgetRange: CUSTOM_ORDER_BUDGETS[0],
        deadline: '',
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await api.get('/categories');
                const cats = res.data?.data || [];
                setCategories(cats);
                if (cats.length > 0) {
                    setFormData((prev) => ({ ...prev, productType: cats[0].name }));
                }
            } catch {}
        };
        fetchCategories();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post('/custom-orders', {
                ...formData,
                budget: formData.budgetRange,
            });
            toast.success(data.message || 'Custom order request submitted!');
            setFormData({
                name: '',
                email: '',
                phone: '',
                productType: categories[0]?.name || 'Crochet',
                description: '',
                budgetRange: CUSTOM_ORDER_BUDGETS[0],
                deadline: '',
            });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error submitting request');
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
                        <div className="lg:col-span-5 space-y-6">
                            <div className="space-y-2">
                                <span className="section-label">Made to Order</span>
                                <h1 className="text-3xl md:text-4xl font-semibold text-dark tracking-tight">
                                    Request a custom piece
                                </h1>
                                <p className="text-sm text-light leading-relaxed">
                                    Share your preferred colors, theme, or custom gift idea. We will review your request and follow up by email or WhatsApp.
                                </p>
                            </div>

                            <div className="space-y-3 pt-2">
                                {[
                                    { title: 'Personalized colors & sizes', desc: 'Tailored to your preferences.' },
                                    { title: 'Direct confirmation', desc: 'Pricing & timeline confirmed before crafting.' },
                                    { title: 'Small-batch finish', desc: 'Typically crafted within 7–10 days.' },
                                ].map((item) => (
                                    <div key={item.title} className="bg-white p-4 rounded-xl border border-black/[0.06]">
                                        <p className="text-sm font-medium text-dark">{item.title}</p>
                                        <p className="text-xs text-light mt-0.5">{item.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="lg:col-span-7 bg-white p-6 md:p-8 rounded-2xl border border-black/[0.06] shadow-card">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Full Name *</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="input-field"
                                            placeholder="Your name"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Email *</label>
                                        <input
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="input-field"
                                            placeholder="name@example.com"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Phone *</label>
                                        <input
                                            type="tel"
                                            required
                                            value={formData.phone}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                                                })
                                            }
                                            className="input-field"
                                            placeholder="10-digit mobile number"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Category</label>
                                        <select
                                            value={formData.productType}
                                            onChange={(e) => setFormData({ ...formData, productType: e.target.value })}
                                            className="input-field"
                                        >
                                            {categories.map((cat) => (
                                                <option key={cat._id}>{cat.name}</option>
                                            ))}
                                            <option>Other</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Budget Range</label>
                                        <div className="flex flex-wrap gap-1.5">
                                            {CUSTOM_ORDER_BUDGETS.map((budget) => (
                                                <button
                                                    key={budget}
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, budgetRange: budget })}
                                                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                                                        formData.budgetRange === budget
                                                            ? 'bg-dark text-white'
                                                            : 'bg-off-white text-light hover:text-dark'
                                                    }`}
                                                >
                                                    {budget}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Needed By (Optional)</label>
                                        <input
                                            type="date"
                                            value={formData.deadline}
                                            onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                                            className="input-field"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-dark">Describe Your Request *</label>
                                    <textarea
                                        rows={4}
                                        required
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="input-field resize-none"
                                        placeholder="Colors, size, theme, quantity, or reference details..."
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
                                            <span>Submit Request</span>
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
