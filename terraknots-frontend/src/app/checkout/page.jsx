'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { formatPrice, copyToClipboard } from '@/lib/utils';
import api from '@/lib/api';
import { toast } from 'react-toastify';
import {
    Truck,
    QrCode,
    ChevronRight,
    ShieldCheck,
    CheckCircle2,
    Copy,
    Check,
    ShoppingBag,
    ExternalLink,
} from 'lucide-react';

export default function CheckoutPage() {
    const router = useRouter();
    const { cart, cartTotal, clearCart, loading: cartLoading } = useCart();
    const { user, isAuthenticated, loading: authLoading } = useAuth();

    const [loading, setLoading] = useState(false);
    const [settings, setSettings] = useState(null);
    const [shippingInfo, setShippingInfo] = useState({
        fullName: '',
        street: '',
        addressLine2: '',
        city: '',
        state: '',
        pincode: '',
        phone: '',
    });
    const [paymentMethod, setPaymentMethod] = useState('UPI');
    const [transactionId, setTransactionId] = useState('');
    const [orderNotes, setOrderNotes] = useState('');
    const [couponCode, setCouponCode] = useState('');
    const [couponData, setCouponData] = useState(null);
    const [upiCopied, setUpiCopied] = useState(false);
    const [qrFailed, setQrFailed] = useState(false);

    // Strictly enforce login before checkout
    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            toast.info('Please sign in to place your order');
            router.replace('/login?redirect=/checkout');
        }
    }, [isAuthenticated, authLoading, router]);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const { data } = await api.get('/settings');
                const loaded = data?.settings || null;
                setSettings(loaded);

                const upiOn = loaded?.upiPayment?.enabled ?? loaded?.upiEnabled ?? true;
                const codOn = loaded?.codPayment?.enabled ?? loaded?.codEnabled ?? true;
                if (!upiOn && codOn) setPaymentMethod('COD');
            } catch {
                // Keep default UPI when settings temporarily fail so checkout falls back to store UPI ID
            }
        };
        fetchSettings();
    }, []);

    useEffect(() => {
        if (!user) return;
        const defaultAddr = user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
        setShippingInfo({
            fullName: defaultAddr?.fullName || user.name || '',
            street: user.address?.street || defaultAddr?.addressLine1 || '',
            addressLine2: defaultAddr?.addressLine2 || '',
            city: user.address?.city || defaultAddr?.city || '',
            state: user.address?.state || defaultAddr?.state || '',
            pincode: user.address?.pincode || defaultAddr?.pincode || '',
            phone: user.phone || defaultAddr?.phone || '',
        });
    }, [user]);

    // Auto-invalidate coupon if cart total drops below minOrderAmount
    useEffect(() => {
        if (couponData && cartTotal < (couponData.minOrderAmount || 0)) {
            setCouponData(null);
            setCouponCode('');
            toast.warn(`Coupon removed (minimum order ₹${couponData.minOrderAmount})`);
        }
    }, [cartTotal, couponData]);

    const rawUpiId = String(settings?.upiPayment?.upiId || settings?.upiId || '').trim();
    const isPlaceholderUpi =
        !rawUpiId || ['yourname@upi', 'example@upi'].includes(rawUpiId.toLowerCase());
    const upiId = isPlaceholderUpi ? '9035999354@axl' : rawUpiId;
    const customQrCode = String(settings?.upiPayment?.qrCode || '').trim();
    const upiEnabled = settings?.upiPayment?.enabled ?? settings?.upiEnabled ?? true;
    const codEnabled = settings?.codPayment?.enabled ?? settings?.codEnabled ?? true;
    const freeThreshold = settings?.freeShippingThreshold ?? 499;
    const shippingFee = cartTotal >= freeThreshold ? 0 : (settings?.shippingCharge ?? 49);
    const codCharge = paymentMethod === 'COD' ? (settings?.codPayment?.charge ?? settings?.codCharge ?? 30) : 0;

    const calculateDiscount = () => {
        if (!couponData) return 0;
        const raw =
            couponData.discountType === 'percentage'
                ? Math.round((cartTotal * couponData.discountValue) / 100)
                : couponData.discountValue;
        return Math.min(cartTotal, Math.max(0, raw));
    };

    const discount = calculateDiscount();
    const finalTotal = Math.max(0, cartTotal + shippingFee + codCharge - discount);
    const upiDeepLink = upiId
        ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent('TerraKnots')}&am=${finalTotal}&cu=INR`
        : '';

    const handleCopyUpi = async () => {
        await copyToClipboard(upiId);
        setUpiCopied(true);
        toast.success('UPI ID copied');
        setTimeout(() => setUpiCopied(false), 2000);
    };

    const validateCoupon = async () => {
        const trimmed = couponCode.trim().toUpperCase();
        if (!trimmed) return;
        try {
            const { data } = await api.post('/coupons/validate', {
                code: trimmed,
                cartTotal,
            });
            setCouponData(data.coupon);
            setCouponCode(data.coupon.code);
            toast.success('Coupon applied');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Invalid coupon code');
            setCouponData(null);
        }
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();

        if (!cart.length) {
            return toast.error('Your bag is empty');
        }

        const { fullName, street, addressLine2, city, state, pincode, phone } = shippingInfo;
        if (!fullName.trim() || !street.trim() || !city.trim() || !state.trim() || !pincode.trim() || !phone.trim()) {
            return toast.error('Please fill in all required shipping fields');
        }

        if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
            return toast.error('Please enter a valid 6-digit pincode');
        }

        if (!/^[6-9]\d{9}$/.test(phone.trim())) {
            return toast.error('Please enter a valid 10-digit mobile number');
        }

        if (paymentMethod === 'UPI' && transactionId.trim().length < 6) {
            return toast.error('Please enter your UPI Transaction ID / Reference Number');
        }

        setLoading(true);
        try {
            const backendPaymentMethod = paymentMethod === 'UPI' ? 'upi_manual' : 'cod';

            const items = cart.map((item) => ({
                product: item.product._id,
                quantity: item.quantity,
            }));

            const orderPayload = {
                items,
                shippingAddress: {
                    fullName: fullName.trim(),
                    phone: phone.trim(),
                    addressLine1: street.trim(),
                    addressLine2: addressLine2.trim(),
                    city: city.trim(),
                    state: state.trim(),
                    pincode: pincode.trim(),
                    landmark: '',
                },
                paymentMethod: backendPaymentMethod,
                couponCode: couponData?.code || undefined,
                orderNotes: orderNotes.trim() || undefined,
                transactionId: backendPaymentMethod === 'upi_manual' ? transactionId.trim() : undefined,
            };

            const { data } = await api.post('/orders', orderPayload);
            const createdOrder = data.order;

            await clearCart();
            toast.success('Order placed successfully');
            router.push(`/order/success/${createdOrder._id}`);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Unable to place order. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (authLoading || cartLoading || !isAuthenticated) {
        return (
            <>
                <AnnouncementBar />
                <Navbar />
                <div className="min-h-[70vh] flex items-center justify-center bg-background">
                    <div className="w-7 h-7 border-2 border-dark border-t-transparent rounded-full animate-spin" />
                </div>
                <Footer />
            </>
        );
    }

    if (cart.length === 0) {
        return (
            <>
                <AnnouncementBar />
                <Navbar />
                <main className="min-h-[70vh] bg-background flex items-center justify-center py-16 px-4">
                    <div className="bg-white rounded-2xl border border-black/[0.06] p-12 text-center space-y-4 max-w-md w-full">
                        <div className="w-12 h-12 rounded-full bg-off-white flex items-center justify-center mx-auto text-light">
                            <ShoppingBag size={22} />
                        </div>
                        <h1 className="text-xl font-semibold text-dark">Your bag is empty</h1>
                        <p className="text-sm text-light">Add items to your bag before checking out.</p>
                        <Link href="/shop" className="btn-primary inline-flex px-6 py-2.5 text-sm">
                            Browse Shop
                        </Link>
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

            <main className="py-12 md:py-16 bg-background min-h-screen">
                <div className="container max-w-6xl">
                    <div className="mb-8 pb-4 border-b border-black/[0.06] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                        <div>
                            <h1 className="text-3xl font-semibold text-dark tracking-tight">Checkout</h1>
                            <p className="text-sm text-light mt-1">
                                Ordering as <span className="text-dark font-medium">{user?.email}</span>
                            </p>
                        </div>
                        <Link href="/cart" className="text-xs font-medium text-light hover:text-dark">
                            Edit bag
                        </Link>
                    </div>

                    <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Left Column */}
                        <div className="lg:col-span-7 space-y-6">
                            {/* Shipping Address */}
                            <section className="bg-white p-6 md:p-8 rounded-2xl border border-black/[0.06] shadow-card space-y-5">
                                <div className="flex items-center gap-2.5 pb-3 border-b border-black/[0.06]">
                                    <Truck size={18} className="text-dark" />
                                    <h2 className="text-base font-semibold text-dark">Shipping Details</h2>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="sm:col-span-2 space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Full Name *</label>
                                        <input
                                            type="text"
                                            required
                                            value={shippingInfo.fullName}
                                            onChange={(e) => setShippingInfo({ ...shippingInfo, fullName: e.target.value })}
                                            className="input-field"
                                            placeholder="Recipient full name"
                                        />
                                    </div>

                                    <div className="sm:col-span-2 space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Street Address *</label>
                                        <input
                                            type="text"
                                            required
                                            value={shippingInfo.street}
                                            onChange={(e) => setShippingInfo({ ...shippingInfo, street: e.target.value })}
                                            className="input-field"
                                            placeholder="House / Flat no., Building, Street"
                                        />
                                    </div>

                                    <div className="sm:col-span-2 space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Apartment / Landmark (Optional)</label>
                                        <input
                                            type="text"
                                            value={shippingInfo.addressLine2}
                                            onChange={(e) => setShippingInfo({ ...shippingInfo, addressLine2: e.target.value })}
                                            className="input-field"
                                            placeholder="Area, landmark"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-dark">City *</label>
                                        <input
                                            type="text"
                                            required
                                            value={shippingInfo.city}
                                            onChange={(e) => setShippingInfo({ ...shippingInfo, city: e.target.value })}
                                            className="input-field"
                                            placeholder="City"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-dark">State *</label>
                                        <input
                                            type="text"
                                            required
                                            value={shippingInfo.state}
                                            onChange={(e) => setShippingInfo({ ...shippingInfo, state: e.target.value })}
                                            className="input-field"
                                            placeholder="State"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Pincode *</label>
                                        <input
                                            type="text"
                                            required
                                            inputMode="numeric"
                                            value={shippingInfo.pincode}
                                            onChange={(e) =>
                                                setShippingInfo({
                                                    ...shippingInfo,
                                                    pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                                                })
                                            }
                                            className="input-field"
                                            placeholder="6-digit PIN"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Mobile Number *</label>
                                        <input
                                            type="tel"
                                            required
                                            inputMode="numeric"
                                            value={shippingInfo.phone}
                                            onChange={(e) =>
                                                setShippingInfo({
                                                    ...shippingInfo,
                                                    phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                                                })
                                            }
                                            className="input-field"
                                            placeholder="10-digit mobile number"
                                        />
                                    </div>

                                    <div className="sm:col-span-2 space-y-1.5">
                                        <label className="text-xs font-medium text-dark">Order Note (Optional)</label>
                                        <input
                                            type="text"
                                            value={orderNotes}
                                            onChange={(e) => setOrderNotes(e.target.value)}
                                            className="input-field"
                                            placeholder="Gift message or delivery instruction"
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* Payment Method (UPI + COD Only) */}
                            <section className="bg-white p-6 md:p-8 rounded-2xl border border-black/[0.06] shadow-card space-y-5">
                                <div className="flex items-center gap-2.5 pb-3 border-b border-black/[0.06]">
                                    <QrCode size={18} className="text-dark" />
                                    <h2 className="text-base font-semibold text-dark">Payment Method</h2>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {upiEnabled && (
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('UPI')}
                                            className={`p-4 rounded-xl border text-left transition-all ${
                                                paymentMethod === 'UPI'
                                                    ? 'border-dark bg-off-white/70 ring-1 ring-dark'
                                                    : 'border-black/10 hover:border-black/25'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-sm font-semibold text-dark">UPI Transfer</span>
                                                {paymentMethod === 'UPI' && <CheckCircle2 size={16} className="text-dark" />}
                                            </div>
                                            <p className="text-xs text-light">Pay directly via any UPI app · No extra fee</p>
                                        </button>
                                    )}

                                    {codEnabled && (
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('COD')}
                                            className={`p-4 rounded-xl border text-left transition-all ${
                                                paymentMethod === 'COD'
                                                    ? 'border-dark bg-off-white/70 ring-1 ring-dark'
                                                    : 'border-black/10 hover:border-black/25'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-sm font-semibold text-dark">Cash on Delivery</span>
                                                {paymentMethod === 'COD' && <CheckCircle2 size={16} className="text-dark" />}
                                            </div>
                                            <p className="text-xs text-light">
                                                Pay at your doorstep · {formatPrice(settings?.codPayment?.charge ?? settings?.codCharge ?? 30)} COD fee
                                            </p>
                                        </button>
                                    )}
                                </div>

                                {paymentMethod === 'UPI' && upiEnabled && (
                                    <div className="p-5 bg-off-white/70 rounded-xl border border-black/[0.08] space-y-4">
                                        <div className="flex flex-col sm:flex-row items-center gap-5">
                                            {!qrFailed && (customQrCode || upiDeepLink) && (
                                                <div className="bg-white p-2.5 rounded-xl border border-black/[0.08] shrink-0">
                                                    <img
                                                        src={
                                                            customQrCode ||
                                                            `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=4&data=${encodeURIComponent(upiDeepLink)}`
                                                        }
                                                        alt="TerraKnots UPI QR Code"
                                                        onError={() => setQrFailed(true)}
                                                        className="w-36 h-36 object-contain"
                                                    />
                                                </div>
                                            )}

                                            <div className="flex-1 space-y-2.5 text-center sm:text-left">
                                                <p className="text-xs font-semibold uppercase tracking-wider text-light">
                                                    Pay {formatPrice(finalTotal)} via UPI
                                                </p>
                                                {upiId && (
                                                    <div className="space-y-1.5">
                                                        <span className="text-[11px] font-medium text-light block">
                                                            Receiving UPI ID
                                                        </span>
                                                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                                            <code className="px-3 py-1.5 rounded-lg bg-white border border-black/10 text-xs font-semibold text-dark select-all">
                                                                {upiId}
                                                            </code>
                                                            <button
                                                                type="button"
                                                                onClick={handleCopyUpi}
                                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-black/10 text-xs font-medium text-dark hover:bg-off-white"
                                                            >
                                                                {upiCopied ? <Check size={13} /> : <Copy size={13} />}
                                                                {upiCopied ? 'Copied' : 'Copy'}
                                                            </button>
                                                            {upiDeepLink && (
                                                                <a
                                                                    href={upiDeepLink}
                                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-dark text-white text-xs font-medium hover:bg-black sm:hidden"
                                                                >
                                                                    Open UPI App
                                                                    <ExternalLink size={12} />
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                                <p className="text-xs text-light">
                                                    After completing the transfer in GPay, PhonePe, or Paytm, paste the 12-digit UTR / Transaction ID below.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-xs font-medium text-dark">
                                                UPI Transaction ID / Reference No. *
                                            </label>
                                            <input
                                                type="text"
                                                required={paymentMethod === 'UPI'}
                                                value={transactionId}
                                                onChange={(e) => setTransactionId(e.target.value)}
                                                className="input-field"
                                                placeholder="e.g. 432198765432"
                                            />
                                        </div>
                                    </div>
                                )}
                            </section>
                        </div>

                        {/* Right Column: Summary */}
                        <aside className="lg:col-span-5 bg-white p-6 md:p-8 rounded-2xl border border-black/[0.06] shadow-card space-y-6 sticky top-24">
                            <h2 className="text-lg font-semibold text-dark">Order Summary</h2>

                            <div className="max-h-64 overflow-y-auto pr-1 space-y-3">
                                {cart.map((item) => {
                                    const product = item?.product;
                                    if (!product) return null;
                                    const unitPrice =
                                        product.salePrice && product.salePrice < product.price
                                            ? product.salePrice
                                            : product.price;
                                    return (
                                        <div key={product._id} className="flex items-center gap-3">
                                            <div className="relative w-14 h-16 rounded-lg overflow-hidden bg-off-white shrink-0 border border-black/[0.05]">
                                                <Image
                                                    src={product.images?.[0] || '/images/logo.png'}
                                                    alt={product.name}
                                                    fill
                                                    className="object-cover"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-dark truncate">{product.name}</p>
                                                <p className="text-xs text-light">Qty {item.quantity}</p>
                                            </div>
                                            <span className="text-sm font-medium text-dark whitespace-nowrap">
                                                {formatPrice(unitPrice * item.quantity)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Coupon */}
                            <div className="pt-4 border-t border-black/[0.06] space-y-2">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Coupon code"
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                        className="input-field py-2.5 text-sm flex-1"
                                    />
                                    <button
                                        type="button"
                                        onClick={validateCoupon}
                                        className="btn-secondary px-4 py-2.5 text-xs rounded-xl"
                                    >
                                        Apply
                                    </button>
                                </div>
                                {couponData && (
                                    <div className="flex items-center justify-between text-xs text-success font-medium">
                                        <span>Code {couponData.code} applied</span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setCouponData(null);
                                                setCouponCode('');
                                            }}
                                            className="text-light hover:text-dark underline"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Totals */}
                            <div className="space-y-2.5 pt-4 border-t border-black/[0.06] text-sm">
                                <div className="flex justify-between">
                                    <span className="text-light">Subtotal</span>
                                    <span className="text-dark font-medium">{formatPrice(cartTotal)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-light">Shipping</span>
                                    <span className="text-dark font-medium">
                                        {shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}
                                    </span>
                                </div>
                                {codCharge > 0 && (
                                    <div className="flex justify-between">
                                        <span className="text-light">COD Fee</span>
                                        <span className="text-dark font-medium">{formatPrice(codCharge)}</span>
                                    </div>
                                )}
                                {discount > 0 && (
                                    <div className="flex justify-between text-success font-medium">
                                        <span>Discount</span>
                                        <span>-{formatPrice(discount)}</span>
                                    </div>
                                )}
                                <div className="pt-3 border-t border-black/[0.06] flex justify-between items-center">
                                    <span className="text-base font-semibold text-dark">Total</span>
                                    <span className="text-2xl font-semibold text-dark">{formatPrice(finalTotal)}</span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-primary h-12 flex items-center justify-center gap-2 text-sm"
                            >
                                {loading ? (
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <span>Place Order</span>
                                        <ChevronRight size={17} />
                                    </>
                                )}
                            </button>

                            <div className="flex items-center justify-center gap-2 text-[11px] text-light">
                                <ShieldCheck size={14} className="text-success" />
                                <span>Order confirmation &amp; updates sent via email</span>
                            </div>
                        </aside>
                    </form>
                </div>
            </main>

            <Footer />
        </>
    );
}
