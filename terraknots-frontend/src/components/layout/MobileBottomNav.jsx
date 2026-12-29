'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Home, ShoppingBag, Heart, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

const navItems = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Shop', href: '/shop', icon: ShoppingBag },
    { name: 'Wishlist', href: '/wishlist', icon: Heart },
    { name: 'Account', href: '/account', icon: User },
];

export default function MobileBottomNav() {
    const pathname = usePathname();
    const { cartCount } = useCart();
    const { isAuthenticated } = useAuth();

    if (pathname?.startsWith('/admin')) return null;

    const getHref = (item) => {
        if (item.name === 'Account') return isAuthenticated ? '/account' : '/login';
        return item.href;
    };

    const isActive = (href) => {
        if (href === '/') return pathname === '/';
        return pathname?.startsWith(href);
    };

    return (
        <div
            className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-t border-black/[0.06]"
            style={{ paddingBottom: 'env(safe-area-inset-bottom, 0)' }}
        >
            <div className="flex justify-around items-center px-2 py-1.5">
                {navItems.map((item) => {
                    const href = getHref(item);
                    const active = isActive(item.href);
                    const showBadge = item.name === 'Shop' && cartCount > 0;

                    return (
                        <Link
                            key={item.name}
                            href={href}
                            className="flex flex-col items-center gap-0.5 min-w-[56px] py-1 relative"
                        >
                            <div className="relative p-1.5">
                                <item.icon
                                    size={19}
                                    className={active ? 'text-dark' : 'text-light'}
                                    strokeWidth={active ? 2.2 : 1.75}
                                />
                                {showBadge && (
                                    <span className="absolute top-0 right-0 w-4 h-4 bg-dark text-white text-[9px] font-medium rounded-full flex items-center justify-center">
                                        {cartCount > 9 ? '9+' : cartCount}
                                    </span>
                                )}
                            </div>
                            <span className={`text-[10px] font-medium ${active ? 'text-dark' : 'text-light'}`}>
                                {item.name}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
