// "Live now" on the home page (25 Dec 2026): real towns with how many shops are open right now.
import React from 'react';
import { Link } from 'react-router-dom';
import useTowns from './useTowns';

export default function LiveTowns() {
  const towns = useTowns();
  if (!towns || !towns.length) return null;
  const openNow = towns.reduce((n, t) => n + (t.open_now || 0), 0);
  return (
    <section className="live-towns" id="towns">
      <h2><span className="live-dot" aria-hidden="true" />{openNow > 0 ? `${openNow} restaurants and shops open right now` : 'UNIVERIN is live in these towns'}</h2>
      <ul>{towns.map((t) => (
        <li key={t.slug}><Link to={`/town/${t.slug}`}><b>{t.name}</b>
          <span>{t.status === 'launching' ? 'Starting soon' : `${t.open_now} open now · ${t.shops} shops`}</span></Link></li>))}</ul>
    </section>
  );
}
