'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '@/lib/api';

export default function AnnouncementBar() {
    const [visible, setVisible] = useState(true);
    const [text, setText] = useState('Free shipping on orders above ₹499 · Handcrafted in small batches');

    useEffect(() => {
        const dismissed = sessionStorage.getItem('announcementDismissed');
        if (dismissed) {
            setVisible(false);
            return;
        }

        const fetchSettings = async () => {
            try {
                const { data } = await api.get('/settings');
                const settings = data?.settings;
                if (settings) {
                    const isActive = settings.announcementBar?.active ?? settings.announcementActive ?? true;
                    if (isActive === false) {
                        setVisible(false);
                    }
                    const customText = settings.announcementBar?.text || settings.announcementText;
                    if (customText) {
                        setText(customText.replace(/[✨🧶💛🎁🌿📦]/g, '').trim());
                    }
                }
            } catch {}
        };
        fetchSettings();
    }, []);

    const dismiss = () => {
        setVisible(false);
        sessionStorage.setItem('announcementDismissed', 'true');
        window.dispatchEvent(new Event('terraknots:announcement-dismissed'));
    };

    if (!visible) return null;

    return (
        <div className="relative h-9 bg-dark text-off-white flex items-center justify-center px-10 z-50 border-b border-white/10">
            <p className="text-[12px] font-normal tracking-tight text-off-white/90 truncate">
                {text}
            </p>
            <button
                onClick={dismiss}
                aria-label="Dismiss announcement"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors p-1"
            >
                <X size={14} />
            </button>
        </div>
    );
}
