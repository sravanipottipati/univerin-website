// The buyer's cart and location on the website, kept in this browser (like the app keeps them on the phone).
// One shop per cart, same as the app's normal checkout. Prices are only shown here: the server works out the real total.
import { useEffect, useState } from 'react';

const CART = 'univerin_web_cart';
const PLACE = 'univerin_web_place';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || null; } catch { return null; } };
const write = (k, v) => {
  try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ }
  window.dispatchEvent(new Event('web-store'));
};

function useStored(key) {
  const [v, setV] = useState(() => read(key));
  useEffect(() => {
    const on = () => setV(read(key));
    window.addEventListener('web-store', on); window.addEventListener('storage', on);
    return () => { window.removeEventListener('web-store', on); window.removeEventListener('storage', on); };
  }, [key]);
  return v;
}

export const useCart = () => useStored(CART) || { shop: null, lines: [] };
export const usePlace = () => useStored(PLACE);
export const setPlace = (p) => write(PLACE, p);   // {lat, lng, label, accuracy} or {town}
export const clearCart = () => write(CART, null);

export const lineKey = (productId, variantId, selection) => `${productId}|${variantId || ''}|${JSON.stringify(selection || [])}`;

// Returns false (and changes nothing) when the cart has another shop's food.
export function addLine(shop, line, { replace = false } = {}) {
  const cart = read(CART) || { shop: null, lines: [] };
  if (cart.shop && cart.shop.id !== shop.id && cart.lines.length && !replace) return false;
  const lines = cart.shop?.id === shop.id ? [...cart.lines] : [];
  const i = lines.findIndex((l) => l.key === line.key);
  if (i >= 0) lines[i] = { ...lines[i], qty: Math.min(50, lines[i].qty + line.qty) }; else lines.push(line);
  write(CART, { shop, lines });
  return true;
}

export function changeQty(key, delta) {
  const cart = read(CART); if (!cart) return;
  const lines = cart.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(50, l.qty + delta) } : l)).filter((l) => l.qty > 0);
  write(CART, lines.length ? { ...cart, lines } : null);
}

export const cartCount = (cart) => cart.lines.reduce((n, l) => n + l.qty, 0);

export function distanceKm(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return null;
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)) * 10) / 10;
}

// The same bill as the app when the new billing is off (CheckoutScreen legacy total). Shown only; the server decides.
export function estimateBill(cart, place) {
  const gst = !!(cart.shop?.gstin && String(cart.shop.gstin).trim());
  const items = cart.lines.reduce((sum, l) => {
    const base = Math.round(l.unit * l.qty * 100) / 100;
    return sum + (gst && l.mode !== 'inclusive' ? Math.round(base * (1 + (Number(l.gst) || 0) / 100) * 100) / 100 : base);
  }, 0);
  const km = distanceKm(place, cart.shop);
  let fee = 0, outOfRange = false;
  if (km == null) fee = 0; else if (km <= 2) fee = 25; else if (km <= 4) fee = 35; else if (km <= 6) fee = 45; else outOfRange = true;
  const mov = Number(cart.shop?.min_order_value) || 0;
  const free = !outOfRange && mov > 0 && items >= mov;
  if (free) fee = 0;
  const platform = 11.8;
  return { items, fee, free, km, outOfRange, platform, total: Math.round(items + fee + platform) };
}

// Order again (from /orders/again/<id>/lines/): replaces the cart with that order's food at today's prices.
export function fillCart(shop, lines) {
  write(CART, { shop, lines: lines.map((l) => ({
    key: lineKey(l.product_id, l.variant_id, l.selection), product_id: l.product_id, variant_id: l.variant_id || null, name: l.name,
    labels: [l.variant_name, ...(l.labels || [])].filter(Boolean), unit: Number(l.unit), gst: Number(l.gst_percentage) || 0,
    mode: l.gst_pricing_mode || 'exclusive', qty: l.quantity, selection: l.selection || [] })) });
}

// Veg mode (founder, 25 Dec 2026): show only vegetarian food everywhere on the website. Kept in this browser.
const VEG = 'univerin_web_veg';
export const useVegMode = () => useStored(VEG) === true;
export const setVegMode = (on) => write(VEG, on ? true : null);
