import { Check, Minus, Plus, ShieldCheck, ShoppingBag, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ColorVariant, Product } from '../types/store';
import { formatBaht } from '../utils/storage';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  initialColorId: string;
  onClose: () => void;
  onSelectColor: (productId: string, colorId: string) => void;
  onAddToCart: (product: Product, color: ColorVariant, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  initialColorId,
  onClose,
  onSelectColor,
  onAddToCart,
}: ProductDetailModalProps) {
  const [colorId, setColorId] = useState(initialColorId);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setColorId(initialColorId);
    setQty(1);
    setAdded(false);
  }, [product?.id, initialColorId]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const selectedColor =
    product.colors.find((c) => c.id === colorId) ?? product.colors[0];
  const unitPrice = product.basePrice + selectedColor.priceDelta;
  const totalPrice = unitPrice * qty;

  const handleColorPick = (c: ColorVariant) => {
    setColorId(c.id);
    onSelectColor(product.id, c.id);
  };

  const handleAdd = () => {
    onAddToCart(product, selectedColor, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-[var(--border-subtle)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่างรายละเอียดสินค้า"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 border border-[var(--border-subtle)] flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: Gallery */}
          <div className="lg:col-span-6 bg-[#ECEEF1] flex flex-col justify-between">
            <ProductVisual
              product={product}
              variant={selectedColor}
              className="w-full aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-[420px]"
            />
            <div className="px-6 py-4 bg-white border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--ink-secondary)]">
              <span>พื้นผิว: {selectedColor.finishLabel}</span>
              <span className="font-mono-tabular">
                SKU {product.skuPrefix}-{selectedColor.skuSuffix}
              </span>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-6 p-6 lg:p-8 flex flex-col">
            <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)] mb-2">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums text-[var(--ink-secondary)]">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                {product.rating} ({product.reviewCount} รีวิว)
              </span>
            </div>

            <h2 className="text-2xl font-semibold text-[var(--ink)] leading-snug">
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-[var(--ink)] tabular-nums">
                {formatBaht(unitPrice)}
              </span>
              {selectedColor.priceDelta > 0 && (
                <span className="text-xs text-[var(--ink-muted)]">
                  (รวมสีพิเศษ +{formatBaht(selectedColor.priceDelta)})
                </span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {product.description}
            </p>

            {/* Color selector */}
            <div className="mt-6 pt-5 border-t border-[var(--border-subtle)]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-[var(--ink)]">
                  เลือกสีอุปกรณ์: {selectedColor.name}
                </span>
                <span className="text-xs text-[var(--ink-muted)]">
                  พร้อมส่ง {selectedColor.stock} ชิ้น
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c) => {
                  const active = c.id === selectedColor.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleColorPick(c)}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-[var(--festival-accent)] bg-[var(--festival-accent-soft)] text-[var(--ink)]'
                          : 'border-[var(--border-subtle)] bg-white text-[var(--ink-secondary)] hover:border-[var(--ink-muted)]'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: c.swatchHex }}
                      />
                      <span>{c.name}</span>
                      {c.priceDelta > 0 && (
                        <span className="text-[var(--ink-muted)] tabular-nums">
                          +{formatBaht(c.priceDelta)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Primary CTA */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[var(--border-subtle)] rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  aria-label="ลดจำนวน"
                  className="w-10 h-11 flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface-muted)] rounded-l-lg cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.min(selectedColor.stock, prev + 1))}
                  aria-label="เพิ่มจำนวน"
                  className="w-10 h-11 flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface-muted)] rounded-r-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 min-w-[180px] h-11 px-5 inline-flex items-center justify-center gap-2 text-sm font-medium text-white rounded-lg transition-colors cursor-pointer"
                style={{
                  backgroundColor: added ? '#166534' : 'var(--festival-accent)',
                }}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    เพิ่มลงตะกร้าเรียบร้อย
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    ใส่ตะกร้า · {formatBaht(totalPrice)}
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-[var(--ink-secondary)]">
              <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--festival-accent)' }} />
              <span>{product.warranty} · เปลี่ยนคืนสินค้าได้ภายใน 14 วัน</span>
            </div>

            {/* Specifications table */}
            <div className="mt-6 pt-5 border-t border-[var(--border-subtle)]">
              <h3 className="text-sm font-semibold text-[var(--ink)] mb-3">
                ข้อมูลทางเทคนิค
              </h3>
              <dl className="divide-y divide-[var(--border-subtle)] text-sm">
                {product.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="py-2 flex items-baseline justify-between gap-4"
                  >
                    <dt className="text-[var(--ink-muted)] shrink-0">{spec.label}</dt>
                    <dd className="text-[var(--ink)] text-right tabular-nums">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
