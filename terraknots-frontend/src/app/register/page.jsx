'use client';

import { Suspense, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-toastify';
import { Mail, Lock, User, UserPlus } from 'lucide-react';

function RegisterForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { register, isAuthenticated } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [loading, setLoading] = useState(false);

    const redirect = searchParams.get('redirect') || '/';

    useEffect(() => {
        if (isAuthenticated) {
            router.replace(redirect);
        }
    }, [isAuthenticated, router, redirect]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
            return toast.error('Please fill in all required fields');
        }

        if (formData.password.length < 6) {
            return toast.error('Password must be at least 6 characters');
        }

        if (formData.password !== formData.confirmPassword) {
            return toast.error('Passwords do not match');
        }

        setLoading(true);
        try {
            await register({
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password,
            });
            toast.success('Account created');
        } catch (error) {
            setLoading(false);
            const message =
                error.code === 'ECONNABORTED'
                    ? 'Request timed out. Please try again.'
                    : error.response?.data?.message || 'Registration failed';
            toast.error(message);
        }
    };

    const loginHref =
        redirect && redirect !== '/'
            ? `/login?redirect=${encodeURIComponent(redirect)}`
            : '/login';

    return (
        <div className="w-full max-w-md mx-auto bg-white rounded-2xl border border-black/[0.08] shadow-card p-8 md:p-10 space-y-6">
            <div className="space-y-1.5 text-center">
                <h1 className="text-2xl font-semibold text-dark tracking-tight">Create account</h1>
                <p className="text-sm text-light">
                    {redirect === '/checkout'
                        ? 'Create an account to place your order and track delivery.'
                        : 'Save addresses and track your orders in one place.'}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                    <label className="text-xs font-medium text-dark block">Full Name</label>
                    <div className="relative">
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="input-field pl-10"
                            placeholder="Your full name"
                        />
                        <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label className="text-xs font-medium text-dark block">Email</label>
                    <div className="relative">
                        <input
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="input-field pl-10"
                            placeholder="name@example.com"
                        />
                        <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label className="text-xs font-medium text-dark block">Password</label>
                    <div className="relative">
                        <input
                            type="password"
                            required
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="input-field pl-10"
                            placeholder="At least 6 characters"
                        />
                        <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <label className="text-xs font-medium text-dark block">Confirm Password</label>
                    <div className="relative">
                        <input
                            type="password"
                            required
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            className="input-field pl-10"
                            placeholder="Repeat password"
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
                            <UserPlus size={16} />
                            <span>Create Account</span>
                        </>
                    )}
                </button>
            </form>

            <div className="pt-4 border-t border-black/[0.06] text-center">
                <p className="text-sm text-light">
                    Already have an account?{' '}
                    <Link href={loginHref} className="font-medium text-dark underline underline-offset-4">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default function RegisterPage() {
    return (
        <>
            <AnnouncementBar />
            <Navbar />
            <main className="min-h-[calc(100vh-140px)] bg-background flex items-center justify-center py-14 px-4">
                <Suspense fallback={<div className="w-full max-w-md h-96 skeleton rounded-2xl" />}>
                    <RegisterForm />
                </Suspense>
            </main>
            <Footer />
        </>
    );
}
