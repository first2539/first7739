import { useState } from 'react';
import { Package } from 'lucide-react';
import type { ColorVariant, Product } from '../types/store';

interface ProductVisualProps {
  product: Product;
  variant: ColorVariant;
  className?: string;
}

/**
 * Renders the studio product photo with dynamic CSS finish/tint calibration
 * when the user switches device color swatches, plus a safe fallback container.
 */
export function ProductVisual({ product, variant, className = '' }: ProductVisualProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[#F2F3F5] text-[var(--ink-secondary)] ${className}`}
      >
        <div
          className="mb-3 h-14 w-14 rounded-full border border-black/10 flex items-center justify-center"
          style={{ backgroundColor: variant.swatchHex }}
        >
          <Package className="w-6 h-6 text-white/90 drop-shadow" strokeWidth={1.6} />
        </div>
        <span className="text-xs font-medium text-[var(--ink)]">{product.name}</span>
        <span className="text-xs text-[var(--ink-muted)] mt-0.5">{variant.name}</span>
      </div>
    );
  }

  const transformParts: string[] = [];
  if (product.imageScale && product.imageScale !== 1) {
    transformParts.push(`scale(${product.imageScale})`);
  }

  return (
    <div className={`relative overflow-hidden bg-[#ECEEF1] ${className}`}>
      <img
        src={product.image}
        alt={`${product.name} สี${variant.name}`}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover transition-[filter,transform] duration-300 ease-out"
        style={{
          objectPosition: product.imagePosition ?? 'center',
          filter: variant.imageFilter,
          transform: transformParts.length ? transformParts.join(' ') : undefined,
        }}
      />
      {/* Calibrated hardware tint layer preserving studio specular highlights and contact shadow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none transition-opacity duration-300 ease-out"
        style={{
          background: `radial-gradient(ellipse 68% 68% at 50% 50%, ${variant.tintHex} 0%, ${variant.tintHex}cc 55%, transparent 100%)`,
          mixBlendMode: variant.tintBlend,
          opacity: variant.tintOpacity,
        }}
      />
    </div>
  );
}
