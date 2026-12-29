'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Cookies from 'js-cookie';
import {
    LayoutDashboard,
    Package,
    Tag,
    ShoppingBag,
    Users,
    Star,
    MessageSquare,
    PenTool,
    Ticket,
    Mail,
    Settings,
    Image as ImageIcon,
    LogOut,
    X,
} from 'lucide-react';

const menuItems = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Products', href: '/admin/products', icon: Package },
    { name: 'Categories', href: '/admin/categories', icon: Tag },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
    { name: 'Coupons', href: '/admin/coupons', icon: Ticket },
    { name: 'Customers', href: '/admin/customers', icon: Users },
    { name: 'Custom Orders', href: '/admin/custom-orders', icon: PenTool },
    { name: 'Messages', href: '/admin/messages', icon: MessageSquare },
    { name: 'Reviews', href: '/admin/reviews', icon: Star },
    { name: 'Newsletter', href: '/admin/newsletter', icon: Mail },
    { name: 'Media Library', href: '/admin/media', icon: ImageIcon },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminSidebar({ mobileOpen = false, onClose }) {
    const pathname = usePathname();

    const handleLogout = () => {
        Cookies.remove('token');
        Cookies.remove('user');
        localStorage.removeItem('token');
        localStorage.removeItem('adminToken');
        window.location.href = '/admin/login';
    };

    const navContent = (
        <div className="flex flex-col h-full">
            <div className="px-6 py-5 border-b border-black/[0.06] flex items-center justify-between">
                <Link href="/admin/dashboard" onClick={onClose} className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-dark rounded-lg flex items-center justify-center text-white">
                        <Package size={16} />
                    </div>
                    <div>
                        <span className="text-base font-semibold text-dark block leading-none">
                            TerraKnots
                        </span>
                        <span className="text-[10px] text-light uppercase tracking-wider">Admin</span>
                    </div>
                </Link>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="lg:hidden w-8 h-8 rounded-full bg-off-white flex items-center justify-center text-dark"
                        aria-label="Close sidebar"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto no-scrollbar">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onClose}
                            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                                isActive
                                    ? 'bg-dark text-white'
                                    : 'text-light hover:bg-off-white hover:text-dark'
                            }`}
                        >
                            <item.icon size={16} />
                            <span>{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-3 border-t border-black/[0.06]">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-error bg-red-50 rounded-xl font-medium text-xs hover:bg-red-100 transition-colors"
                >
                    <LogOut size={15} />
                    <span>Sign Out</span>
                </button>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden lg:flex w-64 bg-white border-r border-black/[0.06] flex-col h-screen sticky top-0 shrink-0">
                {navContent}
            </aside>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-[70] lg:hidden flex">
                    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
                    <aside className="relative w-64 bg-white h-full z-10 shadow-2xl flex flex-col">
                        {navContent}
                    </aside>
                </div>
            )}
        </>
    );
}
