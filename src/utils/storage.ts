import type { CartItem, FestivalId, MemberProfile, OrderRecord } from '../types/store';

const KEYS = {
  cart: 'volta_cart_v1',
  members: 'volta_members_v1',
  sessionMemberId: 'volta_session_member_v1',
  orders: 'volta_orders_v1',
  festival: 'volta_festival_v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors silently in restricted browsing modes
  }
}

export function loadCart(): CartItem[] {
  return safeRead<CartItem[]>(KEYS.cart, []);
}

export function saveCart(items: CartItem[]): void {
  safeWrite(KEYS.cart, items);
}

export function loadMembers(): MemberProfile[] {
  return safeRead<MemberProfile[]>(KEYS.members, []);
}

export function saveMembers(members: MemberProfile[]): void {
  safeWrite(KEYS.members, members);
}

export function loadSessionMemberId(): string | null {
  try {
    return window.localStorage.getItem(KEYS.sessionMemberId);
  } catch {
    return null;
  }
}

export function saveSessionMemberId(id: string | null): void {
  try {
    if (id) {
      window.localStorage.setItem(KEYS.sessionMemberId, id);
    } else {
      window.localStorage.removeItem(KEYS.sessionMemberId);
    }
  } catch {
    // Ignore
  }
}

export function loadOrders(): OrderRecord[] {
  return safeRead<OrderRecord[]>(KEYS.orders, []);
}

export function saveOrders(orders: OrderRecord[]): void {
  safeWrite(KEYS.orders, orders);
}

export function loadSavedFestival(): FestivalId | null {
  try {
    const val = window.localStorage.getItem(KEYS.festival);
    if (
      val === 'newyear' ||
      val === 'songkran' ||
      val === 'loykrathong' ||
      val === 'halloween' ||
      val === 'standard'
    ) {
      return val;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveFestival(id: FestivalId): void {
  try {
    window.localStorage.setItem(KEYS.festival, id);
  } catch {
    // Ignore
  }
}

export function formatBaht(amount: number): string {
  return `฿${amount.toLocaleString('th-TH')}`;
}

/**
 * Simple SHA-256 hash using Web Crypto API (with safe fallback for insecure contexts)
 * Used strictly for local browser demonstration storage since Firebase was declined.
 */
export async function hashPassword(password: string, salt = 'volta_local_salt_v1'): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const buffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return `fb_${Math.abs(hash).toString(16)}`;
}

/**
 * Official Thai 13-digit National ID checksum validator (modulo 11)
 */
export function validateThaiNationalId(rawId: string): boolean {
  const digits = rawId.replace(/\D/g, '');
  if (digits.length !== 13) return false;
  let sum = 0;
  for (let i = 0; i < 12; i += 1) {
    sum += Number(digits[i]) * (13 - i);
  }
  const check = (11 - (sum % 11)) % 10;
  return check === Number(digits[12]);
}

export function maskThaiNationalId(rawId: string): string {
  const d = rawId.replace(/\D/g, '');
  if (d.length !== 13) return 'x-xxxx-xxxxx-xx-x';
  return `${d[0]}-${d.slice(1, 5).replace(/./g, 'x')}-xxxxx-${d.slice(10, 12)}-${d[12]}`;
}
