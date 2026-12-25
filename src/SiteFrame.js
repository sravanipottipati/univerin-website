// Header and footer shared by the home, about and help pages.
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Curve } from './Edges';
import { PLAY, socials } from './homeText';
import logo from './app-logo-full.png';
import useOrderingOpen from './order/useOpen';

export function Top() {
  const [open, setOpen] = useState(false);       // the menu on phones
  const ordering = useOrderingOpen();            // website ordering switched on for everyone
  const close = () => setOpen(false);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (e.key === 'Escape' || (e.type === 'pointerdown' && !e.target.closest('.top'))) setOpen(false); };
    document.addEventListener('keydown', away); document.addEventListener('pointerdown', away);
    return () => { document.removeEventListener('keydown', away); document.removeEventListener('pointerdown', away); };
  }, [open]);
  return (
    <header className={`top${open ? ' open' : ''}`}>
      <Link to="/" className="top-logo" onClick={close}><img src={logo} alt="UNIVERIN home" width="150" height="45" /></Link>
      <nav id="menu" aria-label="Main"><Link to="/about" onClick={close}>About us</Link><a href="/#food" onClick={close}>Food</a><a href="/#restaurants" onClick={close}>For restaurants</a><a href="/#deliver" onClick={close}>Deliver with us</a><Link to="/contact-us" onClick={close}>Help</Link><Link to="/seller" onClick={close}>Seller login</Link></nav>
      {ordering ? <Link className="top-order" to="/order" onClick={close}>Order online</Link> : null}
      <a className="top-get" href={PLAY} target="_blank" rel="noopener noreferrer">Get the app</a>
      <button type="button" className="top-menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}><span className="bars" aria-hidden="true"><i /><i /><i /></span>{open ? 'Close' : 'Menu'}</button>
    </header>
  );
}

export function Foot() {
  // Founder, 25 Dec 2026: no phone number and no seller agreement here (sellers find it in their app and seller login).
  const col = (title, links) => (
    <nav aria-label={title}><h3>{title}</h3>{links.map(([to, label]) => (to.startsWith('/') && !to.includes('#')
      ? <Link key={label} to={to}>{label}</Link> : <a key={label} href={to}>{label}</a>))}</nav>
  );
  return (
    <footer className="foot">
      <Curve fill="#fff" />
      <div className="foot-in">
        <div className="foot-brand">
          <img src={logo} alt="UNIVERIN" width="150" height="45" />
          <p>A product of Univerin Private Limited. UNIVERIN connects customers with local shops. The food is prepared and sold by the shops.</p>
          <a className="foot-mail" href="mailto:support@univerin.in">support@univerin.in</a>
          <a className="foot-play" href={PLAY} target="_blank" rel="noopener noreferrer" aria-label="Get UNIVERIN on Google Play">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M4 2.5v19l10.2-9.5zm11.6 8.2L6.4 2l11.9 6.8zm0 2.6 2.7 1.9L6.4 22zm4.5-3.3 2.4 1.4c.7.4.7 1.4 0 1.8l-2.4 1.4-3-2.3z" /></svg>
            <span><small>Get it on</small>Google Play</span>
          </a>
          {socials.length > 0 && <div className="foot-social">{socials.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name}</a>)}</div>}
        </div>
        {col('UNIVERIN', [['/about', 'About us'], ['/#products', 'Our products'], ['/#app', 'The app'], ['/contact-us', 'Help and contact']])}
        {col('For restaurants', [['/#restaurants', 'Partner with us'], ['/seller', 'Seller login']])}
        {col('For delivery partners', [['/#deliver', 'Become a delivery partner']])}
        {col('Learn more', [['/privacy-policy', 'Privacy policy'], ['/terms-and-conditions', 'Terms and conditions'], ['/refund-policy', 'Refunds and cancellation'], ['/delete-account', 'Delete your account']])}
      </div>
      <p className="copy">© {new Date().getFullYear()} Univerin Private Limited. All rights reserved.</p>
    </footer>
  );
}
