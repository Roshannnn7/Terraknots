'use client';

import { useState } from 'react';
import api from '@/lib/api';

export default function NewsletterCTA() {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState('idle');
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !email.includes('@')) {
            setMessage('Please enter a valid email address.');
            setStatus('error');
            return;
        }
        setStatus('loading');
        setMessage('');
        try {
            await api.post('/newsletter/subscribe', { email });
            setStatus('success');
            setEmail('');
        } catch (err) {
            setStatus('error');
            setMessage(err.response?.data?.message || 'Unable to subscribe right now. Please try again.');
        }
    };

    return (
        <section id="newsletter" className="section bg-background">
            <div className="container-narrow text-center space-y-6">
                <div className="space-y-2">
                    <span className="section-label">Updates</span>
                    <h2 className="section-title">New releases &amp; restocks</h2>
                    <p className="text-sm md:text-base text-light max-w-md mx-auto">
                        Occasional notes when small-batch drops go live. No spam.
                    </p>
                </div>

                {status === 'success' ? (
                    <div className="inline-block bg-white border border-black/[0.08] rounded-2xl px-6 py-4">
                        <p className="text-sm font-medium text-dark">You’re subscribed.</p>
                        <p className="text-xs text-light mt-0.5">Thanks for joining TerraKnots updates.</p>
                    </div>
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto"
                    >
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            className="input-field flex-1 rounded-full px-5 py-3 text-sm"
                        />
                        <button
                            type="submit"
                            disabled={status === 'loading'}
                            className="btn-primary px-6 py-3 text-sm whitespace-nowrap"
                        >
                            {status === 'loading' ? 'Joining...' : 'Subscribe'}
                        </button>
                    </form>
                )}

                {status === 'error' && message && (
                    <p className="text-xs text-error">{message}</p>
                )}
            </div>
        </section>
    );
}
