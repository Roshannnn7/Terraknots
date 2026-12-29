'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Cookies from 'js-cookie';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Upload, Plus, X, ArrowLeft } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function NewProductPage() {
    const router = useRouter();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        shortDescription: '',
        fullDescription: '',
        category: '',
        price: '',
        salePrice: '',
        stock: 10,
        images: [],
        materials: [],
        careInstructions: '',
        dimensions: '',
        tags: [],
        isFeatured: false,
        isActive: true,
        isBestseller: false,
        isNewArrival: true,
    });

    const [imageUrlInput, setImageUrlInput] = useState('');
    const [materialInput, setMaterialInput] = useState('');
    const [tagInput, setTagInput] = useState('');

    const getToken = () => {
        if (typeof window === 'undefined') return null;
        return Cookies.get('token') || localStorage.getItem('adminToken') || localStorage.getItem('token');
    };

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const token = getToken();
                const res = await axios.get(`${API_URL}/categories/all`, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                    timeout: 30000,
                });
                const list = res?.data?.data || [];
                setCategories(list);
                if (list.length > 0) {
                    setFormData((prev) => ({ ...prev, category: prev.category || list[0].name }));
                }
            } catch {
                try {
                    const res = await axios.get(`${API_URL}/categories`);
                    const list = res?.data?.data || [];
                    setCategories(list);
                } catch {}
            }
        };
        fetchCategories();
    }, []);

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
                toast.error(`${file.name} exceeds 10MB limit`);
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
            } catch (err) {
                toast.error(err?.response?.data?.message || `Failed to upload ${file.name}`);
            }
        }

        if (uploaded.length > 0) {
            setFormData((prev) => ({
                ...prev,
                images: [...prev.images, ...uploaded],
            }));
            toast.success(`${uploaded.length} image(s) uploaded to Cloudinary`);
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
        if (formData.images.length >= 15) {
            return toast.error('Maximum 15 images allowed');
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

        if (!formData.name.trim()) return toast.error('Product name is required');
        if (!formData.category) return toast.error('Please select a category');
        if (!formData.shortDescription.trim()) return toast.error('Short description is required');
        if (!formData.price || Number(formData.price) <= 0) return toast.error('Valid price is required');
        if (formData.salePrice && Number(formData.salePrice) >= Number(formData.price)) {
            return toast.error('Sale price must be lower than regular price');
        }
        if (formData.images.length === 0) {
            return toast.error('Please upload or add at least 1 product image');
        }

        setLoading(true);
        try {
            const token = getToken();
            const payload = {
                ...formData,
                name: formData.name.trim(),
                shortDescription: formData.shortDescription.trim(),
                fullDescription: (formData.fullDescription || formData.shortDescription).trim(),
                price: Number(formData.price),
                salePrice: formData.salePrice ? Number(formData.salePrice) : undefined,
                stock: Math.max(0, Number(formData.stock) || 0),
            };

            await axios.post(`${API_URL}/products`, payload, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
                timeout: 30000,
            });

            toast.success('Product created successfully');
            router.push('/admin/products');
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to create product');
            setLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div>
                <Link
                    href="/admin/products"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-light hover:text-dark mb-2"
                >
                    <ArrowLeft size={14} /> Back to Products
                </Link>
                <h1 className="text-2xl font-semibold text-dark">Add New Product</h1>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    {/* Basics */}
                    <div className="bg-white p-6 rounded-2xl border border-black/[0.06] shadow-card space-y-4">
                        <h2 className="text-base font-semibold text-dark">Basic Information</h2>

                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-dark">Product Name *</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="input-field"
                                placeholder="e.g. Crochet Rose Keychain"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-medium text-dark">Category *</label>
                                    <Link href="/admin/categories" className="text-[11px] text-primary hover:underline">
                                        Manage categories
                                    </Link>
                                </div>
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
                                <label className="text-xs font-medium text-dark">Stock Quantity *</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={formData.stock}
                                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                    className="input-field"
                                    required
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
                                placeholder="1–2 sentence summary shown on the product page"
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
                                placeholder="Story, craftsmanship details, sizing..."
                                required
                            />
                        </div>
                    </div>

                    {/* Pricing */}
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
                                    placeholder="299"
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark">Sale Price (₹) (Optional)</label>
                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={formData.salePrice}
                                    onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                                    className="input-field"
                                    placeholder="Leave blank if not on sale"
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

                    {/* Specs */}
                    <div className="bg-white p-6 rounded-2xl border border-black/[0.06] shadow-card space-y-4">
                        <h2 className="text-base font-semibold text-dark">Specifications &amp; Tags</h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark">Dimensions</label>
                                <input
                                    type="text"
                                    value={formData.dimensions}
                                    onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                                    placeholder="e.g. 8 cm × 5 cm"
                                    className="input-field"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-dark">Care Instructions</label>
                                <input
                                    type="text"
                                    value={formData.careInstructions}
                                    onChange={(e) => setFormData({ ...formData, careInstructions: e.target.value })}
                                    placeholder="Gentle hand wash or dry wipe"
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
                                    placeholder="e.g. Cotton Yarn"
                                    className="input-field py-2 text-sm flex-1"
                                />
                                <button type="button" onClick={addMaterial} className="btn-secondary px-4 py-2 text-xs rounded-xl">
                                    Add
                                </button>
                            </div>
                            {formData.materials.length > 0 && (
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
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-medium text-dark">Search Tags</label>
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
                                    placeholder="e.g. gift, keychain, floral"
                                    className="input-field py-2 text-sm flex-1"
                                />
                                <button type="button" onClick={addTag} className="btn-secondary px-4 py-2 text-xs rounded-xl">
                                    Add
                                </button>
                            </div>
                            {formData.tags.length > 0 && (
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
                            )}
                        </div>
                    </div>
                </div>

                {/* Images + Submit */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl border border-black/[0.06] shadow-card space-y-4">
                        <h2 className="text-base font-semibold text-dark">
                            Photos ({formData.images.length}/15) *
                        </h2>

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
                                {uploading ? 'Uploading to Cloudinary...' : 'Click to upload photos'}
                            </p>
                            <p className="text-[11px] text-light mt-0.5">JPG, PNG, WEBP up to 10MB</p>
                        </label>

                        <div className="flex gap-2">
                            <input
                                type="url"
                                value={imageUrlInput}
                                onChange={(e) => setImageUrlInput(e.target.value)}
                                placeholder="Or paste Cloudinary / image URL"
                                className="input-field py-2 text-xs flex-1"
                            />
                            <button
                                type="button"
                                onClick={addImageUrl}
                                className="btn-secondary px-3 py-2 text-xs rounded-xl shrink-0"
                            >
                                <Plus size={14} />
                            </button>
                        </div>

                        {formData.images.length > 0 && (
                            <div className="grid grid-cols-2 gap-2.5">
                                {formData.images.map((img, i) => (
                                    <div key={`img-${i}`} className="relative group rounded-xl overflow-hidden border border-black/[0.06]">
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
                                            aria-label="Remove image"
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
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading || uploading}
                        className="w-full btn-primary py-3.5 text-sm"
                    >
                        {loading ? 'Creating Product...' : 'Create Product'}
                    </button>
                </div>
            </form>
        </div>
    );
}
