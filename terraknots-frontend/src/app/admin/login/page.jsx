'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { toast } from 'react-toastify';
import { Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import Cookies from 'js-cookie';

export default function AdminLoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post('/auth/login', {
                email: email.trim().toLowerCase(),
                password,
            });
            if (data.user.role !== 'admin') {
                toast.error('Access denied: Admin privileges required');
                return;
            }
            Cookies.set('token', data.token, { expires: 30 });
            Cookies.set('user', JSON.stringify(data.user), { expires: 30 });
            localStorage.setItem('token', data.token);
            localStorage.setItem('adminToken', data.token);
            toast.success('Signed in to Admin');
            router.push('/admin/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl border border-black/[0.08] shadow-card p-8 md:p-10 space-y-6">
                <div className="text-center space-y-2">
                    <div className="w-11 h-11 bg-off-white rounded-xl flex items-center justify-center text-dark mx-auto">
                        <ShieldCheck size={22} />
                    </div>
                    <h1 className="text-2xl font-semibold text-dark">TerraKnots Admin</h1>
                    <p className="text-sm text-light">Sign in to manage products, orders, and coupons.</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-dark block">Admin Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" size={16} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-field pl-10"
                                placeholder="terraknotshere@gmail.com"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                            <label className="text-xs font-medium text-dark">Password</label>
                            <Link href="/forgot-password" className="text-xs text-light hover:text-dark">
                                Forgot password?
                            </Link>
                        </div>
                        <div className="relative">
                            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light" size={16} />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-field pl-10"
                                placeholder="••••••••"
                            />
                        </div>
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
                                <span>Sign In</span>
                                <ArrowRight size={15} />
                            </>
                        )}
                    </button>
                </form>

                <div className="pt-4 border-t border-black/[0.06] text-center">
                    <Link href="/" className="text-xs text-light hover:text-dark">
                        Back to Storefront
                    </Link>
                </div>
            </div>
        </div>
    );
}
