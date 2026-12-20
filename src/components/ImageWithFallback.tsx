import { useState } from 'react';
import { Layers } from 'lucide-react';

interface ImageWithFallbackProps {
  readonly src: string;
  readonly alt: string;
  readonly className?: string;
  readonly fallbackLabel?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackLabel = 'Archival diagram',
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#F1EFE9] text-[#57534E] border border-[#E2DFD7] ${className}`}
      >
        <Layers className="w-6 h-6 mb-2 text-[#78716C]" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
