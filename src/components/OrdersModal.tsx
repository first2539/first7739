import { PackageCheck, X } from 'lucide-react';
import { useEffect } from 'react';
import type { OrderRecord, OrderStatus } from '../types/store';
import { formatBaht } from '../utils/storage';

interface OrdersModalProps {
  open: boolean;
  onClose: () => void;
  orders: OrderRecord[];
  onCancelOrder: (orderNumber: string) => void;
}

const STATUS_META: Record<OrderStatus, { label: string; colorClass: string }> = {
  confirmed: { label: 'รับคำสั่งซื้อแล้ว', colorClass: 'text-emerald-700' },
  preparing: { label: 'กำลังจัดเตรียมสินค้า', colorClass: 'text-amber-700' },
  shipping: { label: 'อยู่ระหว่างจัดส่ง', colorClass: 'text-sky-700' },
  cancelled: { label: 'ยกเลิกแล้ว', colorClass: 'text-[var(--ink-muted)]' },
};

function formatThaiDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function OrdersModal({
  open,
  onClose,
  orders,
  onCancelOrder,
}: OrdersModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="ประวัติคำสั่งซื้อ"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[88vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-[var(--border-subtle)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--ink)]">
            ประวัติคำสั่งซื้อ ({orders.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างคำสั่งซื้อ"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {orders.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-[var(--surface-muted)] flex items-center justify-center mb-3">
                <PackageCheck className="w-6 h-6 text-[var(--ink-muted)]" />
              </div>
              <p className="text-sm font-medium text-[var(--ink)]">
                ยังไม่มีประวัติคำสั่งซื้อ
              </p>
              <p className="text-xs text-[var(--ink-secondary)] mt-1">
                เมื่อคุณสั่งซื้อสินค้า รายละเอียดและสถานะจะแสดงที่นี่
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const status = STATUS_META[order.status];
                return (
                  <div
                    key={order.orderNumber}
                    className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--canvas)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                      <div>
                        <span className="text-sm font-semibold font-mono-tabular text-[var(--ink)]">
                          {order.orderNumber}
                        </span>
                        <span className="text-xs text-[var(--ink-muted)] ml-2">
                          {formatThaiDate(order.createdAt)}
                        </span>
                      </div>
                      <span className={`text-xs font-medium ${status.colorClass}`}>
                        {status.label}
                      </span>
                    </div>

                    <ul className="py-3 space-y-2">
                      {order.items.map((item) => (
                        <li
                          key={`${order.orderNumber}-${item.sku}`}
                          className="flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: item.swatchHex }}
                            />
                            <span className="text-[var(--ink)] truncate">
                              {item.productName} ({item.colorName}) × {item.quantity}
                            </span>
                          </div>
                          <span className="text-[var(--ink-secondary)] tabular-nums shrink-0">
                            {formatBaht(item.unitPrice * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="text-[var(--ink-secondary)]">
                        จัดส่งถึง: {order.customerName} ({order.postalCode})
                      </span>
                      <div className="flex items-center gap-3">
                        {order.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => onCancelOrder(order.orderNumber)}
                            className="text-[var(--ink-muted)] hover:text-red-600 underline cursor-pointer"
                          >
                            ยกเลิกคำสั่งซื้อ
                          </button>
                        )}
                        <span className="text-sm font-semibold text-[var(--ink)] tabular-nums">
                          {formatBaht(order.total)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
