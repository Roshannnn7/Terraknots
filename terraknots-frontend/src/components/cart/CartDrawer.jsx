'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export default function CartDrawer({ isOpen, toggleCart }) {
    const { cart, getCartTotal, updateQuantity, removeFromCart } = useCart();
    const totalPrice = getCartTotal();
    const FREE_SHIPPING_THRESHOLD = 499;
    const progress = Math.min((totalPrice / FREE_SHIPPING_THRESHOLD) * 100, 100);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={toggleCart}
                        className="fixed inset-0 bg-black/35 backdrop-blur-sm z-50"
                    />
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                        className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-[60] p-6 shadow-2xl flex flex-col border-l border-black/[0.06]"
                    >
                        <div className="flex justify-between items-center pb-4 border-b border-black/[0.06]">
                            <h2 className="text-lg font-semibold text-dark">Shopping Bag</h2>
                            <button
                                onClick={toggleCart}
                                className="w-8 h-8 rounded-full bg-off-white flex items-center justify-center text-dark hover:bg-light-gray transition-colors"
                                aria-label="Close bag"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Free Shipping Bar */}
                        <div className="py-4 border-b border-black/[0.06]">
                            <p className="text-xs text-light mb-2 font-medium">
                                {totalPrice >= FREE_SHIPPING_THRESHOLD
                                    ? 'You qualify for free standard shipping.'
                                    : `Add ${formatPrice(FREE_SHIPPING_THRESHOLD - totalPrice)} more for free shipping`}
                            </p>
                            <div className="h-1.5 w-full bg-off-white rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-dark transition-all duration-300"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>

                        {/* Items */}
                        <div className="flex-1 overflow-y-auto py-4 space-y-3 no-scrollbar">
                            {cart.length > 0 ? (
                                cart.map((item) => {
                                    const product = item?.product;
                                    if (!product) return null;
                                    const unitPrice =
                                        product.salePrice && product.salePrice < product.price
                                            ? product.salePrice
                                            : product.price;
                                    const firstImg = product.images?.[0];
                                    const imgSrc =
                                        (typeof firstImg === 'string' ? firstImg : firstImg?.url) ||
                                        '/images/logo.png';
                                    return (
                                        <div
                                            key={product._id || item._id}
                                            className="flex gap-3.5 p-3 rounded-2xl bg-off-white/60 border border-black/[0.05] relative"
                                        >
                                            <img
                                                src={imgSrc}
                                                alt={product.name}
                                                loading="eager"
                                                onError={(e) => {
                                                    e.currentTarget.src = '/images/logo.png';
                                                }}
                                                className="w-16 h-20 rounded-xl object-cover bg-off-white shrink-0"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-sm font-medium text-dark truncate pr-6">
                                                    {product.name}
                                                </h4>
                                                <p className="text-xs text-light mt-0.5">
                                                    {formatPrice(unitPrice)}
                                                </p>

                                                <div className="flex items-center gap-2 mt-2.5 bg-white w-fit rounded-full border border-black/[0.08] px-2 py-0.5">
                                                    <button
                                                        onClick={() =>
                                                            updateQuantity(
                                                                product._id,
                                                                Math.max(0, item.quantity - 1)
                                                            )
                                                        }
                                                        className="p-1 text-light hover:text-dark"
                                                        aria-label="Decrease quantity"
                                                    >
                                                        <Minus size={12} />
                                                    </button>
                                                    <span className="text-xs font-medium w-5 text-center text-dark">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        onClick={() =>
                                                            updateQuantity(product._id, item.quantity + 1)
                                                        }
                                                        className="p-1 text-light hover:text-dark"
                                                        aria-label="Increase quantity"
                                                    >
                                                        <Plus size={12} />
                                                    </button>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => removeFromCart(product._id)}
                                                className="absolute right-3 top-3 text-light hover:text-error transition-colors p-1"
                                                aria-label="Remove item"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
                                    <div className="w-12 h-12 rounded-full bg-off-white flex items-center justify-center text-light">
                                        <ShoppingBag size={20} />
                                    </div>
                                    <p className="text-sm font-medium text-dark">Your bag is empty</p>
                                    <p className="text-xs text-light max-w-[220px]">
                                        Explore handmade crochet, resin, and clay pieces in the shop.
                                    </p>
                                    <Link
                                        href="/shop"
                                        onClick={toggleCart}
                                        className="btn-secondary text-xs py-2 px-5 mt-2"
                                    >
                                        Browse Shop
                                    </Link>
                                </div>
                            )}
                        </div>

                        {cart.length > 0 && (
                            <div className="pt-4 border-t border-black/[0.06] space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-light">Subtotal</span>
                                    <span className="text-lg font-semibold text-dark">
                                        {formatPrice(totalPrice)}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-2.5">
                                    <Link
                                        href="/cart"
                                        onClick={toggleCart}
                                        className="btn-secondary text-xs py-3 text-center"
                                    >
                                        View Bag
                                    </Link>
                                    <Link
                                        href="/checkout"
                                        onClick={toggleCart}
                                        className="btn-primary text-xs py-3 text-center"
                                    >
                                        Checkout
                                    </Link>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
