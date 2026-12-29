'use client';

import { useState } from 'react';
import Link from 'next/link';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Mail, ArrowLeft, CheckCircle, Loader } from 'lucide-react';
import api from '@/lib/api';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!email) {
            setError('Please enter your email address.');
            return;
        }
        setLoading(true);
        try {
            await api.post('/auth/forgot-password', { email });
            setSent(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to send reset link. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <AnnouncementBar />
            <Navbar />
            <main className="min-h-[calc(100vh-140px)] bg-background flex items-center justify-center py-14 px-4">
                <div className="w-full max-w-md bg-white rounded-2xl p-8 border border-black/[0.08] shadow-card space-y-6">
                    <div className="text-center space-y-2">
                        {!sent ? (
                            <>
                                <h1 className="text-2xl font-semibold text-dark">Reset password</h1>
                                <p className="text-sm text-light">
                                    Enter your account email and we’ll send a reset link.
                                </p>
                            </>
                        ) : (
                            <>
                                <div className="w-11 h-11 rounded-full bg-green-50 text-success flex items-center justify-center mx-auto mb-2">
                                    <CheckCircle size={22} />
                                </div>
                                <h1 className="text-2xl font-semibold text-dark">Check your email</h1>
                                <p className="text-sm text-light">
                                    We sent a reset link to <strong className="text-dark">{email}</strong>.
                                </p>
                            </>
                        )}
                    </div>

                    {!sent ? (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark block">Email</label>
                                <div className="relative">
                                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@example.com"
                                        className="input-field pl-10"
                                        required
                                    />
                                </div>
                            </div>

                            {error && (
                                <p className="text-xs text-error bg-red-50 border border-red-100 rounded-xl px-3.5 py-2.5">
                                    {error}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-primary h-11 text-sm flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader size={15} className="animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    'Send Reset Link'
                                )}
                            </button>
                        </form>
                    ) : (
                        <p className="text-xs text-light text-center">
                            Didn’t receive it? Check spam or{' '}
                            <button onClick={() => setSent(false)} className="text-dark font-medium underline">
                                try again
                            </button>
                            .
                        </p>
                    )}

                    <div className="pt-4 border-t border-black/[0.06] text-center">
                        <Link
                            href="/login"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-light hover:text-dark"
                        >
                            <ArrowLeft size={14} />
                            Back to Sign In
                        </Link>
                    </div>
                </div>
            </main>
            <Footer />
        </>
    );
}
