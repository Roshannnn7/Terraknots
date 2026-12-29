'use client';

import { SORT_OPTIONS } from '@/lib/constants';

const Sort = ({ value, onChange }) => {
    return (
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label="Sort products"
            className="bg-off-white border border-transparent focus:border-black/15 rounded-full px-3.5 py-2 text-xs font-medium text-dark outline-none cursor-pointer"
        >
            {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                    {option.label}
                </option>
            ))}
        </select>
    );
};

export default Sort;
