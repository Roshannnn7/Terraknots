'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Star, MessageSquare, CheckCircle2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-toastify';

export default function Reviews({ productId }) {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
    const [submitting, setSubmitting] = useState(false);
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const { data } = await api.get(`/reviews/product/${productId}`);
                setReviews(data.reviews || []);
            } catch {
                setReviews([]);
            } finally {
                setLoading(false);
            }
        };
        if (productId) fetchReviews();
    }, [productId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!newReview.comment.trim()) return;

        setSubmitting(true);
        try {
            const { data } = await api.post('/reviews', {
                product: productId,
                ...newReview,
            });
            toast.success(data.message);
            setNewReview({ rating: 5, comment: '' });
            setShowForm(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error submitting review');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-semibold text-dark">Customer Reviews</h2>
                    <p className="text-sm text-light mt-0.5">Verified feedback from TerraKnots customers.</p>
                </div>

                {isAuthenticated ? (
                    <button onClick={() => setShowForm(!showForm)} className="btn-secondary text-xs px-5 py-2.5">
                        {showForm ? 'Cancel' : 'Write a Review'}
                    </button>
                ) : (
                    <Link href="/login" className="text-xs font-medium text-dark underline underline-offset-4">
                        Sign in to write a review
                    </Link>
                )}
            </div>

            {showForm && (
                <form
                    onSubmit={handleSubmit}
                    className="bg-white p-6 rounded-2xl border border-black/[0.06] shadow-card space-y-4"
                >
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-dark block">Rating</label>
                        <div className="flex gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setNewReview({ ...newReview, rating: star })}
                                >
                                    <Star
                                        size={22}
                                        fill={newReview.rating >= star ? '#1D1D1F' : 'none'}
                                        className={newReview.rating >= star ? 'text-dark' : 'text-black/20'}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-dark block">Comment</label>
                        <textarea
                            placeholder="Share your thoughts about this piece..."
                            rows={3}
                            value={newReview.comment}
                            onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                            className="input-field resize-none"
                        />
                    </div>

                    <button type="submit" disabled={submitting} className="btn-primary text-xs px-6 py-2.5">
                        {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                </form>
            )}

            {loading ? (
                <div className="h-24 skeleton rounded-2xl" />
            ) : reviews.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {reviews.map((review) => (
                        <div
                            key={review._id}
                            className="bg-white p-6 rounded-2xl border border-black/[0.06] shadow-card space-y-3"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-full bg-off-white flex items-center justify-center text-dark font-semibold text-xs">
                                        {review.userName?.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-dark flex items-center gap-1">
                                            {review.userName}
                                            <CheckCircle2 size={12} className="text-success" />
                                        </p>
                                        <span className="text-[11px] text-light">{formatDate(review.createdAt)}</span>
                                    </div>
                                </div>
                                <div className="flex gap-0.5 text-dark">
                                    {[...Array(review.rating)].map((_, i) => (
                                        <Star key={i} size={12} fill="currentColor" />
                                    ))}
                                </div>
                            </div>
                            <p className="text-sm text-light leading-relaxed">“{review.comment}”</p>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white p-10 rounded-2xl border border-black/[0.06] text-center space-y-2">
                    <MessageSquare size={22} className="mx-auto text-light" />
                    <p className="text-sm font-medium text-dark">No reviews yet</p>
                    <p className="text-xs text-light">Be the first to share feedback on this piece.</p>
                </div>
            )}
        </div>
    );
}
