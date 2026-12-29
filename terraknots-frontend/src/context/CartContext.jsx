'use client';

import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { useAuth } from './AuthContext';
import api from '@/lib/api';

const CartContext = createContext();

const normalizeCartItems = (items = []) =>
    (Array.isArray(items) ? items : []).filter((item) => item && item.product && item.product._id);

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);
    const { isAuthenticated, loading: authLoading } = useAuth();

    const loadAndSyncCart = useCallback(async () => {
        if (authLoading) return;

        if (isAuthenticated) {
            try {
                let localItems = [];
                try {
                    const raw = localStorage.getItem('terra_cart');
                    if (raw) {
                        localItems = normalizeCartItems(JSON.parse(raw));
                    }
                } catch {}

                if (localItems.length > 0) {
                    const syncPayload = localItems.map((item) => ({
                        productId: item.product._id,
                        quantity: item.quantity,
                    }));
                    const { data } = await api.post('/cart/sync', { items: syncPayload });
                    setCart(normalizeCartItems(data?.cart?.items));
                    localStorage.removeItem('terra_cart');
                } else {
                    const { data } = await api.get('/cart');
                    setCart(normalizeCartItems(data?.cart?.items));
                }
            } catch (error) {
                console.error('Error loading cart:', error);
            }
        } else {
            try {
                const localCart = localStorage.getItem('terra_cart');
                if (localCart) {
                    setCart(normalizeCartItems(JSON.parse(localCart)));
                } else {
                    setCart([]);
                }
            } catch {
                setCart([]);
            }
        }
        setLoading(false);
    }, [isAuthenticated, authLoading]);

    useEffect(() => {
        loadAndSyncCart();
    }, [loadAndSyncCart]);

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            localStorage.setItem('terra_cart', JSON.stringify(cart));
        }
    }, [cart, isAuthenticated, authLoading]);

    const addToCart = async (product, quantity = 1) => {
        if (!product?._id) return;

        if (isAuthenticated) {
            const { data } = await api.post('/cart', { productId: product._id, quantity });
            setCart(normalizeCartItems(data?.cart?.items));
        } else {
            const existingItem = cart.find((item) => item.product._id === product._id);
            const maxStock = typeof product.stock === 'number' ? product.stock : 99;
            if (existingItem) {
                const nextQty = Math.min(existingItem.quantity + quantity, maxStock);
                if (nextQty <= existingItem.quantity && existingItem.quantity >= maxStock) {
                    throw new Error(`Only ${maxStock} left in stock`);
                }
                setCart(
                    cart.map((item) =>
                        item.product._id === product._id
                            ? { ...item, quantity: nextQty }
                            : item
                    )
                );
            } else {
                setCart([...cart, { product, quantity: Math.min(quantity, maxStock) }]);
            }
        }
    };

    const updateQuantity = async (itemId, quantity) => {
        if (quantity <= 0) {
            await removeFromCart(itemId);
            return;
        }

        if (isAuthenticated) {
            const { data } = await api.put(`/cart/${itemId}`, { quantity });
            setCart(normalizeCartItems(data?.cart?.items));
        } else {
            setCart(
                cart.map((item) =>
                    item.product._id === itemId ? { ...item, quantity } : item
                )
            );
        }
    };

    const removeFromCart = async (itemId) => {
        if (isAuthenticated) {
            const { data } = await api.delete(`/cart/${itemId}`);
            setCart(normalizeCartItems(data?.cart?.items));
        } else {
            setCart(cart.filter((item) => item.product._id !== itemId));
        }
    };

    const clearCart = async () => {
        setCart([]);
        localStorage.removeItem('terra_cart');
        if (isAuthenticated) {
            try {
                await api.delete('/cart');
            } catch {}
        }
    };

    const cartTotal = cart.reduce((total, item) => {
        if (!item?.product) return total;
        const price =
            item.product.salePrice && item.product.salePrice < item.product.price
                ? item.product.salePrice
                : item.product.price;
        return total + Number(price || 0) * Number(item.quantity || 0);
    }, 0);

    const cartCount = cart.reduce((count, item) => count + Number(item?.quantity || 0), 0);

    const getCartTotal = () => cartTotal;

    return (
        <CartContext.Provider
            value={{
                cart,
                loading,
                addToCart,
                updateQuantity,
                removeFromCart,
                clearCart,
                refreshCart: loadAndSyncCart,
                cartTotal,
                cartCount,
                getCartTotal,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
