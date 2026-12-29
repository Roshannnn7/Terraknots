'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, Box } from 'lucide-react';
import Link from 'next/link';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductGallery from '@/components/product/ProductGallery';
import ProductInfo from '@/components/product/ProductInfo';
import Reviews from '@/components/product/Reviews';
import ProductCard from '@/components/common/ProductCard';
import api from '@/lib/api';

export default function ProductDetailPage() {
    const { slug } = useParams();
    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProductData = async () => {
            setLoading(true);
            try {
                const { data } = await api.get(`/products/${slug}`);
                setProduct(data.product);

                if (data.product?._id) {
                    const { data: relatedData } = await api.get(`/products/${data.product._id}/related`);
                    setRelatedProducts(relatedData.products || []);
                }
            } catch (error) {
                console.error('Error fetching product details:', error);
                setProduct(null);
            } finally {
                setLoading(false);
            }
        };
        if (slug) fetchProductData();
        window.scrollTo(0, 0);
    }, [slug]);

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <AnnouncementBar />
                <Navbar />
                <div className="container py-12 flex-1">
                    <div className="w-24 h-5 skeleton mb-8" />
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        <div className="lg:col-span-7 aspect-[4/5] skeleton rounded-2xl" />
                        <div className="lg:col-span-5 space-y-5">
                            <div className="h-4 w-1/4 skeleton" />
                            <div className="h-9 w-3/4 skeleton" />
                            <div className="h-8 w-1/3 skeleton" />
                            <div className="h-28 skeleton" />
                            <div className="h-12 skeleton rounded-full" />
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <AnnouncementBar />
                <Navbar />
                <div className="flex-1 flex flex-col items-center justify-center space-y-4 text-center px-4 py-20">
                    <div className="w-14 h-14 bg-white rounded-full border border-black/[0.06] flex items-center justify-center text-light">
                        <Box size={24} />
                    </div>
                    <h1 className="text-2xl font-semibold text-dark">Product not found</h1>
                    <p className="text-sm text-light">This item may have been removed or is no longer available.</p>
                    <Link href="/shop" className="btn-primary text-sm px-6 py-2.5">
                        Back to Shop
                    </Link>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <AnnouncementBar />
            <Navbar />

            <main className="flex-1">
                <div className="container py-6">
                    <Link
                        href="/shop"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-light hover:text-dark transition-colors"
                    >
                        <ArrowLeft size={14} />
                        Back to Shop
                    </Link>
                </div>

                <div className="container pb-16 space-y-16">
                    {/* Top Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                        <div className="lg:col-span-7">
                            <ProductGallery images={product.images || []} />
                        </div>
                        <div className="lg:col-span-5">
                            <ProductInfo product={product} />
                        </div>
                    </div>

                    {/* Details */}
                    <div className="max-w-4xl mx-auto pt-12 border-t border-black/[0.06] space-y-8">
                        <div className="space-y-3">
                            <span className="section-label">Details</span>
                            <h2 className="text-2xl font-semibold text-dark">About this piece</h2>
                            <p className="text-sm md:text-base text-light leading-relaxed">
                                {product.fullDescription || product.shortDescription || product.description}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="bg-white p-6 rounded-2xl border border-black/[0.06]">
                                <h3 className="text-sm font-semibold text-dark mb-3">Specifications</h3>
                                <ul className="text-sm space-y-2 text-light">
                                    <li>• 100% handmade in small batches</li>
                                    <li>• Category: {product.category}</li>
                                    {product.tags?.map((tag) => (
                                        <li key={tag} className="capitalize">• {tag}</li>
                                    ))}
                                </ul>
                            </div>

                            <div className="bg-white p-6 rounded-2xl border border-black/[0.06]">
                                <h3 className="text-sm font-semibold text-dark mb-3">Care Instructions</h3>
                                <p className="text-sm leading-relaxed text-light">
                                    {product.careInstructions ||
                                        'Handle gently to preserve handmade details. Keep away from prolonged direct heat and harsh moisture.'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Reviews */}
                    <div className="pt-12 border-t border-black/[0.06]">
                        <Reviews productId={product._id} />
                    </div>
                </div>

                {/* Related */}
                {relatedProducts.length > 0 && (
                    <section className="bg-white py-16 border-t border-black/[0.06]">
                        <div className="container">
                            <div className="mb-8">
                                <span className="section-label">More</span>
                                <h2 className="text-2xl font-semibold text-dark">You might also like</h2>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                                {relatedProducts.map((prod) => (
                                    <ProductCard key={prod._id} product={prod} />
                                ))}
                            </div>
                        </div>
                    </section>
                )}
            </main>

            <Footer />
        </div>
    );
}
