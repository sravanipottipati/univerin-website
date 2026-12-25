// "Order again" on the website: fill the browser's cart with a past order, then open the cart.
import { api } from './api';
import { fillCart, useCart } from './store';
import { t } from './i18n';

export async function orderAgain(orderId, cart, go) {
  const d = await api(`/orders/again/${orderId}/lines/`);
  if (cart?.lines?.length && cart.shop?.id !== d.shop.id && !window.confirm(t('Your cart has food from {a}. Replace it with this order?', { a: cart.shop.name }))) return;
  fillCart(d.shop, d.lines);
  if (d.left_out?.length) window.alert(t('Not available now, so left out: {list}', { list: d.left_out.join(', ') }));
  go('/order/checkout');
}
export { useCart };
