// Small helpers copied from the seller app, so the web shows orders the same way.
import { t } from './i18n';

// Full number: UNI-261217-RB001. Short: RB001.
export const shortOrderNo = (o) =>
  String(o?.order_number || '').split('-').pop() || String(o?.id || '').slice(0, 8).toUpperCase();

export const comboOf = (x) => {
  const list = x?.combo_items || x?.product_combo || x?.combo || [];
  return Array.isArray(list) ? list.filter((c) => c && c.name) : [];
};
export const comboLine = (c) => `${c.qty || 1} × ${c.name}`;

// "Egg choice: Eggless (+₹50)"
export const customisationRows = (lines) =>
  (lines || []).filter((l) => l && l.value).map((l) => {
    const extra = parseFloat(l.price) || 0;
    return `${l.group}: ${l.value}${extra > 0 ? ` (+₹${extra % 1 ? extra.toFixed(2) : extra})` : ''}`;
  });

export const money = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;

export const ACCEPT_MINUTES = 10;   // sellers must answer within 10 minutes (founder rule)

export function acceptTimer(o, now) {
  const ms = new Date(o.created_at).getTime() + ACCEPT_MINUTES * 60000 - now;
  if (ms <= 0) return { late: true, text: '' };
  const s = Math.floor(ms / 1000);
  return { late: false, urgent: ms < 3 * 60000, text: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` };
}

export function minutesAgo(o, now) {
  const m = Math.floor((now - new Date(o.created_at).getTime()) / 60000);
  if (m < 1) return t('Just now');
  if (m < 60) return t('{n} min ago', { n: m });
  if (m < 24 * 60) return t('{n} hr ago', { n: Math.floor(m / 60) });
  return new Date(o.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}

export function minutesLeft(o, now) {
  if (!o?.ready_at) return null;
  return Math.max(0, Math.ceil((new Date(o.ready_at).getTime() - now) / 60000));
}

export const TABS = [
  { key: 'new', statuses: ['placed'], label: 'New' },
  { key: 'kitchen', statuses: ['accepted', 'preparing'], label: 'Preparing' },
  { key: 'onway', statuses: ['dispatched'], label: 'On the way' },
  { key: 'done', statuses: ['delivered'], label: 'Delivered' },
  { key: 'closed', statuses: ['cancelled', 'rejected'], label: 'Cancelled' },
];

export const PREP_CHOICES = [10, 15, 20, 30];
export const REASONS = ['Item out of stock', 'Kitchen is too busy', 'Shop is closed', 'Cannot deliver to this area'];
