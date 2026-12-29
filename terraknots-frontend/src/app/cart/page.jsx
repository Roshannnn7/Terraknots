'use client';

import Link from 'next/link';
import Image from 'next/image';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CartPage() {
    const { cart, updateQuantity, removeFromCart, cartTotal, loading } = useCart();

    if (loading) {
        return (
            <>
                <AnnouncementBar />
                <Navbar />
                <main className="min-h-screen bg-background py-14">
                    <div className="container max-w-5xl space-y-4">
                        <div className="h-10 w-48 skeleton" />
                        <div className="h-64 skeleton rounded-2xl" />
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
                <div className="container max-w-5xl">
                    <div className="mb-8 pb-4 border-b border-black/[0.06]">
                        <h1 className="text-3xl font-semibold text-dark tracking-tight">Shopping Bag</h1>
                        <p className="text-sm text-light mt-1">
                            Review your items before proceeding to checkout.
                        </p>
                    </div>

                    {cart.length > 0 ? (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                            {/* Cart Items */}
                            <div className="lg:col-span-2 space-y-3">
                                {cart.map((item) => {
                                    const product = item?.product;
                                    if (!product) return null;
                                    const unitPrice =
                                        product.salePrice && product.salePrice < product.price
                                            ? product.salePrice
                                            : product.price;

                                    return (
                                        <div
                                            key={product._id}
                                            className="bg-white p-4 sm:p-5 rounded-2xl border border-black/[0.06] shadow-card flex items-center gap-4"
                                        >
                                            <Link
                                                href={`/product/${product.slug || product._id}`}
                                                className="relative w-20 h-24 rounded-xl overflow-hidden bg-off-white shrink-0"
                                            >
                                                <Image
                                                    src={product.images?.[0] || '/images/logo.png'}
                                                    alt={product.name}
                                                    fill
                                                    className="object-cover"
                                                />
                                            </Link>

                                            <div className="flex-1 min-w-0 space-y-1">
                                                <p className="text-[11px] uppercase tracking-wider text-light">
                                                    {product.category}
                                                </p>
                                                <Link
                                                    href={`/product/${product.slug || product._id}`}
                                                    className="text-base font-medium text-dark hover:underline block truncate"
                                                >
                                                    {product.name}
                                                </Link>
                                                <p className="text-xs text-light">
                                                    {formatPrice(unitPrice)} each
                                                </p>

                                                <div className="flex items-center gap-3 pt-2">
                                                    <div className="flex items-center gap-2 bg-off-white rounded-full px-2.5 py-1 border border-black/[0.06]">
                                                        <button
                                                            onClick={() => updateQuantity(product._id, item.quantity - 1)}
                                                            className="p-0.5 text-light hover:text-dark"
                                                            aria-label="Decrease quantity"
                                                        >
                                                            <Minus size={14} />
                                                        </button>
                                                        <span className="text-xs font-semibold w-5 text-center text-dark">
                                                            {item.quantity}
                                                        </span>
                                                        <button
                                                            onClick={() => updateQuantity(product._id, item.quantity + 1)}
                                                            className="p-0.5 text-light hover:text-dark"
                                                            aria-label="Increase quantity"
                                                        >
                                                            <Plus size={14} />
                                                        </button>
                                                    </div>

                                                    <button
                                                        onClick={() => removeFromCart(product._id)}
                                                        className="text-xs text-light hover:text-error inline-flex items-center gap-1 transition-colors"
                                                    >
                                                        <Trash2 size={13} />
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="text-right shrink-0">
                                                <p className="text-base font-semibold text-dark">
                                                    {formatPrice(unitPrice * item.quantity)}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}

                                <div className="pt-2">
                                    <Link
                                        href="/shop"
                                        className="text-sm font-medium text-dark hover:underline"
                                    >
                                        ← Continue shopping
                                    </Link>
                                </div>
                            </div>

                            {/* Order Summary */}
                            <aside className="bg-white p-6 rounded-2xl border border-black/[0.06] shadow-card space-y-5 sticky top-24">
                                <h2 className="text-lg font-semibold text-dark">Summary</h2>

                                <div className="space-y-3 text-sm pb-4 border-b border-black/[0.06]">
                                    <div className="flex justify-between">
                                        <span className="text-light">Subtotal</span>
                                        <span className="text-dark font-medium">{formatPrice(cartTotal)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-light">Shipping</span>
                                        <span className="text-dark font-medium">
                                            {cartTotal >= 499 ? 'Free' : 'Calculated at checkout'}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium text-dark">Estimated Total</span>
                                    <span className="text-xl font-semibold text-dark">{formatPrice(cartTotal)}</span>
                                </div>

                                <Link
                                    href="/checkout"
                                    className="btn-primary w-full py-3.5 text-sm flex items-center justify-center gap-2"
                                >
                                    <span>Proceed to Checkout</span>
                                    <ArrowRight size={16} />
                                </Link>

                                <p className="text-[11px] text-light text-center">
                                    Available payment methods: UPI &amp; Cash on Delivery
                                </p>
                            </aside>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl border border-black/[0.06] p-12 md:p-16 text-center space-y-5 max-w-xl mx-auto">
                            <div className="w-14 h-14 bg-off-white rounded-full flex items-center justify-center mx-auto text-light">
                                <ShoppingBag size={24} />
                            </div>
                            <div className="space-y-1.5">
                                <h2 className="text-xl font-semibold text-dark">Your bag is empty</h2>
                                <p className="text-sm text-light">
                                    Explore our handmade crochet, resin, and clay pieces to get started.
                                </p>
                            </div>
                            <Link href="/shop" className="btn-primary inline-flex px-7 py-3 text-sm">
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
