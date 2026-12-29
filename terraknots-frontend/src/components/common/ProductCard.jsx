'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingBag, Check, Eye } from 'lucide-react';
import { toast } from 'react-toastify';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { formatPrice, calculateDiscount } from '@/lib/utils';

export default function ProductCard({ product, onQuickView, priority = false }) {
    const { addToCart } = useCart();
    const { toggleWishlist, isWishlisted } = useWishlist();
    const [addedToCart, setAddedToCart] = useState(false);
    const [adding, setAdding] = useState(false);
    const [imageIdx, setImageIdx] = useState(0);
    const wishlisted = isWishlisted(product._id);

    const images = product.images || [];
    const effectivePrice =
        product.salePrice && product.salePrice < product.price
            ? product.salePrice
            : product.price;
    const discount = calculateDiscount(product.price, product.salePrice);
    const isLowStock = product.stock > 0 && product.stock <= 5;
    const isOutOfStock = product.stock <= 0;

    const handleAddToCart = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isOutOfStock || adding) return;
        setAdding(true);
        try {
            await addToCart(product, 1);
            setAddedToCart(true);
            setTimeout(() => setAddedToCart(false), 1800);
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Unable to add item to bag');
        } finally {
            setAdding(false);
        }
    };

    const handleWishlist = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            await toggleWishlist(product);
        } catch {
            toast.error('Unable to update wishlist');
        }
    };

    return (
        <div className="product-card group flex flex-col">
            <Link
                href={`/product/${product.slug || product._id}`}
                className="block relative overflow-hidden bg-off-white card-image"
                style={{ aspectRatio: '4/5' }}
                onMouseEnter={() => images.length > 1 && setImageIdx(1)}
                onMouseLeave={() => setImageIdx(0)}
            >
                <Image
                    src={
                        images[imageIdx] ||
                        images[0] ||
                        '/images/logo.png'
                    }
                    alt={product.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    priority={priority}
                />

                {isOutOfStock && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center z-10">
                        <span className="bg-dark text-white text-[11px] font-medium px-3 py-1 rounded-full">
                            Sold out
                        </span>
                    </div>
                )}

                <div className="absolute top-3 left-3 z-20 flex flex-col gap-1">
                    {discount > 0 && (
                        <span className="badge-sale">-{discount}%</span>
                    )}
                    {!discount && product.isNewArrival && (
                        <span className="badge-new">New</span>
                    )}
                    {!discount && !product.isNewArrival && product.isBestseller && (
                        <span className="badge-bestseller">Bestseller</span>
                    )}
                </div>

                <button
                    onClick={handleWishlist}
                    aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm border border-black/[0.06] flex items-center justify-center transition-transform hover:scale-105"
                >
                    <Heart
                        size={14}
                        className={wishlisted ? 'fill-red-500 text-red-500' : 'text-dark/70'}
                    />
                </button>

                {onQuickView && (
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onQuickView(product);
                        }}
                        aria-label="Quick view"
                        className="absolute bottom-3 right-3 z-20 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm border border-black/[0.06] flex items-center justify-center text-dark opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <Eye size={14} />
                    </button>
                )}
            </Link>

            <div className="p-3.5 md:p-4 flex-1 flex flex-col justify-between gap-3">
                <Link href={`/product/${product.slug || product._id}`} className="block space-y-1">
                    <p className="text-[11px] text-light uppercase tracking-wider truncate">
                        {product.category}
                    </p>
                    <h3 className="text-sm font-medium text-dark leading-snug line-clamp-2">
                        {product.name}
                    </h3>
                    <div className="flex items-baseline gap-2 pt-0.5">
                        <span className="text-sm font-semibold text-dark">
                            {formatPrice(effectivePrice)}
                        </span>
                        {product.salePrice && product.salePrice < product.price && (
                            <span className="text-xs text-light line-through">
                                {formatPrice(product.price)}
                            </span>
                        )}
                    </div>
                    {isLowStock && !isOutOfStock && (
                        <p className="text-[11px] text-terracotta font-medium">
                            Only {product.stock} left
                        </p>
                    )}
                </Link>

                <button
                    onClick={handleAddToCart}
                    disabled={isOutOfStock || adding}
                    className={`w-full py-2 px-3 rounded-full text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                        addedToCart
                            ? 'bg-success text-white'
                            : 'bg-off-white text-dark hover:bg-dark hover:text-white'
                    } disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                    {addedToCart ? (
                        <>
                            <Check size={13} />
                            Added
                        </>
                    ) : (
                        <>
                            <ShoppingBag size={13} />
                            {isOutOfStock ? 'Unavailable' : adding ? 'Adding...' : 'Add to Bag'}
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
