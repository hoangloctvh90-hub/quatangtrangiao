export interface OrderLogPayload {
  orderCode: string;
  createdAt?: string;
  budgetLabel: string;
  packageName: string;
  layoutLabel: string;
  jarsSummary: string;
  drinkLabel: string;
  unitBoxPrice: number;
  boxQuantity: number;
  discountLabel: string;
  discountAmount: number;
  freeServices: string;
  grandTotal: number;
}

export function generateOrderCode(): string {
  const fourDigits = Math.floor(1000 + Math.random() * 9000);
  return `TG-${fourDigits}`;
}

export function formatVietnamTimestamp(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export function sanitizeOrderLogPayload(raw: unknown): OrderLogPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const str = (key: string, maxLen = 400, fallback = ''): string => {
    const v = obj[key];
    if (typeof v !== 'string') return fallback;
    return v.trim().slice(0, maxLen) || fallback;
  };

  const num = (key: string, fallback = 0): number => {
    const v = obj[key];
    if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
    return Math.max(0, Math.round(v));
  };

  const orderCode = str('orderCode', 24);
  const packageName = str('packageName', 120);
  if (!orderCode || !packageName) return null;

  return {
    orderCode,
    createdAt: formatVietnamTimestamp(),
    budgetLabel: str('budgetLabel', 80),
    packageName,
    layoutLabel: str('layoutLabel', 160),
    jarsSummary: str('jarsSummary', 600, 'Chưa ghi nhận'),
    drinkLabel: str('drinkLabel', 160, 'Không kèm'),
    unitBoxPrice: num('unitBoxPrice'),
    boxQuantity: Math.max(1, num('boxQuantity', 1)),
    discountLabel: str('discountLabel', 120, 'Chưa áp dụng'),
    discountAmount: num('discountAmount'),
    freeServices: str('freeServices', 240, 'Chưa có'),
    grandTotal: num('grandTotal'),
  };
}
