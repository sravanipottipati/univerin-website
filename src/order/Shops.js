// The shops near the buyer, and search for a dish or shop. No login needed.
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, pub, money } from './api';
import { useBuyer } from './OrderApp';
import { orderAgain, useCart } from './again';
import { usePlace, useVegMode } from './store';
import { closedText, isVeg } from './shopState';
import Place from './Place';
import { t } from './i18n';

const KINDS = [['', 'All'], ['restaurant', 'Restaurants'], ['bakery', 'Bakeries'], ['cafe', 'Cafés'], ['juice_shop', 'Juices']];
const where = (place) => (place?.lat != null ? `lat=${place.lat}&lng=${place.lng}` : `town=${encodeURIComponent(place?.town || '')}`);

export function ShopCard({ s }) {
  const items = (s.products || []).filter((p) => !p.is_draft);
  const pureVeg = items.length > 0 && items.every(isVeg);
  return (
    <Link to={`/order/shop/${s.id}`} className={`ow-shop${s.is_open === false ? ' shut' : ''}`}>
      <div className="ow-shop-pic">{s.banner_image ? <img src={s.banner_image} alt="" loading="lazy" /> : <span>{(s.shop_name || '?').slice(0, 1)}</span>}
        {s.is_open === false ? <em>{closedText(s)}</em> : null}{pureVeg ? <i className="ow-pureveg">{t('Pure veg')}</i> : null}</div>
      <h3>{s.shop_name}</h3>
      <p>{[s.rating && Number(s.rating) > 0 ? `★ ${Number(s.rating).toFixed(1)}` : null, s.distance != null && s.distance < 900 ? `${s.distance} km` : null, s.estimated_delivery_time ? `${s.estimated_delivery_time} min` : null].filter(Boolean).join(' · ')}</p>
      {Number(s.min_order_value) > 0 ? <small>{t('Free delivery above {amount}', { amount: money(s.min_order_value) })}</small> : null}
    </Link>
  );
}

function Again() {
  const buyer = useBuyer(); const cart = useCart(); const go = useNavigate();
  const [rows, setRows] = useState([]); const [busy, setBusy] = useState(''); const [usual, setUsual] = useState(null);
  useEffect(() => {
    if (!buyer) { setRows([]); setUsual(null); return undefined; }
    let live = true;
    api('/orders/again/').then((d) => live && setRows(d.orders || [])).catch(() => {});
    api('/orders/usual/').then((d) => live && setUsual((d.usual || [])[0] || null)).catch(() => {});
    return () => { live = false; };
  }, [buyer]);
  const tap = (id) => { setBusy(id); orderAgain(id, cart, go).catch((e) => window.alert(e.message)).finally(() => setBusy('')); };
  const why = usual && (usual.why_kind === 'day' ? t('You often order this on {day}', { day: t(usual.why_day) })
    : usual.why_kind === 'hour' ? t('You often order this around {time}', { time: usual.why_time }) : t('You have ordered this {n} times', { n: usual.times }));
  if (!rows.length && !usual) return null;
  return (
    <section className="ow-again">
      {usual ? <div className="ow-card ow-usual"><p className="ow-usual-h">✨ {t('Your usual')}</p>
        <b>{usual.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</b>
        <p className="ow-muted">{usual.shop_name} · {money(usual.food_total)}</p><p className="ow-usual-why">{why}</p>
        <button type="button" className="ow-btn wide" disabled={busy === usual.order_id} onClick={() => tap(usual.order_id)}>⚡ {t('Order in one tap')}</button></div> : null}
      {rows.length ? <><h2 className="ow-h2">{t('Order again')}</h2>
      <div className="ow-again-row">{rows.map((r) => (
        <div key={r.order_id} className={`ow-card ow-againcard${r.is_open ? '' : ' shut'}`}>
          <b>{r.shop_name}</b>
          <p className="ow-muted">{r.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</p>
          <div className="ow-row"><span className="ow-price">{money(r.food_total)}</span>
            {r.is_open ? <button type="button" className="ow-btn" disabled={busy === r.order_id} onClick={() => tap(r.order_id)}>{t('Add to cart')}</button>
              : <small className="ow-muted">{r.opens_at ? t('Opens {time}', { time: r.opens_at }) : t('Closed now')}</small>}</div>
        </div>))}</div></> : null}
    </section>
  );
}

export default function Shops() {
  const place = usePlace();
  const [kind, setKind] = useState(''); const [shops, setShops] = useState(null); const [err, setErr] = useState('');
  const [q, setQ] = useState(''); const [found, setFound] = useState(null);

  useEffect(() => {
    if (!place) { setShops(null); return undefined; }
    let live = true; setShops(null); setErr('');
    pub(`/vendors/nearby/?${where(place)}&radius=10${kind ? `&category=${kind}` : ''}`)
      .then((d) => live && setShops(d.shops || [])).catch((e) => live && setErr(e.message));
    return () => { live = false; };
  }, [place, kind]);

  useEffect(() => {
    const text = q.trim();
    if (text.length < 2 || !place) { setFound(null); return undefined; }
    let live = true;
    const t = setTimeout(() => pub(`/vendors/search/?q=${encodeURIComponent(text)}&${where(place)}`)
      .then((d) => live && setFound(d)).catch(() => live && setFound({ shops: [], products: [] })), 350);
    return () => { live = false; clearTimeout(t); };
  }, [q, place]);

  const vegMode = useVegMode();
  const shown = (shops || []).filter((s) => !vegMode || !(s.products || []).length || (s.products || []).some((p) => !p.is_draft && isVeg(p)));
  const open = shown.filter((s) => s.is_open !== false); const shut = shown.filter((s) => s.is_open === false);
  return (
    <>
      <section className="ow-hero">
        <h1>{t('Order food from your town')}</h1>
        <p>{t('Restaurants, bakeries, cafés and juice shops near you, delivered by a partner from your town.')}</p>
        <Place place={place} />
      </section>

      <Again />
      {place ? (
        <>
          <div className="ow-search"><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Search for biryani, cake, a shop…')} aria-label={t('Search')} maxLength={60} /></div>
          {found ? (
            <section className="ow-found" aria-live="polite">
              {!found.products?.length && !found.shops?.length ? <p className="ow-muted">{t('Nothing found for “{q}”.', { q: q.trim() })}</p> : null}
              {found.products?.length ? <ul className="ow-dishes">{found.products.filter((p) => !vegMode || isVeg(p)).slice(0, 30).map((p) => (
                <li key={p.id}><Link to={`/order/shop/${p.shop_id}`}><b>{p.name}</b><span>{p.shop_name}</span><span className="ow-price">{money(p.price)}</span></Link></li>))}</ul> : null}
              {found.shops?.length ? <div className="ow-grid">{found.shops.slice(0, 12).map((s) => <ShopCard key={s.id} s={s} />)}</div> : null}
            </section>
          ) : (
            <>
              <div className="ow-chips" role="tablist">{KINDS.map(([k, label]) => <button key={k} type="button" role="tab" aria-selected={kind === k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{t(label)}</button>)}</div>
              {err ? <p className="ow-err">{err}</p> : null}
              {shops === null && !err ? <p className="ow-muted">{t('Loading shops…')}</p> : null}
              {shops && !shops.length ? <p className="ow-muted">{t('No shops deliver here yet. UNIVERIN is coming to more towns soon.')}</p> : null}
              {open.length ? <div className="ow-grid">{open.map((s) => <ShopCard key={s.id} s={s} />)}</div> : null}
              {shut.length ? <><h2 className="ow-h2">{t('Closed right now')}</h2><div className="ow-grid">{shut.map((s) => <ShopCard key={s.id} s={s} />)}</div></> : null}
            </>
          )}
        </>
      ) : <p className="ow-muted ow-center">{t('Share your location or type your town to see the shops that deliver to you.')}</p>}
    </>
  );
}
