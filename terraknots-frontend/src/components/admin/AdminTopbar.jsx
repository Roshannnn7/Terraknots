'use client';

import { Bell, Globe, Package, AlertCircle, MessageCircle, Menu, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import api from '@/lib/api';

export default function AdminTopbar({ onOpenMobileMenu }) {
    const router = useRouter();
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = async () => {
        try {
            const { data } = await api.get('/notifications');
            const list = data?.notifications || [];
            setNotifications(list);
            setUnreadCount(list.filter((n) => !n.isRead).length);
        } catch {}
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleNotificationClick = async (n) => {
        if (!n.isRead) {
            try {
                await api.put(`/notifications/${n._id}/read`);
                fetchNotifications();
            } catch {}
        }
        setShowNotifications(false);
        if (n.link) router.push(n.link);
    };

    const markAllRead = async () => {
        try {
            await api.put('/notifications/read-all');
            fetchNotifications();
        } catch {}
    };

    const getIcon = (type) => {
        switch (type) {
            case 'order':
                return <Package className="text-dark" size={15} />;
            case 'stock':
                return <AlertCircle className="text-error" size={15} />;
            case 'message':
                return <MessageCircle className="text-primary" size={15} />;
            default:
                return <Bell className="text-light" size={15} />;
        }
    };

    return (
        <header className="h-16 bg-white/85 backdrop-blur-md border-b border-black/[0.06] flex items-center justify-between px-4 sm:px-6 lg:px-8 sticky top-0 z-40">
            <div className="flex items-center gap-3">
                {onOpenMobileMenu && (
                    <button
                        onClick={onOpenMobileMenu}
                        className="lg:hidden w-9 h-9 rounded-xl bg-off-white flex items-center justify-center text-dark"
                        aria-label="Open navigation"
                    >
                        <Menu size={18} />
                    </button>
                )}
                <span className="text-sm font-medium text-light hidden sm:inline">
                    Store Management
                </span>
            </div>

            <div className="flex items-center gap-2.5">
                <Link
                    href="/admin/products/new"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-dark text-white text-xs font-medium hover:bg-black transition-colors"
                >
                    <Plus size={14} />
                    <span className="hidden sm:inline">Add Product</span>
                </Link>

                <Link
                    href="/"
                    target="_blank"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-black/10 text-xs font-medium text-dark hover:bg-off-white transition-colors"
                >
                    <Globe size={14} />
                    <span className="hidden sm:inline">View Store</span>
                </Link>

                <div className="relative">
                    <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className={`relative w-9 h-9 rounded-full flex items-center justify-center border border-black/10 transition-colors ${
                            showNotifications ? 'bg-dark text-white' : 'bg-white text-dark hover:bg-off-white'
                        }`}
                        aria-label="Notifications"
                    >
                        <Bell size={16} />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-error text-white text-[10px] font-medium rounded-full flex items-center justify-center">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>

                    {showNotifications && (
                        <>
                            <div
                                className="fixed inset-0 z-10"
                                onClick={() => setShowNotifications(false)}
                            />
                            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-card-hover border border-black/[0.08] overflow-hidden z-20">
                                <div className="px-4 py-3 border-b border-black/[0.06] flex items-center justify-between bg-off-white/60">
                                    <span className="text-xs font-semibold text-dark">Notifications</span>
                                    {unreadCount > 0 && (
                                        <button
                                            onClick={markAllRead}
                                            className="text-[11px] font-medium text-dark hover:underline"
                                        >
                                            Mark all read
                                        </button>
                                    )}
                                </div>
                                <div className="max-h-80 overflow-y-auto">
                                    {notifications.length > 0 ? (
                                        notifications.map((n) => (
                                            <button
                                                key={n._id}
                                                onClick={() => handleNotificationClick(n)}
                                                className={`w-full text-left px-4 py-3 flex items-start gap-3 border-b border-black/[0.04] hover:bg-off-white/70 transition-colors ${
                                                    !n.isRead ? 'bg-off-white/40' : ''
                                                }`}
                                            >
                                                <div className="w-8 h-8 rounded-lg bg-white border border-black/[0.06] flex items-center justify-center shrink-0">
                                                    {getIcon(n.type)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className={`text-xs truncate ${!n.isRead ? 'font-semibold text-dark' : 'text-light'}`}>
                                                        {n.title}
                                                    </p>
                                                    <p className="text-[11px] text-light line-clamp-2 mt-0.5">
                                                        {n.message}
                                                    </p>
                                                </div>
                                            </button>
                                        ))
                                    ) : (
                                        <div className="p-6 text-center text-xs text-light">
                                            No notifications yet
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
