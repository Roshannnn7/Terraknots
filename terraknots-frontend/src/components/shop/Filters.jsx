'use client';

import { useState, useEffect } from 'react';
import { PRICE_RANGES, MATERIALS } from '@/lib/constants';
import api from '@/lib/api';

const Filters = ({ filters, setFilters }) => {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await api.get('/categories');
                setCategories(res.data?.data || []);
            } catch {}
        };
        fetchCategories();
    }, []);

    const handleCategoryChange = (catName) => {
        setFilters({ ...filters, category: catName, page: 1 });
    };

    const handlePriceChange = (range) => {
        const [min, max] = range.split('-');
        setFilters({ ...filters, minPrice: min, maxPrice: max, page: 1 });
    };

    const handleMaterialChange = (material) => {
        const newMaterials = filters.materials.includes(material)
            ? filters.materials.filter((m) => m !== material)
            : [...filters.materials, material];
        setFilters({ ...filters, materials: newMaterials, page: 1 });
    };

    return (
        <div className="space-y-8">
            <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-light pb-2 border-b border-black/[0.06]">
                    Collections
                </h4>
                <div className="flex flex-col space-y-1">
                    <button
                        onClick={() => handleCategoryChange('All')}
                        className={`text-left text-sm py-1.5 transition-colors ${
                            filters.category === 'All' ? 'text-dark font-semibold' : 'text-light hover:text-dark'
                        }`}
                    >
                        All Collections
                    </button>
                    {categories.map((cat) => {
                        const active =
                            filters.category?.toLowerCase() === cat.name.toLowerCase() ||
                            filters.category?.toLowerCase() === cat.slug?.toLowerCase();
                        return (
                            <button
                                key={cat._id || cat.name}
                                onClick={() => handleCategoryChange(cat.name)}
                                className={`text-left text-sm py-1.5 transition-colors flex items-center justify-between ${
                                    active ? 'text-dark font-semibold' : 'text-light hover:text-dark'
                                }`}
                            >
                                <span>{cat.name}</span>
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-off-white text-light">
                                    {cat.productCount || 0}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-light pb-2 border-b border-black/[0.06]">
                    Price Range
                </h4>
                <div className="flex flex-col space-y-2">
                    {PRICE_RANGES.map((range) => (
                        <label key={range.value} className="flex items-center gap-2.5 cursor-pointer">
                            <input
                                type="radio"
                                name="price"
                                className="accent-dark"
                                checked={`${filters.minPrice}-${filters.maxPrice}` === range.value}
                                onChange={() => handlePriceChange(range.value)}
                            />
                            <span className="text-sm text-dark">{range.label}</span>
                        </label>
                    ))}
                </div>
            </div>

            <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-light pb-2 border-b border-black/[0.06]">
                    Materials
                </h4>
                <div className="flex flex-wrap gap-1.5">
                    {MATERIALS.map((material) => (
                        <button
                            key={material}
                            onClick={() => handleMaterialChange(material)}
                            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                                filters.materials.includes(material)
                                    ? 'bg-dark text-white'
                                    : 'bg-off-white text-dark hover:bg-light-gray'
                            }`}
                        >
                            {material}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                        type="checkbox"
                        className="accent-dark"
                        checked={filters.inStock}
                        onChange={(e) => setFilters({ ...filters, inStock: e.target.checked, page: 1 })}
                    />
                    <span className="text-sm font-medium text-dark">In stock only</span>
                </label>
            </div>

            <button
                onClick={() =>
                    setFilters({
                        category: 'All',
                        minPrice: '',
                        maxPrice: '',
                        materials: [],
                        inStock: false,
                        search: '',
                        sortBy: 'newest',
                        page: 1,
                        limit: 24,
                    })
                }
                className="w-full btn-secondary py-2.5 text-xs"
            >
                Reset Filters
            </button>
        </div>
    );
};

export default Filters;
