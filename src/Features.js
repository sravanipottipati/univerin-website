// The app's features and our products, on the home page (founder, 25 Dec 2026).
import React from 'react';
import { features, products, usps } from './homeText';
import icon from './app-icon.png';

const P = {
  repeat: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm10 17-5.2-5.2',
  map: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zm-3.5 9 2.5 2.5 4.5-5',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',
  language: 'M4 5h9M8.5 3v2c0 4-2 7-5 9m3-5c1.5 3 4 5 7 6M13 21l4-10 4 10m-6.8-3.5h5.6',
  shops: 'M3 9l1.5-5h15L21 9M4 9v11h16V9M3 9h18M9 20v-6h6v6',
  gift: 'M4 11h16v10H4zM3 7h18v4H3zm9 0v14M12 7S10 3 7.5 3a2 2 0 0 0 0 4M12 7s2-4 4.5-4a2 2 0 0 1 0 4',
};
const Icon = ({ name }) => (
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={P[name]} />
  </svg>
);

export function Features() {
  return (
    <section className="feats" id="app">
      <h2>What’s waiting for you on the app</h2>
      <p className="lead">Made for ordering in your town: simple to use, in your language.</p>
      <ul>
        {features.map(([key, title, text, soon]) => (
          <li key={key} className={soon ? 'soon' : ''}>
            <span className="feat-icon"><Icon name={key} /></span>
            <h3>{title}{soon && <em>Coming soon</em>}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Usps() {
  return (
    <section className="usps" id="why">
      <h2>Why order on UNIVERIN?</h2>
      <p className="lead">Fair for you and fair for the shops of your town.</p>
      <ul>
        {usps.map(([big, title, text, bg]) => (
          <li key={title} style={{ background: bg }}>
            <strong>{big}</strong>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Products() {
  return (
    <section className="prods" id="products">
      <h2>Our products</h2>
      <p className="lead">From Univerin Private Limited.</p>
      <ul>
        {products.map((p) => (
          <li key={p.key} className={`prod prod-${p.key}`}>
            <span className="prod-mark">{p.key === 'univerin' ? <img src={icon} alt="" width="64" height="64" /> : p.name.slice(0, 1)}</span>
            <h3>{p.name}</h3>
            <p>{p.text}</p>
            {p.link && <a href={p.link} {...(p.link.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{p.cta} →</a>}
          </li>
        ))}
      </ul>
    </section>
  );
}
