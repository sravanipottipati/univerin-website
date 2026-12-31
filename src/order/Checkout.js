// Cart, address, bill and online payment. Only the server decides that a payment worked:
// after Razorpay we ask the server to verify it (place-after-payment), or to check it again (recover-checkout).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from './api';
import { changeQty, clearCart, estimateBill, setPlace, useCart, usePlace } from './store';
import { locate } from './Place';
import { PinMap } from './map';
import { useBuyer } from './OrderApp';
import Login from './Login';
import { t } from './i18n';

const PENDING = 'univerin_web_pending';
const readPending = () => { try { return JSON.parse(localStorage.getItem(PENDING)) || null; } catch { return null; } };
const savePending = (p) => { try { if (p) localStorage.setItem(PENDING, JSON.stringify(p)); else localStorage.removeItem(PENDING); } catch { /* private mode */ } };
const DRAFT = 'univerin_web_address';

let script = null;
const loadRazorpay = () => {
  if (window.Razorpay) return Promise.resolve();
  if (!script) {
    script = new Promise((ok, fail) => {
      const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = ok; s.onerror = () => { script = null; fail(new Error('Could not open the payment page. Please check the internet and try again.')); };
      document.body.appendChild(s);
    });
  }
  return script;
};

const Row = ({ label, value, strong, green }) => <div className={`ow-billrow${strong ? ' strong' : ''}${green ? ' green' : ''}`}><span>{label}</span><span>{value}</span></div>;

export default function Checkout() {
  const cart = useCart(); const place = usePlace(); const buyer = useBuyer(); const go = useNavigate();
  const [open, setOpen] = useState(null);          // can this buyer pay on the website (server switch)
  const [draft, setDraft] = useState(() => { try { return JSON.parse(localStorage.getItem(DRAFT)) || {}; } catch { return {}; } });
  const [quote, setQuote] = useState(null); const [coupon, setCoupon] = useState('auto'); const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(''); const [err, setErr] = useState(''); const [confirmTotal, setConfirmTotal] = useState(null);
  const [locBusy, setLocBusy] = useState(false);
  const working = useRef(false);
  const [saved, setSaved] = useState([]);
  const [slots, setSlots] = useState([]); const [when, setWhen] = useState(''); const [day, setDay] = useState('today');   // scheduled orders

  const set = (k, v) => setDraft((d) => { const n = { ...d, [k]: v }; try { localStorage.setItem(DRAFT, JSON.stringify(n)); } catch { /* */ } return n; });
  const gps = place?.lat != null ? place : null;

  useEffect(() => {
    let live = true;
    api('/orders/web/status/').then((d) => live && setOpen(d)).catch(() => live && setOpen({ ordering: false, message: 'Could not check. Please try again.' }));
    return () => { live = false; };
  }, [buyer]);

  // The bill from the server when the new billing is on; otherwise the app's usual bill (estimateBill).
  const items = cart.lines.map((l) => ({ product_id: l.product_id, variant_id: l.variant_id || null, quantity: l.qty, ...(l.selection?.length ? { customisation: l.selection } : {}) }));
  const quoteKey = JSON.stringify([cart.shop?.id, gps?.lat, gps?.lng, items, coupon, !!buyer]);
  useEffect(() => {
    if (!buyer || !cart.shop || !items.length || !gps) { setQuote(null); return undefined; }
    let live = true;
    api('/billing/quote/', { method: 'POST', body: { vendor_id: cart.shop.id, items, delivery_latitude: gps.lat, delivery_longitude: gps.lng, coupon_code: coupon } })
      .then((d) => live && setQuote(d?.enabled ? { b: d.breakdown, coupon: d.coupon, error: d.coupon_error, available: d.available_coupons || [] } : null))
      .catch((e) => live && setQuote(e.data?.enabled && e.data?.serviceable === false ? { far: true } : null));
    return () => { live = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteKey]);

  useEffect(() => {          // the buyer's saved addresses from the app, to fill the text quickly
    if (!buyer) { setSaved([]); return undefined; }
    let live = true;
    api('/users/addresses/').then((d) => live && setSaved((Array.isArray(d) ? d : d.addresses || d.results || []).slice(0, 4))).catch(() => {});
    return () => { live = false; };
  }, [buyer]);

  useEffect(() => {          // scheduled orders: the shop's free times, only when switched on for this buyer
    if (!buyer || !cart.shop?.id) { setSlots([]); return undefined; }
    let live = true;
    api(`/orders/schedule/${cart.shop.id}/`).then((d) => live && setSlots(d.enabled ? d.slots || [] : [])).catch(() => live && setSlots([]));
    return () => { live = false; };
  }, [buyer, cart.shop?.id]);

  const finish = useCallback((order) => {
    savePending(null); clearCart();
    go(`/order/done/${order.id}`, { replace: true, state: { order } });
  }, [go]);

  // Ask the server again about a payment that started earlier (closed tab, lost internet).
  const recheck = useCallback(async (pending, quiet) => {
    try {
      const d = await api('/orders/payment/recover-checkout/', { method: 'POST', body: { razorpay_order_id: pending.razorpay_order_id } });
      if (d.order?.id) { finish(d.order); return true; }
    } catch (e) {
      if (e.data?.status === 'unpaid') { savePending(null); if (!quiet) setErr('The payment was not completed. No money was taken. You can try again.'); return false; }
      if (e.data?.status === 'pending' || e.status === 0 || e.status >= 500) { if (!quiet) setErr('Your payment is still being confirmed. Please do not pay again. Check again in a minute.'); return false; }
      if (e.status === 404) { savePending(null); return false; }
      if (!quiet) setErr(e.message);
    }
    return false;
  }, [finish]);

  const pendingNow = readPending();
  useEffect(() => { if (buyer && pendingNow) recheck(pendingNow, true); /* once, when the page opens */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buyer]);

  const fresh = async () => {
    setLocBusy(true); setErr('');
    try { setPlace(await locate()); } catch (e) { setErr(e.message); } finally { setLocBusy(false); }
  };

  if (!cart.lines.length && !pendingNow) {
    return <section className="ow-card ow-center"><h1>{t('Your cart is empty')}</h1><p className="ow-muted">{t('Add food from a shop near you.')}</p><Link className="ow-btn" to="/order">{t('See shops')}</Link></section>;
  }

  const est = estimateBill(cart, gps);
  const b = quote?.b;
  const total = b ? Number(b.customer_total) : est.total;
  const far = quote?.far || (!b && est.outOfRange);
  const address = [draft.house, draft.street, draft.landmark ? `Landmark: ${draft.landmark}` : ''].map((x) => (x || '').trim()).filter(Boolean).join(', ');
  const receiver = draft.forFamily ? (draft.receiver || '').replace(/\D/g, '') : '';

  const pay = async (acceptedPaise) => {
    if (working.current) return;
    setErr('');
    if (readPending()) { setErr('An earlier payment is still being checked. Tap “Check payment” first, so you are not charged twice.'); return; }
    if (!gps) { setErr('Please share your delivery location first.'); return; }
    if (far) { setErr('This shop does not deliver to your location.'); return; }
    if (!(draft.house || '').trim() || !(draft.street || '').trim()) { setErr('Please fill your house or flat number and street or area.'); return; }
    if ((draft.landmark || '').trim().length < 3) { setErr('Please add a landmark near your house, for example “near Rama temple, blue gate”.'); return; }   // 31 Dec 2026
    if (receiver && !/^[6-9]\d{9}$/.test(receiver.slice(-10))) { setErr('The receiver’s number must be a 10-digit mobile number.'); return; }
    working.current = true; setBusy('Preparing payment…');
    try {
      const d = await api('/orders/payment/create-razorpay/', { method: 'POST', body: {
        channel: 'web', vendor_id: cart.shop.id, ...(when ? { scheduled_for: when } : {}), coupon_code: b ? (quote?.coupon?.code || '') : '', items,
        delivery_address: address, delivery_latitude: gps.lat, delivery_longitude: gps.lng, notes: (draft.note || '').trim(), receiver_phone: receiver.slice(-10), receiver_name: receiver ? (draft.receiverName || '').trim() : '' } });
      const paise = Number(d.amount);
      if (!Number.isSafeInteger(paise) || paise <= 0) throw new Error('Could not get the amount. Please try again.');
      const shown = b ? Math.round(total * 100) : Math.round(total) * 100;
      if (paise !== shown && paise !== acceptedPaise) { setConfirmTotal(paise); return; }   // the buyer sees the server's total first
      setConfirmTotal(null);
      const pending = { razorpay_order_id: d.razorpay_order_id, amount_paise: paise, at: Date.now() };
      savePending(pending);
      await loadRazorpay();
      setBusy('Waiting for payment…');
      await new Promise((resolve) => {
        const rz = new window.Razorpay({
          key: d.key_id, order_id: d.razorpay_order_id, amount: paise, currency: 'INR', name: 'UNIVERIN', description: d.shop_name || cart.shop.name,
          prefill: { contact: buyer?.user?.phone_number || '', name: buyer?.user?.full_name || '' }, theme: { color: '#1669ef' },
          handler: async (r) => {
            setBusy('Confirming your payment…');
            try {
              const done = await api('/orders/payment/place-after-payment/', { method: 'POST', body: { razorpay_order_id: r.razorpay_order_id, razorpay_payment_id: r.razorpay_payment_id, razorpay_signature: r.razorpay_signature } });
              if (done.order?.id) finish(done.order); else await recheck(pending);
            } catch { await recheck(pending); }
            resolve();
          },
          modal: { ondismiss: async () => { setBusy('Checking…'); await recheck(pending); resolve(); } },
        });
        rz.on('payment.failed', () => { /* Razorpay shows the reason and lets the buyer retry inside its window */ });
        rz.open();
      });
    } catch (e) {
      setErr(e.message);
      if (e.data?.location_rough) { try { document.querySelector('.ow-map')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch { /* */ } }
    } finally { working.current = false; setBusy(''); }
  };

  return (
    <div className="ow-check">
      <div className="ow-col">
        <section className="ow-card">
          <h2>{cart.shop?.name}</h2>
          <ul className="ow-lines">{cart.lines.map((l) => (
            <li key={l.key}><div><b>{l.name}</b>{l.labels?.length ? <small>{l.labels.join(' · ')}</small> : null}</div>
              <span className="ow-qty small"><button type="button" onClick={() => changeQty(l.key, -1)} aria-label={t('One less')}>−</button><b>{l.qty}</b><button type="button" onClick={() => changeQty(l.key, 1)} aria-label={t('One more')}>+</button></span>
              <span className="ow-price">{money(l.unit * l.qty)}</span></li>))}</ul>
          <Link className="ow-link" to={`/order/shop/${cart.shop?.id}`}>{t('+ Add more items')}</Link>
        </section>

        {!buyer ? <Login /> : (
          <section className="ow-card">
            <h2>{t('Deliver to')}</h2>
            <p className="ow-muted">{gps?.pinned ? t('Pin placed. The delivery partner comes to this point.') : t('Drag the pin to your door, or tap the map. The delivery partner comes to this point.')}</p>
            <PinMap at={gps || (cart.shop?.lat ? { lat: cart.shop.lat, lng: cart.shop.lng } : { lat: 14.4426, lng: 79.9865 })}
              onMove={(p) => setPlace({ ...p, accuracy: 0, pinned: true, label: 'Pin on the map' })} />
            <div className="ow-row"><button type="button" className="ow-btn line" onClick={fresh} disabled={locBusy}>{locBusy ? t('Finding you…') : t('◎ Use my current location')}</button>
              {gps && !gps.pinned && gps.accuracy ? <span className="ow-small">{t('Within about {n} m', { n: gps.accuracy })}</span> : null}</div>
            {!gps ? <p className="ow-warn">{t('Place the pin on your home to see the delivery fee and pay.')}</p> : null}
            {gps && !gps.pinned && gps.accuracy > 300 ? <p className="ow-warn">{t('Your location looks rough. Please drag the pin to your exact home.')}</p> : null}
            {saved.length ? <div className="ow-saved-addr"><span className="ow-small">{t('Your saved addresses:')}</span>{saved.map((a) => (
              <button key={a.id} type="button" className="ow-chip" onClick={() => { set('house', ''); set('street', a.full_address); }}>{a.label || t('Address')}: {String(a.full_address).slice(0, 40)}</button>))}</div> : null}
            <label className="ow-lab">{t('House / flat number')}<input className="ow-in" value={draft.house || ''} onChange={(e) => set('house', e.target.value)} maxLength={80} autoComplete="address-line1" /></label>
            <label className="ow-lab">{t('Street / area')}<input className="ow-in" value={draft.street || ''} onChange={(e) => set('street', e.target.value)} maxLength={120} autoComplete="address-line2" /></label>
            <label className="ow-lab">{t('Landmark (near your house)')}<input className="ow-in" value={draft.landmark || ''} onChange={(e) => set('landmark', e.target.value)} maxLength={80} placeholder={t('e.g. near Rama temple, blue gate')} /></label>
            <label className="ow-check-row"><input type="checkbox" checked={!!draft.forFamily} onChange={(e) => set('forFamily', e.target.checked)} /> <b>{t('Ordering for someone else?')}</b> <span className="ow-muted">{t('Family, friends or parents in another place')}</span></label>
            {draft.forFamily ? <div className="ow-family">
              <label className="ow-lab">{t('Their name')}<input className="ow-in" value={draft.receiverName || ''} onChange={(e) => set('receiverName', e.target.value)} maxLength={60} placeholder={t('e.g. Amma')} /></label>
              <label className="ow-lab">{t('Their mobile number')}<input className="ow-in" inputMode="numeric" value={draft.receiver || ''} onChange={(e) => set('receiver', e.target.value.replace(/[^\d ]/g, '').slice(0, 12))} /></label>
              <p className="ow-small">{t('The delivery partner calls this number. After paying you can send them live tracking on WhatsApp.')}</p>
            </div> : null}
            <label className="ow-lab">{t('Note for the restaurant (optional)')}<input className="ow-in" value={draft.note || ''} onChange={(e) => set('note', e.target.value)} maxLength={200} placeholder={t('Less spicy, no onion…')} /></label>
          </section>
        )}
      </div>

      <aside className="ow-col">
        {buyer && slots.length ? (
          <section className="ow-card">
            <h2>{t('When?')}</h2>
            <div className="ow-when">
              <button type="button" className={!when ? 'on' : ''} onClick={() => setWhen('')}><b>{t('As soon as possible')}</b><small>{t('Cooking starts after the restaurant accepts')}</small></button>
              <button type="button" className={when ? 'on' : ''} onClick={() => { const first = slots.find((s) => s.day === day) || slots[0]; setDay(first.day); setWhen(first.at); }}><b>{t('Schedule for later')}</b><small>{t('Pay now, get it at your time')}</small></button>
            </div>
            {when ? <>
              <div className="ow-chips">{['today', 'tomorrow'].filter((d) => slots.some((s) => s.day === d)).map((d) => (
                <button key={d} type="button" className={day === d ? 'on' : ''} onClick={() => { setDay(d); setWhen(slots.find((s) => s.day === d).at); }}>{t(d === 'today' ? 'Today' : 'Tomorrow')}</button>))}</div>
              <select className="ow-in" value={when} onChange={(e) => setWhen(e.target.value)} aria-label={t('Delivery time')}>
                {slots.filter((s) => s.day === day).map((s) => <option key={s.at} value={s.at}>{s.time}</option>)}</select>
              <p className="ow-small">{t('The restaurant starts cooking at the right time, so your food arrives hot.')}</p>
            </> : null}
          </section>) : null}

        {buyer && quote && (quote.coupon || quote.available.length || quote.error || coupon !== 'auto') ? (
          <section className="ow-card">
            <h2>{t('Offers')}</h2>
            {quote.coupon ? <div className="ow-applied"><div><b>{quote.coupon.code} · {t('You save {amount}', { amount: money(quote.coupon.discount) })}</b><small>{quote.coupon.headline}</small></div><button type="button" className="ow-link red" onClick={() => setCoupon('')}>{t('Remove')}</button></div> : null}
            {quote.error ? <p className="ow-err">{quote.error}</p> : null}
            {quote.available.filter((c) => c.code !== quote.coupon?.code).map((c) => <button key={c.code} type="button" className="ow-offer" onClick={() => setCoupon(c.code)}><span><b>{c.code}</b><small>{c.headline}</small></span><em>{t('Apply')}</em></button>)}
            <form className="ow-row" onSubmit={(e) => { e.preventDefault(); if (typed) { setCoupon(typed); setTyped(''); } }}>
              <input className="ow-in" value={typed} onChange={(e) => setTyped(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder={t('Coupon code')} aria-label={t('Coupon code')} />
              <button type="submit" className="ow-btn line" disabled={!typed}>{t('Apply')}</button></form>
          </section>) : null}

        <section className="ow-card ow-bill">
          <h2>{t('Bill')}</h2>
          {b ? <>
            <Row label={t('Items total')} value={money(b.food_value)} />
            {Number(b.restaurant_discount) > 0 ? <Row label={t('Restaurant discount')} value={`−${money(b.restaurant_discount)}`} green /> : null}
            <Row label={t('Delivery fee')} value={b.free_delivery ? t('FREE') : money(b.customer_delivery_fee)} green={b.free_delivery} />
            {Number(b.platform_fee) > 0 ? <Row label={t('Platform fee')} value={money(b.platform_fee)} /> : null}
            {/* Founder, 30 Dec 2026: all GST in one line. */}
            <Row label={t('Taxes (GST)')} value={money(Number(b.restaurant_gst || 0) + Number(b.delivery_gst || 0) + Number(b.platform_gst || 0))} />
            {Number(b.univerin_discount) > 0 ? <Row label={t('UNIVERIN offer')} value={`−${money(b.univerin_discount)}`} green /> : null}
          </> : <>
            <Row label={t('Items total')} value={money(est.items)} />
            <Row label={est.km != null ? t('Delivery fee ({km} km)', { km: est.km }) : t('Delivery fee')} value={est.free ? t('FREE') : gps ? money(est.fee) : t('After location')} green={est.free} />
            <Row label={t('Platform fee (incl. GST)')} value={money(est.platform)} />
          </>}
          <Row label={t('To pay')} value={money(total)} strong />
          {b && (Number(b.restaurant_discount) + Number(b.univerin_discount)) > 0 ? <p className="ow-saved">{t('You saved {amount} on this order', { amount: money(Number(b.restaurant_discount) + Number(b.univerin_discount)) })}</p> : null}
          {far ? <p className="ow-err">{t('This shop does not deliver to your location.')}</p> : null}

          {when ? <p className="ow-sched">🕐 {t('Delivery {day} at {time}', { day: t(slots.find((s) => s.at === when)?.day === 'tomorrow' ? 'tomorrow' : 'today'), time: slots.find((s) => s.at === when)?.time || '' })}</p> : null}
          {pendingNow ? <div className="ow-warn">{t('An earlier payment is being checked.')} <button type="button" className="ow-link" onClick={() => recheck(pendingNow)}>{t('Check payment')}</button></div> : null}
          {open && !open.ordering ? <p className="ow-warn">{t(open.message || 'Ordering on the website opens soon. Please order from the UNIVERIN app.')}</p> : null}
          {confirmTotal ? <p className="ow-warn">{t('The final total is {amount}. Tap Pay again to continue.', { amount: money(confirmTotal / 100) })}</p> : null}
          {err ? <p className="ow-err" role="alert">{err}</p> : null}
          {buyer ? <button type="button" className="ow-btn wide ow-pay" disabled={!!busy || !open?.ordering || far || !gps}
            onClick={() => pay(confirmTotal)}>{busy || t('Pay {amount} online', { amount: money(confirmTotal ? confirmTotal / 100 : total) })}</button>
            : <p className="ow-muted">{t('Log in to pay.')}</p>}
          <p className="ow-small">{t('UPI, cards and wallets through Razorpay. Cash on delivery is not available on the website yet.')}</p>
        </section>
      </aside>
    </div>
  );
}
