'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ScrollToTop from '@/components/ui/ScrollToTop';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
import BackendWarmer from '@/components/BackendWarmer';

const inter = Inter({
    subsets: ['latin'],
    weight: ['300', '400', '500', '600', '700'],
    variable: '--font-inter',
    display: 'swap',
});

export default function RootLayout({ children }) {
    const pathname = usePathname();
    const isAdmin = pathname?.startsWith('/admin');

    useEffect(() => {
        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) {
            document.documentElement.classList.add('reduce-motion');
        }
    }, []);

    return (
        <html lang="en" className={inter.variable}>
            <head>
                <title>TerraKnots — Handcrafted Crochet, Resin &amp; Clay</title>
                <link rel="icon" href="/images/logo.png" />
            </head>
            <body className="font-body bg-background text-dark antialiased selection:bg-dark selection:text-white">
                <BackendWarmer />
                <AuthProvider>
                    <CartProvider>
                        <WishlistProvider>
                            <main className="min-h-screen flex flex-col pb-16 md:pb-0">
                                {children}
                            </main>
                            <MobileBottomNav />
                            <ScrollToTop />
                            {!isAdmin && <WhatsAppButton />}
                            <ToastContainer
                                position="bottom-right"
                                autoClose={2800}
                                hideProgressBar
                                newestOnTop
                                closeOnClick
                                pauseOnHover
                                theme="light"
                            />
                        </WishlistProvider>
                    </CartProvider>
                </AuthProvider>
            </body>
        </html>
    );
}
