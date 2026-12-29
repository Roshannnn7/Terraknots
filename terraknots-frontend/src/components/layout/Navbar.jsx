'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { ShoppingBag, Heart, User, Search, Menu, X, LogOut, Package, Settings } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';
import CartDrawer from '@/components/cart/CartDrawer';
import api from '@/lib/api';

const navLinks = [
    { label: 'Shop', href: '/shop' },
    { label: 'Custom Orders', href: '/custom-orders' },
    { label: 'Track Order', href: '/track-order' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
];

export default function Navbar() {
    const pathname = usePathname();
    const { cartCount } = useCart();
    const { wishlistCount } = useWishlist();
    const { user, isAuthenticated, logout } = useAuth();
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [announcementActive, setAnnouncementActive] = useState(true);

    useEffect(() => {
        const dismissed = sessionStorage.getItem('announcementDismissed');
        if (dismissed) setAnnouncementActive(false);

        const onDismiss = () => setAnnouncementActive(false);
        window.addEventListener('terraknots:announcement-dismissed', onDismiss);

        const fetchSettings = async () => {
            try {
                const { data } = await api.get('/settings');
                const settings = data?.settings;
                const active = settings?.announcementBar?.active ?? settings?.announcementActive;
                if (active === false) {
                    setAnnouncementActive(false);
                }
            } catch {}
        };
        fetchSettings();

        return () => window.removeEventListener('terraknots:announcement-dismissed', onDismiss);
    }, []);

    const { scrollY } = useScroll();
    useMotionValueEvent(scrollY, 'change', (latest) => {
        setScrolled(latest > 12);
    });

    const isActive = (href) => {
        if (href === '/') return pathname === '/';
        return pathname?.startsWith(href);
    };

    return (
        <>
            <header
                className="fixed left-0 right-0 z-40 transition-all duration-200 border-b"
                style={{
                    top: announcementActive ? '36px' : '0px',
                    backgroundColor: scrolled ? 'rgba(255, 255, 255, 0.88)' : 'rgba(251, 251, 251, 0.82)',
                    backdropFilter: 'saturate(180%) blur(20px)',
                    WebkitBackdropFilter: 'saturate(180%) blur(20px)',
                    borderColor: 'rgba(0, 0, 0, 0.06)',
                }}
            >
                <div className="container">
                    <div className="flex items-center justify-between h-14 md:h-16">
                        {/* Brand */}
                        <Link href="/" className="flex items-center gap-2.5 shrink-0">
                            <div className="relative w-7 h-7 rounded-lg overflow-hidden">
                                <Image
                                    src="/images/logo.png"
                                    alt="TerraKnots"
                                    fill
                                    className="object-contain"
                                    priority
                                />
                            </div>
                            <span className="font-semibold text-[17px] tracking-tight text-dark">
                                TerraKnots
                            </span>
                        </Link>

                        {/* Desktop Nav */}
                        <nav className="hidden lg:flex items-center gap-8">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`text-[13px] font-medium transition-colors ${
                                        isActive(link.href)
                                            ? 'text-dark'
                                            : 'text-light hover:text-dark'
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </nav>

                        {/* Actions */}
                        <div className="flex items-center gap-1">
                            <Link
                                href="/shop"
                                className="hidden md:flex w-9 h-9 rounded-full items-center justify-center text-dark/75 hover:text-dark hover:bg-black/[0.04] transition-colors"
                                title="Search shop"
                                aria-label="Search shop"
                            >
                                <Search size={18} strokeWidth={1.75} />
                            </Link>

                            <Link
                                href="/wishlist"
                                className="hidden md:flex relative w-9 h-9 rounded-full items-center justify-center text-dark/75 hover:text-dark hover:bg-black/[0.04] transition-colors"
                                title="Wishlist"
                                aria-label="Wishlist"
                            >
                                <Heart size={18} strokeWidth={1.75} />
                                {wishlistCount > 0 && (
                                    <span className="absolute top-1 right-1 w-4 h-4 bg-dark text-white text-[10px] font-medium rounded-full flex items-center justify-center">
                                        {wishlistCount}
                                    </span>
                                )}
                            </Link>

                            <button
                                onClick={() => setCartOpen(true)}
                                className="relative w-9 h-9 rounded-full flex items-center justify-center text-dark/75 hover:text-dark hover:bg-black/[0.04] transition-colors"
                                title="Bag"
                                aria-label="Shopping bag"
                            >
                                <ShoppingBag size={18} strokeWidth={1.75} />
                                {cartCount > 0 && (
                                    <span className="absolute top-1 right-1 w-4 h-4 bg-dark text-white text-[10px] font-medium rounded-full flex items-center justify-center">
                                        {cartCount > 9 ? '9+' : cartCount}
                                    </span>
                                )}
                            </button>

                            {/* User Menu */}
                            <div className="hidden md:block relative">
                                <button
                                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                                    className="flex items-center gap-1.5 h-9 px-2.5 rounded-full text-dark/75 hover:text-dark hover:bg-black/[0.04] transition-colors text-[13px] font-medium"
                                    aria-label="Account menu"
                                >
                                    <User size={18} strokeWidth={1.75} />
                                    {isAuthenticated && user?.name && (
                                        <span className="max-w-[90px] truncate hidden xl:inline">
                                            {user.name.split(' ')[0]}
                                        </span>
                                    )}
                                </button>

                                <AnimatePresence>
                                    {userMenuOpen && (
                                        <>
                                            <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                                            <motion.div
                                                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                                                transition={{ duration: 0.15 }}
                                                className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-card-hover z-20 overflow-hidden border border-black/[0.08]"
                                            >
                                                {isAuthenticated ? (
                                                    <>
                                                        <div className="px-4 py-3 border-b border-black/[0.06]">
                                                            <p className="text-xs font-semibold text-dark truncate">{user?.name}</p>
                                                            <p className="text-xs text-light truncate">{user?.email}</p>
                                                        </div>
                                                        <div className="py-1">
                                                            <Link
                                                                href="/account"
                                                                className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-dark hover:bg-off-white transition-colors"
                                                                onClick={() => setUserMenuOpen(false)}
                                                            >
                                                                <User size={14} />
                                                                My Account
                                                            </Link>
                                                            <Link
                                                                href="/account/orders"
                                                                className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-dark hover:bg-off-white transition-colors"
                                                                onClick={() => setUserMenuOpen(false)}
                                                            >
                                                                <Package size={14} />
                                                                My Orders
                                                            </Link>
                                                            {user?.role === 'admin' && (
                                                                <Link
                                                                    href="/admin"
                                                                    className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-primary font-medium hover:bg-off-white transition-colors"
                                                                    onClick={() => setUserMenuOpen(false)}
                                                                >
                                                                    <Settings size={14} />
                                                                    Admin Panel
                                                                </Link>
                                                            )}
                                                            <button
                                                                onClick={() => {
                                                                    logout();
                                                                    setUserMenuOpen(false);
                                                                }}
                                                                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-error hover:bg-red-50 transition-colors"
                                                            >
                                                                <LogOut size={14} />
                                                                Sign Out
                                                            </button>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="p-3 space-y-2">
                                                        <Link
                                                            href="/login"
                                                            className="block btn-primary text-center text-[13px] py-2"
                                                            onClick={() => setUserMenuOpen(false)}
                                                        >
                                                            Sign In
                                                        </Link>
                                                        <Link
                                                            href="/register"
                                                            className="block btn-secondary text-center text-[13px] py-2"
                                                            onClick={() => setUserMenuOpen(false)}
                                                        >
                                                            Create Account
                                                        </Link>
                                                    </div>
                                                )}
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Mobile menu button */}
                            <button
                                onClick={() => setMobileOpen(true)}
                                className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center text-dark hover:bg-black/[0.04] transition-colors ml-1"
                                aria-label="Open menu"
                            >
                                <Menu size={19} strokeWidth={1.75} />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile Drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setMobileOpen(false)}
                            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                            className="fixed right-0 top-0 bottom-0 w-72 bg-white z-50 flex flex-col border-l border-black/[0.06]"
                        >
                            <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.06]">
                                <span className="font-semibold text-base text-dark">Menu</span>
                                <button
                                    onClick={() => setMobileOpen(false)}
                                    className="w-8 h-8 rounded-full bg-off-white flex items-center justify-center text-dark"
                                    aria-label="Close menu"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            <nav className="flex-1 p-4 space-y-1">
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                                            isActive(link.href)
                                                ? 'bg-off-white text-dark'
                                                : 'text-light hover:text-dark hover:bg-off-white/60'
                                        }`}
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </nav>

                            <div className="p-4 border-t border-black/[0.06] space-y-2">
                                {isAuthenticated ? (
                                    <>
                                        <Link
                                            href="/account"
                                            onClick={() => setMobileOpen(false)}
                                            className="btn-primary w-full text-center text-sm py-2.5"
                                        >
                                            My Account
                                        </Link>
                                        <button
                                            onClick={() => {
                                                logout();
                                                setMobileOpen(false);
                                            }}
                                            className="btn-secondary w-full text-sm py-2.5 text-error"
                                        >
                                            Sign Out
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            href="/login"
                                            onClick={() => setMobileOpen(false)}
                                            className="btn-primary w-full text-center text-sm py-2.5"
                                        >
                                            Sign In
                                        </Link>
                                        <Link
                                            href="/register"
                                            onClick={() => setMobileOpen(false)}
                                            className="btn-secondary w-full text-center text-sm py-2.5"
                                        >
                                            Create Account
                                        </Link>
                                    </>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <CartDrawer isOpen={cartOpen} toggleCart={() => setCartOpen(false)} />

            <div className="h-14 md:h-16" />
        </>
    );
}
