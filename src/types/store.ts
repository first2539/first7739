export type FestivalId =
  | 'newyear'
  | 'songkran'
  | 'loykrathong'
  | 'halloween'
  | 'standard';

export interface FestivalTheme {
  id: FestivalId;
  name: string;
  shortLabel: string;
  seasonLabel: string;
  headline: string;
  subtitle: string;
  bannerText: string;
  promoCode: string;
  discountPercent: number;
  accentHex: string;
  ornamentHex: string;
  softBgHex: string;
  storyTitle: string;
  storyDescription: string;
}

export type ProductCategory =
  | 'all'
  | 'audio'
  | 'wearables'
  | 'workspace'
  | 'power';

export interface ColorVariant {
  id: string;
  name: string;
  swatchHex: string;
  skuSuffix: string;
  priceDelta: number;
  stock: number;
  /** CSS filter applied gently over the studio photo to simulate anodized finish */
  imageFilter: string;
  /** Subtle tint overlay color blended with multiply/soft-light */
  tintHex: string;
  tintOpacity: number;
  tintBlend: 'multiply' | 'soft-light' | 'color' | 'overlay';
  finishLabel: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  skuPrefix: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  tagline: string;
  description: string;
  basePrice: number;
  rating: number;
  reviewCount: number;
  image: string;
  imagePosition?: string;
  imageScale?: number;
  warranty: string;
  tag?: string;
  colors: ColorVariant[];
  specs: ProductSpec[];
}

export interface CartItem {
  key: string; // `${productId}:${colorId}`
  productId: string;
  colorId: string;
  quantity: number;
}

export interface MemberProfile {
  id: string;
  memberCode: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  postalCode: string;
  passwordHash: string;
  createdAt: string;
  emailVerified: boolean;
  identityVerified: boolean;
  maskedNationalId?: string;
  verifiedAt?: string;
}

export type PaymentMethod = 'cod' | 'promptpay' | 'transfer';

export type OrderStatus = 'confirmed' | 'preparing' | 'shipping' | 'cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  colorId: string;
  colorName: string;
  swatchHex: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  memberId?: string;
  customerName: string;
  phone: string;
  address: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  festivalId: FestivalId;
  promoCode?: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  items: OrderItem[];
}
