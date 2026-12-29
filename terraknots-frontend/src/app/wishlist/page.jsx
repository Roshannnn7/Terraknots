'use client';

import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCard from '@/components/common/ProductCard';
import { useWishlist } from '@/context/WishlistContext';
import { Heart } from 'lucide-react';
import Link from 'next/link';

export default function WishlistPage() {
    const { wishlist, loading } = useWishlist();

    if (loading) {
        return (
            <>
                <AnnouncementBar />
                <Navbar />
                <main className="min-h-[70vh] bg-background py-14 container">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="aspect-[4/5] skeleton rounded-2xl" />
                        ))}
                    </div>
                </main>
                <Footer />
            </>
        );
    }

    return (
        <>
            <AnnouncementBar />
            <Navbar />

            <main className="py-12 md:py-16 bg-background min-h-[calc(100vh-140px)]">
                <div className="container">
                    <div className="mb-8 pb-4 border-b border-black/[0.06]">
                        <h1 className="text-3xl font-semibold text-dark tracking-tight">Saved Items</h1>
                        <p className="text-sm text-light mt-1">Pieces you’ve bookmarked for later.</p>
                    </div>

                    {wishlist.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                            {wishlist.map((product) => (
                                <ProductCard key={product._id} product={product} />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl border border-black/[0.06] p-12 text-center space-y-4 max-w-lg mx-auto">
                            <div className="w-12 h-12 rounded-full bg-off-white flex items-center justify-center mx-auto text-light">
                                <Heart size={22} />
                            </div>
                            <h2 className="text-lg font-semibold text-dark">No saved items</h2>
                            <p className="text-sm text-light">Tap the heart icon on any product to save it here.</p>
                            <Link href="/shop" className="btn-primary inline-flex px-6 py-2.5 text-sm">
                                Browse Shop
                            </Link>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </>
    );
}
