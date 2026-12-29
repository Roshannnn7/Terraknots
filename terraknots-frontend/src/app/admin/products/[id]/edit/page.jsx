'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Cookies from 'js-cookie';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Upload, Plus, X, ArrowLeft, Trash2 } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function EditProductPage() {
    const router = useRouter();
    const params = useParams();
    const productId = params?.id;

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [notFound, setNotFound] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        shortDescription: '',
        fullDescription: '',
        category: '',
        price: '',
        salePrice: '',
        stock: 0,
        images: [],
        materials: [],
        careInstructions: '',
        dimensions: '',
        tags: [],
        isFeatured: false,
        isActive: true,
        isBestseller: false,
        isNewArrival: false,
    });

    const [imageUrlInput, setImageUrlInput] = useState('');
    const [materialInput, setMaterialInput] = useState('');
    const [tagInput, setTagInput] = useState('');

    const getToken = () => {
        if (typeof window === 'undefined') return null;
        return Cookies.get('token') || localStorage.getItem('adminToken') || localStorage.getItem('token');
    };

    useEffect(() => {
        const fetchData = async () => {
            if (!productId) {
                setNotFound(true);
                setLoading(false);
                return;
            }

            const token = getToken();
            try {
                const productRes = await axios.get(`${API_URL}/products/admin/${productId}`, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                    timeout: 30000,
                });
                const product = productRes?.data?.data;
                if (!product) {
                    setNotFound(true);
                    setLoading(false);
                    return;
                }
                setFormData({
                    name: product.name || '',
                    shortDescription: product.shortDescription || '',
                    fullDescription: product.fullDescription || '',
                    category: product.category || '',
                    price: product.price || '',
                    salePrice: product.salePrice || '',
                    stock: product.stock ?? 0,
                    images: product.images || [],
                    materials: product.materials || [],
                    careInstructions: product.careInstructions || '',
                    dimensions: product.dimensions || '',
                    tags: product.tags || [],
                    isFeatured: !!product.isFeatured,
                    isActive: product.isActive !== false,
                    isBestseller: !!product.isBestseller,
                    isNewArrival: !!product.isNewArrival,
                });
            } catch (err) {
                if (err?.response?.status === 404) setNotFound(true);
                else toast.error('Failed to load product');
            }

            try {
                const catRes = await axios.get(`${API_URL}/categories/all`, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                    timeout: 30000,
                });
                setCategories(catRes?.data?.data || []);
            } catch {
                try {
                    const catRes = await axios.get(`${API_URL}/categories`);
                    setCategories(catRes?.data?.data || []);
                } catch {}
            }

            setLoading(false);
        };

        fetchData();
    }, [productId]);

    const handleImageUpload = async (e) => {
        const files = Array.from(e?.target?.files || []);
        if (!files.length) return;

        if (formData.images.length + files.length > 15) {
            toast.error('Maximum 15 images allowed');
            return;
        }

        setUploading(true);
        const uploaded = [];
        const token = getToken();

        for (const file of files) {
            if (file.size > 10 * 1024 * 1024) {
                toast.error(`${file.name} exceeds 10MB`);
                continue;
            }
            try {
                const fd = new FormData();
                fd.append('image', file);
                fd.append('folder', 'terraknots/products');
                const res = await axios.post(`${API_URL}/upload/image`, fd, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        ...(token && { Authorization: `Bearer ${token}` }),
                    },
                    timeout: 60000,
                });
                const url = res?.data?.url || res?.data?.data?.url;
                if (url) uploaded.push(url);
            } catch {
                toast.error(`Failed: ${file.name}`);
            }
        }

        if (uploaded.length > 0) {
            setFormData((prev) => ({
                ...prev,
                images: [...prev.images, ...uploaded],
            }));
            toast.success(`${uploaded.length} image(s) uploaded`);
        }
        setUploading(false);
        e.target.value = '';
    };

    const addImageUrl = () => {
        const url = imageUrlInput.trim();
        if (!url) return;
        if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('/')) {
            return toast.error('Please enter a valid image URL');
        }
        setFormData((prev) => ({ ...prev, images: [...prev.images, url] }));
        setImageUrlInput('');
    };

    const removeImage = (index) => {
        setFormData((prev) => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index),
        }));
    };

    const setMainImage = (index) => {
        if (index === 0) return;
        setFormData((prev) => {
            const imgs = [...prev.images];
            const [moved] = imgs.splice(index, 1);
            imgs.unshift(moved);
            return { ...prev, images: imgs };
        });
    };

    const addMaterial = () => {
        const val = materialInput.trim();
        if (val && !formData.materials.includes(val)) {
            setFormData((prev) => ({ ...prev, materials: [...prev.materials, val] }));
            setMaterialInput('');
        }
    };

    const addTag = () => {
        const val = tagInput.trim();
        if (val && !formData.tags.includes(val)) {
            setFormData((prev) => ({ ...prev, tags: [...prev.tags, val] }));
            setTagInput('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) return toast.error('Name required');
        if (!formData.category) return toast.error('Category required');
        if (!formData.shortDescription.trim()) return toast.error('Short description required');
        if (!formData.price || Number(formData.price) <= 0) return toast.error('Valid price required');
        if (formData.salePrice && Number(formData.salePrice) >= Number(formData.price)) {
            return toast.error('Sale price must be lower than regular price');
        }
        if (formData.images.length === 0) return toast.error('At least 1 image is required');

        setSaving(true);
        try {
            const token = getToken();
            const payload = {
                ...formData,
                name: formData.name.trim(),
                shortDescription: formData.shortDescription.trim(),
                fullDescription: (formData.fullDescription || formData.shortDescription).trim(),
                price: Number(formData.price),
                salePrice: formData.salePrice ? Number(formData.salePrice) : null,
                stock: Math.max(0, Number(formData.stock) || 0),
            };

            await axios.put(`${API_URL}/products/${productId}`, payload, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
                timeout: 30000,
            });

            toast.success('Product updated');
            router.push('/admin/products');
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to update product');
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Delete this product permanently?')) return;
        try {
            const token = getToken();
            await axios.delete(`${API_URL}/products/${productId}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            toast.success('Product deleted');
            router.push('/admin/products');
        } catch {
            toast.error('Failed to delete product');
        }
    };

    if (loading) {
        return (
            <div className="py-20 flex justify-center">
                <div className="w-7 h-7 border-2 border-dark border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (notFound) {
        return (
            <div className="py-20 text-center space-y-4">
                <h2 className="text-xl font-semibold text-dark">Product not found</h2>
                <Link href="/admin/products" className="btn-primary inline-flex px-6 py-2.5 text-sm">
                    Back to Products
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <Link
                        href="/admin/products"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-light hover:text-dark mb-1"
                    >
                        <ArrowLeft size={14} /> Back to Products
                    </Link>
                    <h1 className="text-2xl font-semibold text-dark">Edit Product</h1>
                </div>
                <button
                    type="button"
                    onClick={handleDelete}
                    className="btn-secondary text-error border-red-200 hover:bg-red-50 px-4 py-2 text-xs inline-flex items-center gap-1.5 self-start"
                >
                    <Trash2 size={14} /> Delete Product
                </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-black/[0.06] shadow-card space-y-4">
                        <h2 className="text-base font-semibold text-dark">Basic Information</h2>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-dark">Product Name *</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="input-field"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark">Category *</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="input-field"
                                    required
                                >
                                    <option value="">Select Category</option>
                                    {categories.map((cat) => (
                                        <option key={cat._id || cat.name} value={cat.name}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark">Stock *</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={formData.stock}
                                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                    className="input-field"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-dark">Short Description *</label>
                            <textarea
                                value={formData.shortDescription}
                                onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                                rows="2"
                                className="input-field resize-none"
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-dark">Full Description *</label>
                            <textarea
                                value={formData.fullDescription}
                                onChange={(e) => setFormData({ ...formData, fullDescription: e.target.value })}
                                rows="4"
                                className="input-field resize-none"
                                required
                            />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-black/[0.06] shadow-card space-y-4">
                        <h2 className="text-base font-semibold text-dark">Pricing &amp; Visibility</h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark">Price (₹) *</label>
                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={formData.price}
                                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                    className="input-field"
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark">Sale Price (₹)</label>
                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={formData.salePrice}
                                    onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                                    className="input-field"
                                    placeholder="Leave blank if none"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                            {[
                                { key: 'isActive', label: 'Visible in Shop' },
                                { key: 'isFeatured', label: 'Featured' },
                                { key: 'isBestseller', label: 'Bestseller' },
                                { key: 'isNewArrival', label: 'New Arrival' },
                            ].map((opt) => (
                                <label key={opt.key} className="flex items-center gap-2 text-xs font-medium text-dark cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="accent-dark"
                                        checked={!!formData[opt.key]}
                                        onChange={(e) => setFormData({ ...formData, [opt.key]: e.target.checked })}
                                    />
                                    <span>{opt.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-black/[0.06] shadow-card space-y-4">
                        <h2 className="text-base font-semibold text-dark">Specifications &amp; Tags</h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark">Dimensions</label>
                                <input
                                    type="text"
                                    value={formData.dimensions}
                                    onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                                    className="input-field"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark">Care Instructions</label>
                                <input
                                    type="text"
                                    value={formData.careInstructions}
                                    onChange={(e) => setFormData({ ...formData, careInstructions: e.target.value })}
                                    className="input-field"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-medium text-dark">Materials</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={materialInput}
                                    onChange={(e) => setMaterialInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            addMaterial();
                                        }
                                    }}
                                    className="input-field py-2 text-sm flex-1"
                                />
                                <button type="button" onClick={addMaterial} className="btn-secondary px-4 py-2 text-xs rounded-xl">
                                    Add
                                </button>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {formData.materials.map((m) => (
                                    <span key={m} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-off-white text-xs text-dark">
                                        {m}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    materials: prev.materials.filter((x) => x !== m),
                                                }))
                                            }
                                        >
                                            <X size={12} />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-medium text-dark">Tags</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            addTag();
                                        }
                                    }}
                                    className="input-field py-2 text-sm flex-1"
                                />
                                <button type="button" onClick={addTag} className="btn-secondary px-4 py-2 text-xs rounded-xl">
                                    Add
                                </button>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {formData.tags.map((t) => (
                                    <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-off-white text-xs text-dark">
                                        #{t}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    tags: prev.tags.filter((x) => x !== t),
                                                }))
                                            }
                                        >
                                            <X size={12} />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-black/[0.06] shadow-card space-y-4">
                        <h2 className="text-base font-semibold text-dark">Photos ({formData.images.length}/15)</h2>

                        <label className="block border border-dashed border-black/20 rounded-xl p-6 text-center cursor-pointer hover:border-dark transition-colors">
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="hidden"
                                disabled={uploading || formData.images.length >= 15}
                            />
                            <Upload size={20} className="mx-auto text-light mb-2" />
                            <p className="text-xs font-medium text-dark">
                                {uploading ? 'Uploading...' : 'Upload more photos'}
                            </p>
                        </label>

                        <div className="flex gap-2">
                            <input
                                type="url"
                                value={imageUrlInput}
                                onChange={(e) => setImageUrlInput(e.target.value)}
                                placeholder="Or paste image URL"
                                className="input-field py-2 text-xs flex-1"
                            />
                            <button type="button" onClick={addImageUrl} className="btn-secondary px-3 py-2 text-xs rounded-xl shrink-0">
                                <Plus size={14} />
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                            {formData.images.map((img, i) => (
                                <div key={`img-${i}`} className="relative rounded-xl overflow-hidden border border-black/[0.06]">
                                    <img src={img} alt={`Product ${i + 1}`} className="w-full h-24 object-cover" />
                                    {i === 0 && (
                                        <span className="absolute top-1.5 left-1.5 bg-dark text-white text-[10px] px-2 py-0.5 rounded-full">
                                            Primary
                                        </span>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => removeImage(i)}
                                        className="absolute top-1.5 right-1.5 bg-white text-error rounded-full w-6 h-6 flex items-center justify-center shadow"
                                    >
                                        <X size={12} />
                                    </button>
                                    {i > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setMainImage(i)}
                                            className="absolute bottom-1.5 left-1.5 bg-white/95 text-dark text-[10px] font-medium px-2 py-0.5 rounded-full shadow"
                                        >
                                            Set Primary
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={saving || uploading}
                        className="w-full btn-primary py-3.5 text-sm"
                    >
                        {saving ? 'Saving Changes...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
}
