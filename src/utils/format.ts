export function formatPrice(amount: number, currency: string): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  const formatted = new Intl.NumberFormat('ru-RU').format(safeAmount);
  return `${formatted} ${currency}`;
}

export function isSafeClientImageUrl(url: string): boolean {
  if (!url) return false;
  return url.startsWith('/src/assets/images/') || url.startsWith('/uploads/');
}

export function createId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${randomPart}`;
}
