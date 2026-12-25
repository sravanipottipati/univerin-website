// univerin.in/town/<name> (25 Dec 2026): food delivery in one town, for people and for Google.
// Real shops from the server, open ones first; tapping a shop opens its menu.
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Top, Foot } from '../SiteFrame';
import PlayButton from '../PlayButton';
import useTowns from './useTowns';
import useOrderingOpen from '../order/useOpen';
import { ShopCard } from '../order/Shops';
import '../Home.css';
import '../order/order.css';

const BASE = process.env.REACT_APP_API_URL || 'https://api.univerin.in/api';

function setMeta(title, description) {
  document.title = title;
  let m = document.querySelector('meta[name="description"]');
  if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); }
  m.content = description;
}

export default function TownPage() {
  const { slug } = useParams(); const towns = useTowns(); const ordering = useOrderingOpen();
  const town = (towns || []).find((t) => t.slug === slug);
  const [shops, setShops] = useState(null);
  useEffect(() => {
    if (!town) return undefined;
    setMeta(`Food delivery in ${town.name} | UNIVERIN`,
      `Order food from ${town.shops} restaurants, bakeries, cafés and juice shops in ${town.name}${town.district ? `, ${town.district}` : ''}. Delivered by a partner from ${town.name}. Follow it live on the map.`);
    let live = true;
    fetch(`${BASE}/vendors/nearby/?town=${encodeURIComponent(town.name)}&radius=10`).then((r) => r.json()).then((d) => live && setShops(d.shops || [])).catch(() => live && setShops([]));
    return () => { live = false; };
  }, [town]);

  const open = (shops || []).filter((s) => s.is_open !== false); const shut = (shops || []).filter((s) => s.is_open === false);
  return (
    <div className="home town-page">
      <Top />
      <main className="town-in">
        {towns === null ? <p className="ow-muted">Loading…</p> : !town ? (
          <section><h1>We are not in this town yet</h1><p className="lead">UNIVERIN is coming to more towns soon.</p>
            <p className="town-list">{(towns || []).map((t) => <Link key={t.slug} to={`/town/${t.slug}`}>{t.name}</Link>)}</p></section>
        ) : (
          <>
            <section className="town-hero">
              <p className="town-kicker">{town.district || 'UNIVERIN'}</p>
              <h1>Food delivery in {town.name}</h1>
              <p className="lead">{town.status === 'launching' ? `UNIVERIN is starting in ${town.name} soon.` : `${town.open_now} of ${town.shops} restaurants and shops are open right now. A delivery partner from ${town.name} brings your food home.`}</p>
              <div className="hero-cta">{ordering ? <Link className="order-now" to="/order">Order online now</Link> : null}<PlayButton /></div>
            </section>
            {shops === null ? <p className="ow-muted">Loading shops…</p> : null}
            {open.length ? <><h2 className="ow-h2">Open now in {town.name}</h2><div className="ow-grid">{open.map((s) => <ShopCard key={s.id} s={s} />)}</div></> : null}
            {shut.length ? <><h2 className="ow-h2">Closed right now</h2><div className="ow-grid">{shut.map((s) => <ShopCard key={s.id} s={s} />)}</div></> : null}
            {(towns || []).length > 1 ? <p className="town-list">Also in: {(towns || []).filter((t) => t.slug !== slug).map((t) => <Link key={t.slug} to={`/town/${t.slug}`}>{t.name}</Link>)}</p> : null}
          </>
        )}
      </main>
      <Foot />
    </div>
  );
}
