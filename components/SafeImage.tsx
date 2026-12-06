'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Building2 } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
}

export function SafeImage({
  src,
  alt,
  fill = false,
  width,
  height,
  sizes,
  priority = false,
  className = 'object-cover',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#E6E6DF] to-[#DCDCD3] p-6 text-center text-[#68716D]"
      >
        <Building2 className="mb-2 h-8 w-8 stroke-[1.25] text-[#78816D]" />
        <span className="max-w-[22ch] text-xs font-medium leading-snug text-[#252925]/70">
          {alt}
        </span>
      </div>
    );
  }

  // Dynamic uploaded media served via API route renders directly without optimizer mismatch
  if (src.startsWith('/api/') || src.startsWith('http://') || src.startsWith('https://')) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        className={`${fill ? 'h-full w-full' : ''} ${className}`}
        onError={() => setFailed(true)}
      />
    );
  }

  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes || '(max-width: 768px) 100vw, 50vw'}
        priority={priority}
        referrerPolicy="no-referrer"
        className={className}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width || 1200}
      height={height || 900}
      sizes={sizes}
      priority={priority}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
