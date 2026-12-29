'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Cookies from 'js-cookie';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminTopbar from '@/components/admin/AdminTopbar';
import ErrorBoundary from '@/components/ErrorBoundary';
import { toast } from 'react-toastify';
import api from '@/lib/api';

function AdminLoader() {
    return (
        <div className="h-screen w-full flex items-center justify-center bg-background">
            <div className="w-8 h-8 border-2 border-dark border-t-transparent rounded-full animate-spin" />
        </div>
    );
}

export default function AdminLayout({ children }) {
    const router = useRouter();
    const pathname = usePathname();
    const [loading, setLoading] = useState(true);
    const [authorized, setAuthorized] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const isLoginPage = pathname === '/admin/login';

    useEffect(() => {
        if (isLoginPage) {
            setLoading(false);
            return;
        }

        const checkAuth = async () => {
            try {
                const token =
                    Cookies.get('token') ||
                    localStorage.getItem('adminToken') ||
                    localStorage.getItem('token');

                if (!token) {
                    router.replace('/admin/login');
                    return;
                }

                // Keep cookie and localStorage synced so both api and apiClient work
                if (!localStorage.getItem('token')) {
                    localStorage.setItem('token', token);
                }
                if (!Cookies.get('token')) {
                    Cookies.set('token', token, { expires: 30 });
                }

                const { data } = await api.get('/auth/me');
                if (data?.user?.role !== 'admin') {
                    toast.error('Admin access required');
                    router.replace('/');
                    return;
                }

                setAuthorized(true);
            } catch {
                Cookies.remove('token');
                localStorage.removeItem('token');
                localStorage.removeItem('adminToken');
                router.replace('/admin/login');
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, [router, isLoginPage]);

    if (loading) {
        return <AdminLoader />;
    }

    if (isLoginPage) {
        return <>{children}</>;
    }

    if (!authorized) return null;

    return (
        <ErrorBoundary>
            <div className="flex min-h-screen bg-[#F5F5F7]">
                <AdminSidebar
                    mobileOpen={mobileMenuOpen}
                    onClose={() => setMobileMenuOpen(false)}
                />
                <div className="flex-1 flex flex-col min-w-0">
                    <AdminTopbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
                    <main className="p-4 sm:p-6 lg:p-8 flex-1">
                        {children}
                    </main>
                </div>
            </div>
        </ErrorBoundary>
    );
}
