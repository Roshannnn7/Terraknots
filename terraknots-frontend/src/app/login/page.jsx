'use client';

import { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-toastify';
import { Mail, Lock, LogIn } from 'lucide-react';

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { login, isAuthenticated } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const redirect = searchParams.get('redirect') || '/';

    useEffect(() => {
        if (isAuthenticated) {
            router.replace(redirect);
        }
    }, [isAuthenticated, router, redirect]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(email, password);
            toast.success('Signed in');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    const registerHref =
        redirect && redirect !== '/'
            ? `/register?redirect=${encodeURIComponent(redirect)}`
            : '/register';

    return (
        <div className="w-full max-w-md mx-auto bg-white rounded-2xl border border-black/[0.08] shadow-card p-8 md:p-10 space-y-6">
            <div className="space-y-1.5 text-center">
                <h1 className="text-2xl font-semibold text-dark tracking-tight">Sign in</h1>
                <p className="text-sm text-light">
                    {redirect === '/checkout'
                        ? 'Sign in to complete your order and receive email updates.'
                        : 'Welcome back to TerraKnots.'}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                    <label className="text-xs font-medium text-dark block">Email</label>
                    <div className="relative">
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="input-field pl-10"
                            placeholder="name@example.com"
                        />
                        <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                        <label className="text-xs font-medium text-dark">Password</label>
                        <Link
                            href="/forgot-password"
                            className="text-xs font-medium text-light hover:text-dark transition-colors"
                        >
                            Forgot password?
                        </Link>
                    </div>
                    <div className="relative">
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="input-field pl-10"
                            placeholder="••••••••"
                        />
                        <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full btn-primary h-11 flex items-center justify-center gap-2 text-sm mt-2"
                >
                    {loading ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <>
                            <LogIn size={16} />
                            <span>Sign In</span>
                        </>
                    )}
                </button>
            </form>

            <div className="pt-4 border-t border-black/[0.06] text-center space-y-3">
                <p className="text-sm text-light">
                    New here?{' '}
                    <Link href={registerHref} className="font-medium text-dark underline underline-offset-4">
                        Create an account
                    </Link>
                </p>
                <Link href="/shop" className="inline-block text-xs text-light hover:text-dark">
                    Continue browsing
                </Link>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <>
            <AnnouncementBar />
            <Navbar />
            <main className="min-h-[calc(100vh-140px)] bg-background flex items-center justify-center py-14 px-4">
                <Suspense fallback={<div className="w-full max-w-md h-80 skeleton rounded-2xl" />}>
                    <LoginForm />
                </Suspense>
            </main>
            <Footer />
        </>
    );
}
