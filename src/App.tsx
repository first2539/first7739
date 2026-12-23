import {
  Check,
  Copy,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AuthMemberModal } from './components/AuthMemberModal';
import { CartDrawer } from './components/CartDrawer';
import {
  FestivalCornerMotif,
  FestivalShowcaseArt,
} from './components/FestivalArtwork';
import { OrdersModal } from './components/OrdersModal';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import {
  FESTIVALS,
  getDefaultFestivalId,
  getFestivalById,
} from './data/festivals';
import {
  HERO_IMAGE,
  PRODUCT_CATEGORIES,
  PRODUCTS,
} from './data/products';
import type {
  CartItem,
  ColorVariant,
  FestivalId,
  MemberProfile,
  OrderRecord,
  Product,
  ProductCategory,
} from './types/store';
import {
  loadCart,
  loadMembers,
  loadOrders,
  loadSavedFestival,
  loadSessionMemberId,
  saveCart,
  saveFestival,
  saveMembers,
  saveOrders,
  saveSessionMemberId,
} from './utils/storage';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export default function App() {
  const [festivalId, setFestivalId] = useState<FestivalId>(
    () => loadSavedFestival() ?? getDefaultFestivalId(),
  );
  const [bannerVisible, setBannerVisible] = useState(true);

  const [category, setCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  // Selected color per product card
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const p of PRODUCTS) {
      initial[p.id] = p.colors[0].id;
    }
    return initial;
  });

  // Persistent client state (localStorage)
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [members, setMembers] = useState<MemberProfile[]>(() => loadMembers());
  const [sessionMemberId, setSessionMemberId] = useState<string | null>(() =>
    loadSessionMemberId(),
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadOrders());

  // Modals / Drawers
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);

  // Subtle toast & promo copy feedback
  const [toast, setToast] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const activeFestival = getFestivalById(festivalId);
  const currentMember = useMemo(
    () => members.find((m) => m.id === sessionMemberId) ?? null,
    [members, sessionMemberId],
  );

  // Sync festival data attribute on root element for CSS custom properties
  useEffect(() => {
    document.documentElement.setAttribute('data-festival', festivalId);
    saveFestival(festivalId);
  }, [festivalId]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveMembers(members);
  }, [members]);

  useEffect(() => {
    saveSessionMemberId(sessionMemberId);
  }, [sessionMemberId]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.colors.some((c) => c.name.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.basePrice - b.basePrice);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.basePrice - a.basePrice);
    } else if (sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [category, searchQuery, sortBy]);

  const handleSelectColor = (productId: string, colorId: string) => {
    setSelectedColors((prev) => ({ ...prev, [productId]: colorId }));
  };

  const handleAddToCart = (
    product: Product,
    color: ColorVariant,
    quantity = 1,
  ) => {
    const key = `${product.id}:${color.id}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(color.stock, item.quantity + quantity) }
            : item,
        );
      }
      return [...prev, { key, productId: product.id, colorId: color.id, quantity }];
    });
    showToast(`เพิ่ม ${product.name} สี${color.name} ลงตะกร้าแล้ว`);
  };

  const handleUpdateQty = (key: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: qty } : item)),
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handlePlaceOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    showToast(`ยืนยันคำสั่งซื้อ ${order.orderNumber} เรียบร้อยแล้ว`);
  };

  const handleCancelOrder = (orderNumber: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.orderNumber === orderNumber ? { ...o, status: 'cancelled' } : o,
      ),
    );
    showToast(`ยกเลิกคำสั่งซื้อ ${orderNumber} แล้ว`);
  };

  const handleCopyPromo = async () => {
    try {
      await navigator.clipboard.writeText(activeFestival.promoCode);
    } catch {
      // Fallback silently if clipboard API unavailable
    }
    setCopiedCode(true);
    showToast(`คัดลอกโค้ด ${activeFestival.promoCode} แล้ว`);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const memberOrders = useMemo(() => {
    if (!currentMember) return orders;
    return orders.filter((o) => !o.memberId || o.memberId === currentMember.id);
  }, [orders, currentMember]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--canvas)] text-[var(--ink)]">
      {/* Slim Dismissible Festival Announcement Strip (<= 36px) */}
      {bannerVisible && (
        <div
          className="w-full h-9 px-4 flex items-center justify-center relative text-xs transition-colors duration-300"
          style={{
            backgroundColor: 'var(--festival-banner-bg)',
            color: 'var(--festival-banner-fg)',
          }}
        >
          <div className="flex items-center gap-3 truncate pr-7">
            <span className="truncate">{activeFestival.bannerText}</span>
            <button
              type="button"
              onClick={handleCopyPromo}
              className="hidden sm:inline-flex items-center gap-1 underline underline-offset-2 font-mono-tabular opacity-90 hover:opacity-100 cursor-pointer shrink-0"
            >
              {copiedCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {activeFestival.promoCode}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="ปิดแถบประกาศเทศกาล"
            className="absolute right-3 w-7 h-7 flex items-center justify-center opacity-80 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[var(--canvas)]/95 backdrop-blur-sm border-b border-[var(--border-subtle)]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0"
          >
            Volta
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="เมนูหลัก"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--ink-secondary)]"
          >
            <a
              href="#catalog"
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            >
              สินค้า
            </a>
            <a
              href="#festivals"
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0"
            >
              เทศกาล
            </a>
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {currentMember ? 'บัญชีสมาชิก' : 'สมาชิก'}
            </button>
            <button
              type="button"
              onClick={() => setOrdersOpen(true)}
              className="hover:text-[var(--ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              คำสั่งซื้อ
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
              style={{ backgroundColor: 'var(--festival-accent)' }}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>ตะกร้า ({totalCartCount})</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Section 1: Storefront Hero Showcase */}
        <section className="max-w-[1200px] mx-auto px-6 pt-8 pb-12 lg:pt-10 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left copy & festival selector */}
            <div className="lg:col-span-5 flex flex-col justify-between py-2 relative">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)] mb-4">
                  <span style={{ color: 'var(--festival-accent)' }}>
                    {activeFestival.name}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeFestival.seasonLabel}</span>
                </div>

                <h1
                  className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold text-[var(--ink)] leading-[1.16] tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {activeFestival.headline}
                </h1>

                <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink-secondary)] max-w-md">
                  {activeFestival.subtitle}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="#catalog"
                    className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
                    style={{ backgroundColor: 'var(--festival-accent)' }}
                  >
                    เลือกชมสินค้า
                  </a>
                  <button
                    type="button"
                    onClick={() => setAuthOpen(true)}
                    className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-[var(--ink)] border border-[var(--border-subtle)] bg-white rounded-lg hover:bg-[var(--surface-muted)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {currentMember
                      ? currentMember.identityVerified
                        ? 'สมาชิกยืนยันตัวตนแล้ว'
                        : 'ยืนยันตัวตนสมาชิก'
                      : 'สมัคร / เข้าสู่ระบบ'}
                  </button>
                </div>
              </div>

              {/* Compact Festival Theme Switcher */}
              <div className="mt-10 pt-5 border-t border-[var(--border-subtle)]">
                <p className="text-xs text-[var(--ink-muted)] mb-2.5">
                  สลับภาพประกอบตกแต่งตามเทศกาล
                </p>
                <div
                  className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--surface-muted)]"
                  role="tablist"
                  aria-label="เลือกธีมเทศกาล"
                >
                  {FESTIVALS.map((f) => {
                    const active = f.id === festivalId;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setFestivalId(f.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white text-[var(--ink)] shadow-sm'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {f.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right full-bleed hero image framed with subtle festival SVG motifs */}
            <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[#ECEEF1] min-h-[300px] lg:min-h-[440px]">
              <img
                src={HERO_IMAGE}
                alt="อุปกรณ์อิเล็กทรอนิกส์ Volta คอลเลกชันเทศกาล"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {/* Delicate festival decorative SVG illustrations anchored cleanly at corner edges */}
              <FestivalCornerMotif
                festivalId={festivalId}
                className="absolute top-0 right-0 w-44 sm:w-52 h-auto opacity-95 drop-shadow-[0_1px_2px_rgba(255,255,255,0.85)]"
              />
              <FestivalCornerMotif
                festivalId={festivalId}
                className="absolute bottom-0 left-0 w-36 sm:w-44 h-auto rotate-180 opacity-85 drop-shadow-[0_1px_2px_rgba(255,255,255,0.85)]"
              />
              {/* Measured bottom scrim strictly for subtle promo label readability */}
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 via-black/25 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4 text-white text-xs">
                <span className="font-medium truncate">
                  {activeFestival.storyTitle}
                </span>
                <button
                  type="button"
                  onClick={handleCopyPromo}
                  className="inline-flex items-center gap-1.5 font-mono-tabular underline underline-offset-4 shrink-0 cursor-pointer hover:opacity-85"
                >
                  โค้ด {activeFestival.promoCode}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile quick links row */}
          <div className="mt-5 flex md:hidden items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)] text-xs font-medium text-[var(--ink-secondary)]">
            <a href="#catalog" className="hover:text-[var(--ink)]">สินค้า</a>
            <a href="#festivals" className="hover:text-[var(--ink)]">เทศกาล</a>
            <button type="button" onClick={() => setAuthOpen(true)} className="hover:text-[var(--ink)]">
              สมาชิก
            </button>
            <button type="button" onClick={() => setOrdersOpen(true)} className="hover:text-[var(--ink)]">
              คำสั่งซื้อ
            </button>
          </div>
        </section>

        {/* Section 2: Product Catalog & Inline Color Configurator */}
        <section
          id="catalog"
          className="max-w-[1200px] mx-auto px-6 py-12 border-t border-[var(--border-subtle)]"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-2xl sm:text-[28px] font-semibold text-[var(--ink)] tracking-tight">
                อุปกรณ์อิเล็กทรอนิกส์
              </h2>
              <p className="text-sm text-[var(--ink-secondary)] mt-1">
                กดจุดสีบนการ์ดสินค้าเพื่อดูเฉดสีและพื้นผิวของตัวเครื่องก่อนเพิ่มลงตะกร้า
              </p>
            </div>

            {/* Search & Sort controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหารุ่น หรือสี..."
                  aria-label="ค้นหาสินค้า"
                  className="w-full sm:w-56 h-10 pl-9 pr-3 text-sm bg-white border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)]"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="เรียงลำดับสินค้า"
                className="h-10 px-3 text-sm bg-white border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--festival-accent)] cursor-pointer"
              >
                <option value="featured">เรียงตาม: แนะนำ</option>
                <option value="price-asc">ราคา: ต่ำไปสูง</option>
                <option value="price-desc">ราคา: สูงไปต่ำ</option>
                <option value="rating">คะแนนรีวิวสูงสุด</option>
              </select>
            </div>
          </div>

          {/* Interactive Category Filter Bar */}
          <div className="mb-8 flex items-center justify-between gap-4 flex-wrap">
            <div
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--surface-muted)] overflow-x-auto max-w-full"
              role="tablist"
              aria-label="หมวดหมู่สินค้า"
            >
              {PRODUCT_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(cat.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[var(--ink)] shadow-sm'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <span className="text-xs text-[var(--ink-muted)] tabular-nums">
              แสดง {filteredProducts.length} รายการ
            </span>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center rounded-xl border border-[var(--border-subtle)] bg-white">
              <p className="text-base font-medium text-[var(--ink)]">
                ไม่พบสินค้าที่ตรงกับคำค้นหา
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategory('all');
                }}
                className="mt-4 px-4 py-2 text-xs font-medium border border-[var(--border-subtle)] rounded-lg hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                ล้างตัวกรองทั้งหมด
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  selectedColorId={selectedColors[product.id] ?? product.colors[0].id}
                  onSelectColor={handleSelectColor}
                  onOpenDetail={(p, c) => {
                    handleSelectColor(p.id, c.id);
                    setDetailProduct(p);
                  }}
                  onAddToCart={(p, c) => handleAddToCart(p, c, 1)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Section 3: Seasonal & Festival Decorative Illustration Showcase */}
        <section
          id="festivals"
          className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16 border-t border-[var(--border-subtle)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[var(--border-subtle)] min-h-[260px]">
              <FestivalShowcaseArt festivalId={festivalId} />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="text-xs font-medium text-[var(--ink-muted)] mb-2">
                คอลเลกชันภาพประกอบประจำเทศกาล
              </div>
              <h2 className="text-2xl sm:text-[28px] font-semibold text-[var(--ink)] tracking-tight leading-snug">
                {activeFestival.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {activeFestival.storyDescription}
              </p>

              {/* Promo strip */}
              <div className="mt-5 p-4 rounded-xl bg-[var(--festival-accent-soft)] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-[var(--ink-secondary)]">
                    โค้ดส่วนลดสำหรับเทศกาลนี้
                  </div>
                  <div className="text-base font-semibold font-mono-tabular text-[var(--ink)] mt-0.5">
                    {activeFestival.promoCode} · ลด {activeFestival.discountPercent}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPromo}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white rounded-lg cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: 'var(--festival-accent)' }}
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedCode ? 'คัดลอกแล้ว' : 'คัดลอกโค้ด'}
                </button>
              </div>

              {/* Select any festival */}
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-2">
                {FESTIVALS.map((f) => {
                  const active = f.id === festivalId;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFestivalId(f.id)}
                      className={`px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--festival-accent)] bg-white'
                          : 'border-[var(--border-subtle)] bg-white/60 hover:bg-white'
                      }`}
                    >
                      <span
                        className="block w-3.5 h-3.5 rounded-full mb-1.5"
                        style={{ backgroundColor: f.accentHex }}
                      />
                      <span className="block text-xs font-medium text-[var(--ink)] truncate">
                        {f.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Membership & Verification Commitments */}
        <section className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16 border-t border-[var(--border-subtle)]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl font-semibold text-[var(--ink)] tracking-tight">
                สิทธิพิเศษสมาชิกและการยืนยันตัวตน
              </h2>
              <p className="text-sm text-[var(--ink-secondary)] mt-1">
                {currentMember
                  ? `ยินดีต้อนรับคุณ ${currentMember.fullName} (${
                      currentMember.identityVerified
                        ? 'ยืนยันตัวตนเรียบร้อย'
                        : 'กรุณายืนยันตัวตนเพื่อเปิดสิทธิ์ส่งฟรี'
                    })`
                  : 'สมัครสมาชิกและยืนยันตัวตนได้ภายในไม่กี่นาที เพื่อความสะดวกในการสั่งซื้อครั้งถัดไป'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="self-start md:self-auto px-5 py-2.5 text-sm font-medium text-white rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--festival-accent)' }}
            >
              {currentMember ? 'จัดการบัญชีสมาชิก' : 'เปิดระบบสมาชิก'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-[var(--border-subtle)]">
            <div>
              <div className="text-xs font-mono-tabular text-[var(--ink-muted)] mb-2">
                01
              </div>
              <h3 className="text-base font-semibold text-[var(--ink)]">
                ยืนยันอีเมลและบัตรประชาชน
              </h3>
              <p className="text-sm text-[var(--ink-secondary)] mt-1.5 leading-relaxed">
                ตรวจสอบอีเมลด้วยรหัส OTP 6 หลัก และตรวจสอบเลขประจำตัวประชาชน 13 หลักตามสูตร Checksum โดยจัดเก็บแบบปิดบังเลข
              </p>
            </div>
            <div>
              <div className="text-xs font-mono-tabular text-[var(--ink-muted)] mb-2">
                02
              </div>
              <h3 className="text-base font-semibold text-[var(--ink)]">
                จัดส่งฟรีไม่มีขั้นต่ำ
              </h3>
              <p className="text-sm text-[var(--ink-secondary)] mt-1.5 leading-relaxed">
                สมาชิกที่ผ่านการยืนยันตัวตนจะได้รับสิทธิ์ฟรีค่าจัดส่งทุกคำสั่งซื้อทันที พร้อมสิทธิ์รับประกันสินค้าเพิ่มเติมช่วงเทศกาล
              </p>
            </div>
            <div>
              <div className="text-xs font-mono-tabular text-[var(--ink-muted)] mb-2">
                03
              </div>
              <h3 className="text-base font-semibold text-[var(--ink)]">
                บันทึกที่อยู่และประวัติสั่งซื้อ
              </h3>
              <p className="text-sm text-[var(--ink-secondary)] mt-1.5 leading-relaxed">
                กรอกข้อมูลที่อยู่จัดส่งอัตโนมัติในขั้นตอนชำระเงิน และตรวจสอบสถานะคำสั่งซื้อย้อนหลังได้ทุกเมื่อ
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-white">
        <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-bold text-[var(--ink)]">Volta</span>
            <span aria-hidden="true">·</span>
            <span>© 2569 โวลตา อิเล็กทรอนิกส์</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#catalog" className="hover:text-[var(--ink)]">สินค้า</a>
            <a href="#festivals" className="hover:text-[var(--ink)]">เทศกาล</a>
            <button type="button" onClick={() => setAuthOpen(true)} className="hover:text-[var(--ink)] cursor-pointer">
              สมาชิก
            </button>
            <button type="button" onClick={() => setOrdersOpen(true)} className="hover:text-[var(--ink)] cursor-pointer">
              คำสั่งซื้อ
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={detailProduct}
        initialColorId={
          detailProduct
            ? selectedColors[detailProduct.id] ?? detailProduct.colors[0].id
            : ''
        }
        onClose={() => setDetailProduct(null)}
        onSelectColor={handleSelectColor}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        activeFestival={activeFestival}
        member={currentMember}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
      />

      <AuthMemberModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        members={members}
        currentMember={currentMember}
        onRegister={(newMember) => {
          setMembers((prev) => [...prev, newMember]);
          setSessionMemberId(newMember.id);
          showToast(`สมัครสมาชิกสำเร็จ ยินดีต้อนรับคุณ ${newMember.fullName}`);
        }}
        onLogin={(member) => {
          setSessionMemberId(member.id);
          showToast(`เข้าสู่ระบบในชื่อ ${member.fullName}`);
        }}
        onUpdateMember={(updated) => {
          setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
        }}
        onLogout={() => {
          setSessionMemberId(null);
          showToast('ออกจากระบบเรียบร้อยแล้ว');
        }}
      />

      <OrdersModal
        open={ordersOpen}
        onClose={() => setOrdersOpen(false)}
        orders={memberOrders}
        onCancelOrder={handleCancelOrder}
      />

      {/* Non-blocking Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-lg bg-[#141518] text-white text-xs font-medium shadow-lg whitespace-nowrap max-w-[90vw] truncate"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
