'use client';

import { useState } from 'react';
import { Plus, Minus, Heart, ShoppingBag, Truck, ShieldCheck, RotateCcw, Share2, Star, Check } from 'lucide-react';
import { toast } from 'react-toastify';
import { formatPrice, calculateDiscount, getEffectivePrice, copyToClipboard } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

export default function ProductInfo({ product }) {
    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);
    const [added, setAdded] = useState(false);
    const { addToCart } = useCart();
    const { toggleWishlist, isWishlisted } = useWishlist();

    const isFavorite = isWishlisted(product._id);
    const effectivePrice = getEffectivePrice(product);
    const discount = calculateDiscount(product.price, product.salePrice);
    const isOutOfStock = product.stock <= 0;
    const isLowStock = product.stock > 0 && product.stock <= 5;

    const handleAddToCart = async () => {
        if (isOutOfStock || adding) return;
        setAdding(true);
        try {
            await addToCart(product, quantity);
            setAdded(true);
            toast.success(`${product.name} added to bag`);
            setTimeout(() => setAdded(false), 1800);
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message || 'Could not add item to bag');
        } finally {
            setAdding(false);
        }
    };

    const handleShare = async () => {
        try {
            await navigator.share({
                title: `${product.name} | TerraKnots`,
                url: window.location.href,
            });
        } catch {
            await copyToClipboard(window.location.href);
            toast.success('Link copied');
        }
    };

    return (
        <div className="space-y-6">
            <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="badge-primary">{product.category}</span>
                    {product.isBestseller && <span className="badge-bestseller">Bestseller</span>}
                    {discount > 0 && <span className="badge-sale">Save {discount}%</span>}
                </div>

                <h1 className="text-3xl md:text-4xl font-semibold text-dark tracking-tight leading-tight">
                    {product.name}
                </h1>

                <div className="flex items-center gap-3 text-xs text-light">
                    {product.reviewCount > 0 && (
                        <>
                            <div className="flex items-center gap-1 text-dark font-medium">
                                <Star size={13} className="fill-dark text-dark" />
                                <span>{product.averageRating}</span>
                                <span className="text-light">({product.reviewCount})</span>
                            </div>
                            <span>·</span>
                        </>
                    )}
                    <button
                        onClick={handleShare}
                        className="inline-flex items-center gap-1 text-light hover:text-dark transition-colors"
                    >
                        <Share2 size={13} />
                        Share
                    </button>
                </div>
            </div>

            {/* Price */}
            <div className="pt-4 border-t border-black/[0.06]">
                <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl font-semibold text-dark">
                        {formatPrice(effectivePrice)}
                    </span>
                    {product.salePrice && product.salePrice < product.price && (
                        <span className="text-base text-light line-through">
                            {formatPrice(product.price)}
                        </span>
                    )}
                </div>
                <p className="text-xs text-light mt-1">Inclusive of all taxes</p>
            </div>

            <p className="text-sm md:text-base text-light leading-relaxed">
                {product.shortDescription || product.description}
            </p>

            {/* Stock */}
            <div>
                {!isOutOfStock ? (
                    <p className={`text-xs font-medium ${isLowStock ? 'text-terracotta' : 'text-success'}`}>
                        {isLowStock ? `Only ${product.stock} left in stock` : 'In stock · Ready to dispatch'}
                    </p>
                ) : (
                    <p className="text-xs font-medium text-error">Currently out of stock</p>
                )}
            </div>

            {/* Actions */}
            <div className="flex items-stretch gap-3 pt-2">
                <div className="flex items-center bg-white rounded-full border border-black/15 px-2 h-12">
                    <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={isOutOfStock}
                        className="w-8 h-8 flex items-center justify-center text-dark hover:text-primary disabled:opacity-30"
                        aria-label="Decrease quantity"
                    >
                        <Minus size={15} />
                    </button>
                    <span className="font-medium text-sm w-7 text-center text-dark">{quantity}</span>
                    <button
                        type="button"
                        onClick={() => setQuantity(Math.min(product.stock || 1, quantity + 1))}
                        disabled={isOutOfStock || quantity >= product.stock}
                        className="w-8 h-8 flex items-center justify-center text-dark hover:text-primary disabled:opacity-30"
                        aria-label="Increase quantity"
                    >
                        <Plus size={15} />
                    </button>
                </div>

                <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || adding}
                    className="flex-1 btn-primary h-12 text-sm flex items-center justify-center gap-2"
                >
                    {added ? (
                        <>
                            <Check size={16} />
                            <span>Added to Bag</span>
                        </>
                    ) : (
                        <>
                            <ShoppingBag size={16} />
                            <span>{isOutOfStock ? 'Sold Out' : adding ? 'Adding...' : 'Add to Bag'}</span>
                        </>
                    )}
                </button>

                <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    aria-label="Toggle wishlist"
                    className={`w-12 h-12 rounded-full flex items-center justify-center border transition-colors ${
                        isFavorite
                            ? 'bg-red-50 border-red-200 text-red-500'
                            : 'bg-white border-black/15 text-dark hover:border-black/35'
                    }`}
                >
                    <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
                </button>
            </div>

            {/* Specs */}
            <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-white p-4 rounded-xl border border-black/[0.06]">
                    <p className="text-[11px] text-light uppercase tracking-wider mb-0.5">Materials</p>
                    <p className="text-xs font-medium text-dark">
                        {product.materials?.length ? product.materials.join(', ') : 'Handcrafted materials'}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-black/[0.06]">
                    <p className="text-[11px] text-light uppercase tracking-wider mb-0.5">Dimensions</p>
                    <p className="text-xs font-medium text-dark">
                        {product.dimensions || 'Standard size'}
                    </p>
                </div>
            </div>

            {/* Trust */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-black/[0.06] text-center">
                {[
                    { icon: Truck, title: 'Free Shipping', sub: 'Orders ₹499+' },
                    { icon: ShieldCheck, title: 'UPI & COD', sub: 'Reliable checkout' },
                    { icon: RotateCcw, title: 'Support', sub: 'Damage replacement' },
                ].map((item) => (
                    <div key={item.title} className="space-y-1">
                        <item.icon size={16} className="mx-auto text-dark" />
                        <p className="text-xs font-medium text-dark">{item.title}</p>
                        <p className="text-[11px] text-light">{item.sub}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
