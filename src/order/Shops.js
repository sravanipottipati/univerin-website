// The shops near the buyer, and search for a dish or shop. No login needed.
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { pub, money } from './api';
import { usePlace } from './store';
import Place from './Place';

const KINDS = [['', 'All'], ['restaurant', 'Restaurants'], ['bakery', 'Bakeries'], ['cafe', 'Cafés'], ['juice_shop', 'Juices']];
const where = (place) => (place?.lat != null ? `lat=${place.lat}&lng=${place.lng}` : `town=${encodeURIComponent(place?.town || '')}`);

export function ShopCard({ s }) {
  return (
    <Link to={`/order/shop/${s.id}`} className={`ow-shop${s.is_open === false ? ' shut' : ''}`}>
      <div className="ow-shop-pic">{s.banner_image ? <img src={s.banner_image} alt="" loading="lazy" /> : <span>{(s.shop_name || '?').slice(0, 1)}</span>}
        {s.is_open === false ? <em>{s.opens_at ? `Opens ${s.opens_at}` : 'Closed now'}</em> : null}</div>
      <h3>{s.shop_name}</h3>
      <p>{[s.rating && Number(s.rating) > 0 ? `★ ${Number(s.rating).toFixed(1)}` : null, s.distance != null && s.distance < 900 ? `${s.distance} km` : null, s.estimated_delivery_time ? `${s.estimated_delivery_time} min` : null].filter(Boolean).join(' · ')}</p>
      {Number(s.min_order_value) > 0 ? <small>Free delivery above {money(s.min_order_value)}</small> : null}
    </Link>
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

  const open = (shops || []).filter((s) => s.is_open !== false); const shut = (shops || []).filter((s) => s.is_open === false);
  return (
    <>
      <section className="ow-hero">
        <h1>Order food from your town</h1>
        <p>Restaurants, bakeries, cafés and juice shops near you, delivered by a partner from your town.</p>
        <Place place={place} />
      </section>

      {place ? (
        <>
          <div className="ow-search"><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for biryani, cake, a shop…" aria-label="Search" maxLength={60} /></div>
          {found ? (
            <section className="ow-found" aria-live="polite">
              {!found.products?.length && !found.shops?.length ? <p className="ow-muted">Nothing found for “{q.trim()}”.</p> : null}
              {found.products?.length ? <ul className="ow-dishes">{found.products.slice(0, 30).map((p) => (
                <li key={p.id}><Link to={`/order/shop/${p.shop_id}`}><b>{p.name}</b><span>{p.shop_name}</span><span className="ow-price">{money(p.price)}</span></Link></li>))}</ul> : null}
              {found.shops?.length ? <div className="ow-grid">{found.shops.slice(0, 12).map((s) => <ShopCard key={s.id} s={s} />)}</div> : null}
            </section>
          ) : (
            <>
              <div className="ow-chips" role="tablist">{KINDS.map(([k, label]) => <button key={k} type="button" role="tab" aria-selected={kind === k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{label}</button>)}</div>
              {err ? <p className="ow-err">{err}</p> : null}
              {shops === null && !err ? <p className="ow-muted">Loading shops…</p> : null}
              {shops && !shops.length ? <p className="ow-muted">No shops deliver here yet. UNIVERIN is coming to more towns soon.</p> : null}
              {open.length ? <div className="ow-grid">{open.map((s) => <ShopCard key={s.id} s={s} />)}</div> : null}
              {shut.length ? <><h2 className="ow-h2">Closed right now</h2><div className="ow-grid">{shut.map((s) => <ShopCard key={s.id} s={s} />)}</div></> : null}
            </>
          )}
        </>
      ) : <p className="ow-muted ow-center">Share your location or type your town to see the shops that deliver to you.</p>}
    </>
  );
}
