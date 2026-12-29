'use client';

import { MessageCircle } from 'lucide-react';

const WA_NUMBER = '919035999354';
const WA_MESSAGE = "Hi! I'd like to know more about TerraKnots handmade products.";

export default function WhatsAppButton() {
    const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_MESSAGE)}`;

    return (
        <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            title="Chat on WhatsApp"
            className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 w-11 h-11 rounded-full bg-white border border-black/10 text-dark shadow-card-hover flex items-center justify-center hover:scale-105 transition-transform"
        >
            <MessageCircle size={19} strokeWidth={1.8} />
        </a>
    );
}
