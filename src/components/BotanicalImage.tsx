import { useState } from 'react';
import { Leaf } from 'lucide-react';

interface BotanicalImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function BotanicalImage({
  src,
  alt,
  title,
  className = '',
  loading = 'lazy',
}: BotanicalImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFEAE0] via-[#E6DFD1] to-[#DCD4C3] text-[#132A1E] p-6 text-center ${className}`}
      >
        <Leaf className="w-8 h-8 mb-2 text-[#1E3D2B]/70" aria-hidden="true" />
        <span className="font-serif text-lg font-semibold">{title || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
