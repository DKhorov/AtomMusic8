"use client";
import { useState } from 'react';
import { DEFAULT_COVER } from '../lib/trackFormat';
import { isCoverBroken, markCoverBroken } from '../lib/homeCache';

export default function TrackCover({ src, alt = '', style = {}, priority = false }) {
    const [failedSrc, setFailedSrc] = useState(null);

    const broken = !src || failedSrc === src || isCoverBroken(src);
    const url = broken ? DEFAULT_COVER : src;

    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={url}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            draggable={false}
            onError={() => {
                if (src && src !== DEFAULT_COVER) {
                    markCoverBroken(src);
                    setFailedSrc(src);
                }
            }}
            style={{
                position: 'absolute',
                inset: 0,
                objectFit: 'cover',
                width: '100%',
                height: '100%',
                display: 'block',
                ...style,
            }}
        />
    );
}
