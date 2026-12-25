// univerin.in/order — order food on the website (founder, 25 Dec 2026). Not linked from the home page
// until the founder switches it on; paying is also checked by the server switch.
import React, { useEffect, useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import { session, logout } from './api';
import { cartCount, useCart } from './store';
import Shops from './Shops';
import Shop from './Shop';
import Checkout from './Checkout';
import Track from './Track';
import Orders from './Orders';
import logo from '../app-logo-full.png';
import './order.css';
import { t, setLang, useLang } from './i18n';

export function useBuyer() {
  const [s, setS] = useState(session);
  useEffect(() => {
    const on = () => setS(session());
    window.addEventListener('buyer-session', on);
    return () => window.removeEventListener('buyer-session', on);
  }, []);
  return s;
}

function Bar({ lang }) {
  const cart = useCart(); const buyer = useBuyer(); const go = useNavigate();
  const n = cartCount(cart);
  return (
    <header className="ow-bar">
      <Link to="/order" className="ow-logo"><img src={logo} alt="UNIVERIN" width="130" height="39" /></Link>
      <div className="ow-bar-r">
        <button type="button" className="ow-lang" onClick={() => setLang(lang === 'te' ? 'en' : 'te')} aria-label="Language / భాష">{lang === 'te' ? 'English' : 'తెలుగు'}</button>
        {buyer ? <Link className="ow-link" to="/order/orders">{t('My orders')}</Link> : null}
        {buyer ? <button type="button" className="ow-link ow-hide-s" onClick={() => { if (window.confirm('Log out from this browser?')) logout(); }}>{t('Log out')}</button> : null}
        <button type="button" className="ow-cartbtn" onClick={() => go('/order/checkout')} aria-label={`Cart, ${n} items`}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2M10 21h.01M17 21h.01" /></svg>
          <span className="ow-cartword">{t('Cart')}</span>{n ? <b>{n}</b> : null}
        </button>
      </div>
    </header>
  );
}

export default function OrderApp() {
  const lang = useLang();
  useEffect(() => { document.title = t('Order food online | UNIVERIN'); document.documentElement.lang = lang; }, [lang]);
  return (
    <div className="ow">
      <Bar lang={lang} />
      <main className="ow-main">
        <Routes>
          <Route index element={<Shops />} />
          <Route path="shop/:id" element={<Shop />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="done/:id" element={<Track />} />
          <Route path="orders" element={<Orders />} />
          <Route path="*" element={<Shops />} />
        </Routes>
      </main>
      <footer className="ow-foot"><Link to="/">univerin.in</Link> · <Link to="/terms-and-conditions">{t('Terms')}</Link> · <Link to="/refund-policy">{t('Refunds')}</Link> · <Link to="/contact-us">{t('Help')}</Link></footer>
    </div>
  );
}
