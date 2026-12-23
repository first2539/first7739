import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FESTIVALS } from '../data/festivals';
import { PRODUCTS } from '../data/products';
import type {
  CartItem,
  FestivalTheme,
  MemberProfile,
  OrderItem,
  OrderRecord,
  PaymentMethod,
} from '../types/store';
import { formatBaht } from '../utils/storage';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  activeFestival: FestivalTheme;
  member: MemberProfile | null;
  onUpdateQty: (key: string, qty: number) => void;
  onRemoveItem: (key: string) => void;
  onPlaceOrder: (order: OrderRecord) => void;
  onOpenAuth: () => void;
  onOpenOrders: () => void;
}

type DrawerStep = 'cart' | 'checkout' | 'success';

const FREE_SHIPPING_THRESHOLD = 3000;
const STANDARD_SHIPPING_FEE = 100;

function PromptPayQrSvg() {
  // Deterministic crisp visual QR pattern for checkout preview
  const cells = [
    [1,1,1,1,1,0,1,0,1,1,1,1,1],
    [1,0,0,0,1,0,0,1,1,0,0,0,1],
    [1,0,1,0,1,0,1,0,1,0,1,0,1],
    [1,0,0,0,1,0,1,1,1,0,0,0,1],
    [1,1,1,1,1,0,0,0,1,1,1,1,1],
    [0,0,0,0,0,0,1,0,0,0,0,0,0],
    [1,0,1,1,0,1,1,0,1,0,1,1,0],
    [0,1,0,0,1,0,0,1,0,1,0,0,1],
    [1,1,1,1,1,0,1,0,1,1,0,1,0],
    [1,0,0,0,1,0,0,1,0,0,1,0,1],
    [1,0,1,0,1,0,1,1,1,0,1,1,0],
    [1,0,0,0,1,0,1,0,0,1,0,0,1],
    [1,1,1,1,1,0,0,1,1,0,1,1,1],
  ];
  return (
    <svg viewBox="0 0 130 130" className="w-32 h-32 mx-auto" role="img" aria-label="รหัส QR พร้อมเพย์">
      <rect width="130" height="130" fill="#FFFFFF" rx="6" />
      {cells.map((row, r) =>
        row.map((val, c) =>
          val ? (
            <rect
              key={`${r}-${c}`}
              x={c * 8 + 13}
              y={r * 8 + 13}
              width="7"
              height="7"
              rx="1"
              fill="#141518"
            />
          ) : null,
        ),
      )}
    </svg>
  );
}

export function CartDrawer({
  open,
  onClose,
  cart,
  activeFestival,
  member,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onOpenAuth,
  onOpenOrders,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [formError, setFormError] = useState('');
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!open) return;
    if (step === 'success' && cart.length > 0) {
      setStep('cart');
    }
    if (member) {
      setCustomerName((prev) => prev || member.fullName);
      setPhone((prev) => prev || member.phone);
      setAddress((prev) => prev || member.address);
      setPostalCode((prev) => prev || member.postalCode);
    }
  }, [open, member]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const enrichedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        const color =
          product.colors.find((c) => c.id === item.colorId) ?? product.colors[0];
        const unitPrice = product.basePrice + color.priceDelta;
        return {
          ...item,
          product,
          color,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart]);

  const subtotal = enrichedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const matchedPromo = appliedPromo
    ? FESTIVALS.find((f) => f.promoCode === appliedPromo)
    : undefined;
  const discount = matchedPromo
    ? Math.round((subtotal * matchedPromo.discountPercent) / 100)
    : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const isFreeShipping =
    afterDiscount === 0 ||
    afterDiscount >= FREE_SHIPPING_THRESHOLD ||
    Boolean(member?.identityVerified);
  const shippingFee = isFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
  const total = afterDiscount + shippingFee;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);

  if (!open) return null;

  const handleApplyPromo = (codeOverride?: string) => {
    const code = (codeOverride ?? promoInput).trim().toUpperCase();
    if (!code) {
      setPromoError('กรุณากรอกโค้ดส่วนลด');
      return;
    }
    const found = FESTIVALS.find((f) => f.promoCode === code);
    if (!found) {
      setPromoError('ไม่พบโค้ดส่วนลดนี้');
      return;
    }
    setAppliedPromo(found.promoCode);
    setPromoInput(found.promoCode);
    setPromoError('');
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim() || !postalCode.trim()) {
      setFormError('กรุณากรอกข้อมูลจัดส่งให้ครบถ้วน');
      return;
    }
    if (phone.replace(/\D/g, '').length < 9) {
      setFormError('กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง');
      return;
    }
    if (!/^\d{5}$/.test(postalCode.trim())) {
      setFormError('รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลัก');
      return;
    }

    const orderItems: OrderItem[] = enrichedItems.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      sku: `${item.product.skuPrefix}-${item.color.skuSuffix}`,
      colorId: item.color.id,
      colorName: item.color.name,
      swatchHex: item.color.swatchHex,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      image: item.product.image,
    }));

    const orderNum = `VT-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const newOrder: OrderRecord = {
      orderNumber: orderNum,
      createdAt: new Date().toISOString(),
      memberId: member?.id,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      postalCode: postalCode.trim(),
      paymentMethod,
      status: 'confirmed',
      festivalId: activeFestival.id,
      promoCode: appliedPromo ?? undefined,
      subtotal,
      discount,
      shippingFee,
      total,
      items: orderItems,
    };

    onPlaceOrder(newOrder);
    setCompletedOrder(newOrder);
    setAppliedPromo(null);
    setPromoInput('');
    setFormError('');
    setStep('success');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="ตะกร้าสินค้า"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl border-l border-[var(--border-subtle)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="กลับไปยังตะกร้า"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[var(--surface-muted)] text-[var(--ink)] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="text-lg font-semibold text-[var(--ink)]">
              {step === 'cart' && `ตะกร้าสินค้า (${enrichedItems.reduce((a, b) => a + b.quantity, 0)})`}
              {step === 'checkout' && 'ข้อมูลจัดส่งและชำระเงิน'}
              {step === 'success' && 'ยืนยันคำสั่งซื้อสำเร็จ'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดตะกร้าสินค้า"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'cart' && (
            <>
              {enrichedItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-14 h-14 rounded-full bg-[var(--surface-muted)] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-6 h-6 text-[var(--ink-muted)]" />
                  </div>
                  <p className="text-base font-medium text-[var(--ink)]">
                    ตะกร้าสินค้าของคุณยังว่างอยู่
                  </p>
                  <p className="text-sm text-[var(--ink-secondary)] mt-1 max-w-xs">
                    เลือกสีอุปกรณ์ที่คุณชอบแล้วกดใส่ตะกร้าเพื่อเริ่มต้นสั่งซื้อ
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-5 py-2.5 text-sm font-medium text-white rounded-lg cursor-pointer"
                    style={{ backgroundColor: 'var(--festival-accent)' }}
                  >
                    เลือกดูสินค้า
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Shipping progress */}
                  <div className="p-3.5 rounded-xl bg-[var(--festival-accent-soft)] text-xs text-[var(--ink)]">
                    {member?.identityVerified ? (
                      <span>สมาชิกที่ยืนยันตัวตนแล้วได้รับสิทธิ์ส่งฟรีทุกรายการ</span>
                    ) : remainingForFree > 0 ? (
                      <span>
                        สั่งซื้อเพิ่มอีก <strong className="tabular-nums">{formatBaht(remainingForFree)}</strong> เพื่อรับสิทธิ์จัดส่งฟรี
                      </span>
                    ) : (
                      <span>คำสั่งซื้อนี้ได้รับสิทธิ์จัดส่งฟรีทั่วประเทศแล้ว</span>
                    )}
                    <div className="mt-2 h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${
                            member?.identityVerified
                              ? 100
                              : Math.min(100, (afterDiscount / FREE_SHIPPING_THRESHOLD) * 100)
                          }%`,
                          backgroundColor: 'var(--festival-accent)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Line items */}
                  <ul className="divide-y divide-[var(--border-subtle)]">
                    {enrichedItems.map((item) => (
                      <li key={item.key} className="py-4 flex gap-4">
                        <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 border border-[var(--border-subtle)]">
                          <ProductVisual
                            product={item.product}
                            variant={item.color}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-[var(--ink)] leading-snug truncate">
                              {item.product.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`ลบ ${item.product.name}`}
                              className="text-[var(--ink-muted)] hover:text-red-600 p-1 -mr-1 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                            <span
                              className="w-3 h-3 rounded-full border border-black/15 inline-block shrink-0"
                              style={{ backgroundColor: item.color.swatchHex }}
                            />
                            <span>สี{item.color.name}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">
                              {item.product.skuPrefix}-{item.color.skuSuffix}
                            </span>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center border border-[var(--border-subtle)] rounded-lg">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                                aria-label="ลดจำนวน"
                                className="w-8 h-8 flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface-muted)] rounded-l-lg cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center text-xs font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQty(
                                    item.key,
                                    Math.min(item.color.stock, item.quantity + 1),
                                  )
                                }
                                aria-label="เพิ่มจำนวน"
                                className="w-8 h-8 flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface-muted)] rounded-r-lg cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <span className="text-sm font-semibold text-[var(--ink)] tabular-nums">
                              {formatBaht(item.lineTotal)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Festival promo code */}
                  <div className="pt-3 border-t border-[var(--border-subtle)]">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <label htmlFor="promo-code-input" className="font-medium text-[var(--ink)]">
                        โค้ดส่วนลดเทศกาล
                      </label>
                      {appliedPromo !== activeFestival.promoCode && (
                        <button
                          type="button"
                          onClick={() => handleApplyPromo(activeFestival.promoCode)}
                          className="underline cursor-pointer"
                          style={{ color: 'var(--festival-accent)' }}
                        >
                          ใช้โค้ด {activeFestival.promoCode} (-{activeFestival.discountPercent}%)
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        id="promo-code-input"
                        type="text"
                        value={promoInput}
                        onChange={(e) => {
                          setPromoInput(e.target.value);
                          setPromoError('');
                        }}
                        placeholder="เช่น NEWYEAR26"
                        className="flex-1 h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)] font-mono-tabular uppercase"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyPromo()}
                        className="px-4 h-10 text-xs font-medium border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--surface-muted)] cursor-pointer whitespace-nowrap"
                      >
                        ใช้โค้ด
                      </button>
                    </div>
                    {promoError && (
                      <p className="mt-1.5 text-xs text-red-600">{promoError}</p>
                    )}
                    {matchedPromo && (
                      <div className="mt-1.5 flex items-center justify-between text-xs text-emerald-700">
                        <span>
                          ใช้โค้ด {matchedPromo.promoCode} ลด {matchedPromo.discountPercent}% แล้ว
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedPromo(null);
                            setPromoInput('');
                          }}
                          className="underline cursor-pointer"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-5">
              {!member && (
                <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] flex items-center justify-between gap-3">
                  <p className="text-xs text-[var(--ink-secondary)]">
                    เข้าสู่ระบบสมาชิกเพื่อกรอกข้อมูลอัตโนมัติและสะสมประวัติคำสั่งซื้อ
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAuth();
                    }}
                    className="text-xs font-medium underline whitespace-nowrap cursor-pointer"
                    style={{ color: 'var(--festival-accent)' }}
                  >
                    เข้าสู่ระบบ
                  </button>
                </div>
              )}

              <div>
                <h3 className="text-sm font-semibold text-[var(--ink)] mb-3">
                  ที่อยู่สำหรับจัดส่ง
                </h3>
                <div className="space-y-3">
                  <div>
                    <label htmlFor="co-name" className="block text-xs text-[var(--ink-secondary)] mb-1">
                      ชื่อ-นามสกุลผู้รับ
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="เช่น สมชาย ใจดี"
                      className="w-full h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="co-phone" className="block text-xs text-[var(--ink-secondary)] mb-1">
                        เบอร์โทรศัพท์
                      </label>
                      <input
                        id="co-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="081-234-5678"
                        className="w-full h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)] tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="co-zip" className="block text-xs text-[var(--ink-secondary)] mb-1">
                        รหัสไปรษณีย์
                      </label>
                      <input
                        id="co-zip"
                        type="text"
                        maxLength={5}
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="10110"
                        className="w-full h-10 px-3 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)] font-mono-tabular"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="co-address" className="block text-xs text-[var(--ink-secondary)] mb-1">
                      ที่อยู่จัดส่ง (บ้านเลขที่ ถนน แขวง เขต จังหวัด)
                    </label>
                    <textarea
                      id="co-address"
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="123 ถนนสุขุมวิท แขวงคลองเตยเหนือ เขตวัฒนา กรุงเทพฯ"
                      className="w-full px-3 py-2 text-sm border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)] resize-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--ink)] mb-3">
                  วิธีการชำระเงิน
                </h3>
                <div className="space-y-2">
                  {(
                    [
                      { id: 'cod', label: 'เก็บเงินปลายทาง (COD)', desc: 'ชำระเมื่อได้รับสินค้าที่บ้าน' },
                      { id: 'promptpay', label: 'พร้อมเพย์ (PromptPay QR)', desc: 'สแกนจ่ายได้ทุกแอปธนาคาร' },
                      { id: 'transfer', label: 'โอนผ่านบัญชีธนาคาร', desc: 'แจ้งยืนยันทันทีหลังสั่งซื้อ' },
                    ] as const
                  ).map((method) => {
                    const active = paymentMethod === method.id;
                    return (
                      <label
                        key={method.id}
                        className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                          active
                            ? 'border-[var(--festival-accent)] bg-[var(--festival-accent-soft)]'
                            : 'border-[var(--border-subtle)] bg-white hover:bg-[var(--surface-muted)]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method.id}
                          checked={active}
                          onChange={() => setPaymentMethod(method.id)}
                          className="mt-1 accent-[var(--festival-accent)]"
                        />
                        <div>
                          <div className="text-sm font-medium text-[var(--ink)]">
                            {method.label}
                          </div>
                          <div className="text-xs text-[var(--ink-secondary)]">
                            {method.desc}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {paymentMethod === 'promptpay' && (
                  <div className="mt-3 p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-center">
                    <PromptPayQrSvg />
                    <p className="text-xs text-[var(--ink-secondary)] mt-2">
                      ตัวอย่าง QR สำหรับยอดชำระ{' '}
                      <strong className="text-[var(--ink)] tabular-nums">
                        {formatBaht(total)}
                      </strong>
                    </p>
                  </div>
                )}

                {paymentMethod === 'transfer' && (
                  <div className="mt-3 p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)] text-xs text-[var(--ink-secondary)] space-y-1">
                    <p className="font-medium text-[var(--ink)]">บัญชีรับโอน (ตัวอย่าง)</p>
                    <p>ธนาคารกสิกรไทย · เลขที่ 012-3-45678-9</p>
                    <p>ชื่อบัญชี: บริษัท โวลตา อิเล็กทรอนิกส์ จำกัด</p>
                  </div>
                )}
              </div>

              {formError && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}
            </form>
          )}

          {step === 'success' && completedOrder && (
            <div className="py-6 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-[var(--ink)]">
                ขอบคุณสำหรับคำสั่งซื้อ
              </h3>
              <p className="text-sm text-[var(--ink-secondary)] mt-1">
                หมายเลขคำสั่งซื้อ{' '}
                <span className="font-mono-tabular font-medium text-[var(--ink)]">
                  {completedOrder.orderNumber}
                </span>
              </p>

              <div className="mt-6 text-left p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--canvas)] space-y-3">
                <div className="flex justify-between text-xs text-[var(--ink-secondary)]">
                  <span>ผู้รับ</span>
                  <span className="text-[var(--ink)] font-medium">
                    {completedOrder.customerName}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[var(--ink-secondary)]">
                  <span>สถานะ</span>
                  <span className="text-emerald-700 font-medium">
                    รับคำสั่งซื้อแล้ว · กำลังจัดเตรียมสินค้า
                  </span>
                </div>
                <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
                  {completedOrder.items.map((it) => (
                    <div
                      key={`${it.sku}-${it.colorId}`}
                      className="flex justify-between text-xs gap-2"
                    >
                      <span className="text-[var(--ink-secondary)] truncate">
                        {it.productName} ({it.colorName}) × {it.quantity}
                      </span>
                      <span className="text-[var(--ink)] tabular-nums shrink-0">
                        {formatBaht(it.unitPrice * it.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-[var(--border-subtle)] pt-3 flex justify-between text-sm font-semibold">
                  <span>ยอดชำระสุทธิ</span>
                  <span className="tabular-nums">{formatBaht(completedOrder.total)}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOrders();
                  }}
                  className="w-full h-11 text-sm font-medium text-white rounded-lg cursor-pointer"
                  style={{ backgroundColor: 'var(--festival-accent)' }}
                >
                  ดูประวัติคำสั่งซื้อ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('cart');
                    onClose();
                  }}
                  className="w-full h-11 text-sm font-medium border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  กลับไปเลือกซื้อสินค้าต่อ
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer summary */}
        {step !== 'success' && enrichedItems.length > 0 && (
          <div className="px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--canvas)] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[var(--ink-secondary)]">
                <span>ยอดรวมสินค้า</span>
                <span className="tabular-nums">{formatBaht(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>ส่วนลด ({appliedPromo})</span>
                  <span className="tabular-nums">-{formatBaht(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--ink-secondary)]">
                <span>ค่าจัดส่ง</span>
                <span className="tabular-nums">
                  {shippingFee === 0 ? 'ฟรี' : formatBaht(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[var(--ink)] pt-2 border-t border-[var(--border-subtle)]">
                <span>ยอดชำระทั้งหมด</span>
                <span className="tabular-nums">{formatBaht(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full h-11 text-sm font-medium text-white rounded-lg transition-colors cursor-pointer"
                style={{ backgroundColor: 'var(--festival-accent)' }}
              >
                ดำเนินการสั่งซื้อ
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full h-11 text-sm font-medium text-white rounded-lg transition-colors cursor-pointer"
                style={{ backgroundColor: 'var(--festival-accent)' }}
              >
                ยืนยันคำสั่งซื้อ · {formatBaht(total)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
