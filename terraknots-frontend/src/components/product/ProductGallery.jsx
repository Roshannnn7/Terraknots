'use client';

import { useState } from 'react';
import Image from 'next/image';

export default function ProductGallery({ images = [] }) {
    const [selectedImage, setSelectedImage] = useState(0);
    const displayImages = images.length > 0 ? images : ['/images/logo.png'];

    return (
        <div className="flex flex-col md:flex-row gap-4 sticky top-24">
            {/* Desktop Thumbnails */}
            {displayImages.length > 1 && (
                <div className="hidden md:flex flex-col gap-3 w-16 shrink-0">
                    {displayImages.map((img, idx) => (
                        <button
                            key={idx}
                            onClick={() => setSelectedImage(idx)}
                            className={`relative w-full aspect-[4/5] rounded-xl overflow-hidden border transition-all ${
                                selectedImage === idx
                                    ? 'border-dark ring-1 ring-dark'
                                    : 'border-black/10 opacity-60 hover:opacity-100'
                            }`}
                            aria-label={`View image ${idx + 1}`}
                        >
                            <Image
                                src={img}
                                alt={`Thumbnail ${idx + 1}`}
                                fill
                                className="object-cover"
                                sizes="64px"
                            />
                        </button>
                    ))}
                </div>
            )}

            {/* Main Image */}
            <div className="flex-1 relative aspect-[4/5] rounded-2xl overflow-hidden bg-white border border-black/[0.06] shadow-card">
                <Image
                    src={displayImages[selectedImage] || displayImages[0]}
                    alt="Product image"
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 768px) 100vw, 55vw"
                />
            </div>

            {/* Mobile Thumbnails */}
            {displayImages.length > 1 && (
                <div className="flex md:hidden gap-2.5 overflow-x-auto pb-1">
                    {displayImages.map((img, idx) => (
                        <button
                            key={idx}
                            onClick={() => setSelectedImage(idx)}
                            className={`relative w-14 shrink-0 aspect-[4/5] rounded-lg overflow-hidden border transition-all ${
                                selectedImage === idx
                                    ? 'border-dark ring-1 ring-dark'
                                    : 'border-black/10 opacity-60'
                            }`}
                        >
                            <Image
                                src={img}
                                alt={`Thumbnail ${idx + 1}`}
                                fill
                                className="object-cover"
                                sizes="56px"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
