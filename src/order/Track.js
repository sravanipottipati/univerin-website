// Follow one order (25 Dec 2026): steps, time left, the delivery code, and the partner on the map.
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api, money } from './api';
import { TrackMap } from './map';
import { orderAgain, useCart } from './again';
import { t } from './i18n';

export const STEPS = [['placed', 'Order placed'], ['accepted', 'Accepted'], ['preparing', 'Being prepared'], ['dispatched', 'On the way'], ['delivered', 'Delivered']];
export const stepOf = (o) => {
  if (o.status === 'delivered' || o.dp_status === 'delivered') return 4;
  if (o.status === 'dispatched' || ['picked_up', 'arrived_at_buyer'].includes(o.dp_status)) return 3;
  if (o.status === 'preparing') return 2;
  if (o.status === 'accepted') return 1;
  return 0;
};
const WHY = {
  waiting_shop: ['The restaurant has not accepted yet. If they do not accept in {n} min, we cancel and refund you automatically.'],
  kitchen_busy: ['The restaurant is busy. Your food needs about {n} more minutes.'],
  finding_rider: ['Your food is ready. We are finding the nearest delivery partner.'],
  rider_to_shop: ['Your delivery partner is on the way to the restaurant.', 'Your delivery partner is on the way to the restaurant, about {n} min away.'],
  other_drop: ['Your partner drops one more order nearby first. About {n} min to you.'],
  almost_there: ['Running a few minutes late. Your partner is almost there.'],
};
export const whyText = (d) => { const w = WHY[d.reason]; if (!w) return ''; return t(d.minutes != null && w[1] ? w[1] : w[0], { n: d.minutes ?? '' }); };
const time = (iso) => (iso ? new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : '');
const Row = ({ label, value, green, strong }) => <div className={`ow-billrow${strong ? ' strong' : ''}${green ? ' green' : ''}`}><span>{label}</span><span>{value}</span></div>;

// "Share with family on WhatsApp" (25 Dec 2026): a link the family opens without the app.
function ShareButton({ order }) {
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const go = async () => {
    setBusy(true); setMsg('');
    try {
      const d = await api(`/orders/${order.id}/share/`, { method: 'POST' });
      const who = order.receiver_name ? `${order.receiver_name}, ` : '';
      const text = t('{who}your food from {shop} is on its way. Follow it live here: {url}', { who, shop: order.shop_name, url: d.url });
      if (navigator.share) { try { await navigator.share({ text }); return; } catch { /* closed: fall back to WhatsApp */ } }
      window.open(`https://wa.me/${order.receiver_phone ? `91${order.receiver_phone}` : ''}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    } catch (e) { setMsg(e.status === 403 ? '' : e.message); } finally { setBusy(false); }
  };
  return (
    <div className="ow-card ow-sharecard">
      <b>{order.receiver_name ? t('Send tracking to {name}', { name: order.receiver_name }) : t('Ordering for family?')}</b>
      <p className="ow-muted">{t('They can follow the rider and see the delivery code, without the app.')}</p>
      <button type="button" className="ow-btn ow-wa" onClick={go} disabled={busy}>{t('Share on WhatsApp')}</button>
      {msg ? <p className="ow-err">{msg}</p> : null}
    </div>
  );
}

export default function Track() {
  const { id } = useParams(); const { state } = useLocation(); const go = useNavigate(); const cart = useCart();
  const [o, setO] = useState(state?.order || null); const [err, setErr] = useState(''); const [rider, setRider] = useState(null);
  const fresh = !!state?.order;
  const ended = o && ['delivered', 'cancelled', 'rejected'].includes(o.status);

  useEffect(() => {
    let live = true;
    const load = () => api(`/orders/${id}/`).then((d) => { if (live) { setO(d); setErr(''); } }).catch((e) => live && setErr(e.message));
    load(); const t = setInterval(() => { if (!document.hidden) load(); }, 12000);
    return () => { live = false; clearInterval(t); };
  }, [id]);

  const moving = o && !ended && ['accepted', 'arrived_at_shop', 'picked_up', 'arrived_at_buyer'].includes(o.dp_status);
  useEffect(() => {
    if (!moving) { setRider(null); return undefined; }
    let live = true;
    const load = () => api(`/orders/${id}/tracking/`).then((d) => live && setRider(d.tracking_available ? { lat: Number(d.latitude), lng: Number(d.longitude) } : null)).catch(() => {});
    load(); const t = setInterval(() => { if (!document.hidden) load(); }, 8000);
    return () => { live = false; clearInterval(t); };
  }, [id, moving]);

  if (!o) return err ? <p className="ow-err ow-center">{err} <Link to="/order/orders">{t('My orders')}</Link></p> : <p className="ow-muted ow-center">{t('Loading your order…')}</p>;
  const step = stepOf(o); const stopped = ['cancelled', 'rejected'].includes(o.status);
  const b = o.bill;
  const eta = o.eta?.eta_minutes; const ready = o.eta?.ready_in_minutes;
  const sched = o.schedule?.scheduled_for && step < 3 && !stopped ? o.schedule : null;   // scheduled order, not on the way yet

  return (
    <div className="ow-check">
      <div className="ow-col">
        <section className="ow-card ow-track">
          {fresh && step === 0 ? <p className="ow-saved">{t('✓ Payment received. Your order is placed.')}</p> : null}
          <h1>{sched ? t('Scheduled for {day} at {time}', { day: sched.day === 'today' ? t('today') : sched.day, time: sched.time }) : stopped ? (o.status === 'rejected' ? t('The restaurant could not take this order') : t('Order cancelled')) : step === 4 ? t('Delivered. Enjoy your food!') : step === 3 ? (eta != null ? t('Arriving in about {n} min', { n: Math.max(1, eta) }) : t('On the way to you')) : step >= 1 ? (ready != null ? t('Food ready in about {n} min', { n: Math.max(1, ready) }) : t('The restaurant is preparing your food')) : t('Waiting for the restaurant to accept')}</h1>
          <p className="ow-muted">{o.shop_name} · {t('Order {n}', { n: o.order_number || '' })} · {time(o.created_at)}</p>
          {stopped ? (o.refund ? <p className="ow-warn">{t('Refund {stage}{amount}. The money goes back to the same UPI, card or wallet.', { stage: t(({ requested: 'requested', approved: 'approved', started: 'started', completed: 'paid', paid: 'paid', not_approved: 'not approved — please contact help' })[o.refund.stage] || 'started'), amount: o.refund.amount ? ` · ${money(o.refund.amount)}` : '' })}</p> : <p className="ow-warn">{t('If you paid, the money goes back to the same UPI, card or wallet.')}</p>) : (
            <ol className="ow-steps">{STEPS.map(([k, label], i) => <li key={k} className={i < step ? 'done' : i === step ? 'now' : ''}><i />{t(label)}</li>)}</ol>)}
          {o.delay && whyText(o.delay) ? <div className="ow-why" role="status"><b>{t('Why the wait?')}</b> {whyText(o.delay)}</div> : null}
          {o.delivery_otp ? <div className="ow-otpbox"><span>{t('Share this code with the delivery partner when you get your food')}</span><b>{o.delivery_otp}</b></div> : null}
        </section>
        {!ended && (o.delivery_point?.lat != null || rider) ? (
          <section className="ow-card ow-mapcard">
            <TrackMap shop={o.shop_point} home={o.delivery_point} rider={rider} />
            <p className="ow-small">{rider ? t('🛵 Your delivery partner, updated every few seconds') : o.dp_status === 'unassigned' || o.dp_status === 'offered' ? t('Finding a delivery partner near the restaurant…') : t('The map shows the restaurant and your home.')}</p>
          </section>) : null}
      </div>
      <aside className="ow-col">
        <section className="ow-card">
          <h2>{t('Your order')}</h2>
          <ul className="ow-lines plain">{(o.items || []).map((it) => <li key={it.id}><div><b>{it.quantity} × {it.product_name}</b>{(it.customisation || []).length ? <small>{it.customisation.map((c) => `${c.group}: ${c.value}`).join(' · ')}</small> : null}</div><span className="ow-price">{money(Number(it.price) * it.quantity)}</span></li>)}</ul>
          {b ? <>
            <Row label={t('Items total')} value={money(b.food_value)} />
            {Number(b.restaurant_discount) > 0 ? <Row label={t('Restaurant discount')} value={`−${money(b.restaurant_discount)}`} green /> : null}
            {Number(b.restaurant_gst) > 0 ? <Row label={t('GST on food')} value={money(b.restaurant_gst)} /> : null}
            <Row label={t('Delivery fee')} value={b.free_delivery ? t('FREE') : money(b.customer_delivery_fee)} green={b.free_delivery} />
            {Number(b.platform_fee) > 0 ? <Row label={t('Platform fee')} value={money(b.platform_fee)} /> : null}
            {Number(b.univerin_discount) > 0 ? <Row label={t('UNIVERIN offer')} value={`−${money(b.univerin_discount)}`} green /> : null}
          </> : <>
            <Row label={t('Items total')} value={money(o.subtotal)} />
            <Row label={t('Delivery fee')} value={Number(o.delivery_fee) ? money(o.delivery_fee) : t('FREE')} green={!Number(o.delivery_fee)} />
            {Number(o.platform_fee) ? <Row label={t('Platform fee')} value={money(o.platform_fee)} /> : null}
          </>}
          <Row label={o.payment_status === 'paid' ? t('Paid online') : t('Total')} value={money(o.total_amount)} strong />
          <p className="ow-small">{t('Deliver to: {address}', { address: o.delivery_address })}</p>
        </section>
        <div className="ow-row">
          {o.status === 'delivered' ? <button type="button" className="ow-btn" onClick={() => orderAgain(o.id, cart, go).catch((e) => window.alert(e.message))}>{t('Order again')}</button> : null}
          <Link className="ow-link" to="/order/orders">{t('All my orders')}</Link>
          <Link className="ow-link" to="/contact-us">{t('Need help?')}</Link>
        </div>
        {!ended && o.can_share ? <ShareButton order={o} /> : null}
      </aside>
    </div>
  );
}
