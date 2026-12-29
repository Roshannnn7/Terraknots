'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Lock, Eye, EyeOff, CheckCircle, Loader, ArrowLeft } from 'lucide-react';
import api from '@/lib/api';

export default function ResetPasswordPage() {
    const { token } = useParams();
    const router = useRouter();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [showCpw, setShowCpw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        setLoading(true);
        try {
            await api.post(`/auth/reset-password/${token}`, { password });
            setSuccess(true);
            setTimeout(() => router.push('/login'), 2500);
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid or expired reset link.');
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
                        {!success ? (
                            <>
                                <h1 className="text-2xl font-semibold text-dark">Set new password</h1>
                                <p className="text-sm text-light">Choose a password for your TerraKnots account.</p>
                            </>
                        ) : (
                            <>
                                <div className="w-11 h-11 rounded-full bg-green-50 text-success flex items-center justify-center mx-auto mb-2">
                                    <CheckCircle size={22} />
                                </div>
                                <h1 className="text-2xl font-semibold text-dark">Password updated</h1>
                                <p className="text-sm text-light">Redirecting to sign in...</p>
                            </>
                        )}
                    </div>

                    {!success && (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark block">New Password</label>
                                <div className="relative">
                                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" />
                                    <input
                                        type={showPw ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="At least 6 characters"
                                        className="input-field pl-10 pr-10"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPw(!showPw)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-light hover:text-dark"
                                    >
                                        {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark block">Confirm Password</label>
                                <div className="relative">
                                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" />
                                    <input
                                        type={showCpw ? 'text' : 'password'}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Repeat password"
                                        className="input-field pl-10 pr-10"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCpw(!showCpw)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-light hover:text-dark"
                                    >
                                        {showCpw ? <EyeOff size={15} /> : <Eye size={15} />}
                                    </button>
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
                                        Saving...
                                    </>
                                ) : (
                                    'Update Password'
                                )}
                            </button>
                        </form>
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
