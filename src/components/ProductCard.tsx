import { Check, Plus, Star } from 'lucide-react';
import { useState } from 'react';
import type { ColorVariant, Product } from '../types/store';
import { formatBaht } from '../utils/storage';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  selectedColorId: string;
  onSelectColor: (productId: string, colorId: string) => void;
  onOpenDetail: (product: Product, color: ColorVariant) => void;
  onAddToCart: (product: Product, color: ColorVariant) => void;
}

export function ProductCard({
  product,
  selectedColorId,
  onSelectColor,
  onOpenDetail,
  onAddToCart,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const selectedColor =
    product.colors.find((c) => c.id === selectedColorId) ?? product.colors[0];
  const price = product.basePrice + selectedColor.priceDelta;

  const handleAdd = () => {
    onAddToCart(product, selectedColor);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col h-full bg-white border border-[var(--border-subtle)] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-14px_rgba(20,21,24,0.16)]">
      {/* Studio product image frame */}
      <button
        type="button"
        onClick={() => onOpenDetail(product, selectedColor)}
        className="relative block w-full aspect-[4/3] overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--festival-accent)]"
        aria-label={`ดูรายละเอียด ${product.name}`}
      >
        <ProductVisual
          product={product}
          variant={selectedColor}
          className="w-full h-full group-hover:scale-[1.02] transition-transform duration-300"
        />
      </button>

      {/* Card body */}
      <div className="flex flex-col flex-1 p-5">
        {/* Quiet unboxed metadata line */}
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)] mb-1.5">
          <div className="flex items-center gap-1.5 truncate">
            <span>{product.categoryLabel}</span>
            {product.tag && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium" style={{ color: 'var(--festival-accent)' }}>
                  {product.tag}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span className="text-[var(--ink-secondary)] font-medium">{product.rating}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(product, selectedColor)}
          className="text-left focus:outline-none focus-visible:underline"
        >
          <h3 className="text-[17px] font-semibold text-[var(--ink)] leading-snug">
            {product.name}
          </h3>
        </button>

        <p className="text-sm text-[var(--ink-secondary)] mt-1 line-clamp-2">
          {product.tagline}
        </p>

        {/* Interactive Color Swatch Picker */}
        <div className="mt-4 pt-3.5 border-t border-[var(--border-subtle)]">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-xs text-[var(--ink-secondary)]">
              สีที่เลือก:{' '}
              <span className="font-medium text-[var(--ink)]">{selectedColor.name}</span>
            </span>
            <span className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
              {product.skuPrefix}-{selectedColor.skuSuffix}
            </span>
          </div>
          <div className="flex items-center gap-2.5" role="radiogroup" aria-label={`เลือกสีสำหรับ ${product.name}`}>
            {product.colors.map((color) => {
              const active = color.id === selectedColor.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={`สี${color.name}`}
                  title={color.name}
                  onClick={() => onSelectColor(product.id, color.id)}
                  className={`relative w-7 h-7 rounded-full transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--festival-accent)] ${
                    active ? 'scale-105' : 'hover:scale-105'
                  }`}
                  style={{
                    boxShadow: active
                      ? '0 0 0 2px #FFFFFF, 0 0 0 3.5px var(--festival-accent)'
                      : 'inset 0 0 0 1px rgba(20,21,24,0.18)',
                    backgroundColor: color.swatchHex,
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Price + Actions */}
        <div className="mt-auto pt-5 flex items-center justify-between gap-3">
          <div>
            <div className="text-lg font-semibold text-[var(--ink)] tabular-nums">
              {formatBaht(price)}
            </div>
            <div className="text-xs text-[var(--ink-muted)]">
              เหลือ {selectedColor.stock} ชิ้น
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenDetail(product, selectedColor)}
              className="px-3 py-2 text-xs font-medium text-[var(--ink)] border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--surface-muted)] transition-colors whitespace-nowrap shrink-0"
            >
              รายละเอียด
            </button>
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: justAdded ? '#166534' : 'var(--festival-accent)',
              }}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  เพิ่มแล้ว
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  ใส่ตะกร้า
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
