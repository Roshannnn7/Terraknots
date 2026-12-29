'use client';

import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

export default function ScrollToTop() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        let ticking = false;
        const onScroll = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    setVisible(window.scrollY > 400);
                    ticking = false;
                });
                ticking = true;
            }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    if (!visible) return null;

    return (
        <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-20 right-16 md:bottom-6 md:right-20 z-40 w-11 h-11 rounded-full bg-white border border-black/10 text-dark shadow-card-hover flex items-center justify-center hover:scale-105 transition-transform"
            aria-label="Back to top"
            title="Back to top"
        >
            <ArrowUp size={17} strokeWidth={1.8} />
        </button>
    );
}
