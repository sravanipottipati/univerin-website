// Header and footer shared by the home, about and help pages.
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Curve } from './Edges';
import { PLAY } from './homeText';
import logo from './app-logo-full.png';

export function Top() {
  const [open, setOpen] = useState(false);       // the menu on phones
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
      <a className="top-get" href={PLAY} target="_blank" rel="noopener noreferrer">Get the app</a>
      <button type="button" className="top-menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}><span className="bars" aria-hidden="true"><i /><i /><i /></span>{open ? 'Close' : 'Menu'}</button>
    </header>
  );
}

export function Foot() {
  return (
    <footer className="foot">
      <Curve fill="#fff" />
      <div className="foot-in">
        <div><img src={logo} alt="UNIVERIN" width="150" height="45" /><p>A product of Univerin Private Limited. UNIVERIN connects customers with local shops. The food is prepared and sold by the shops.</p></div>
        <div><h3>Call us</h3><a href="tel:+919000869619">+91 90008 69619</a><p>Monday to Saturday, 9 AM to 6 PM</p></div>
        <div><h3>Write to us</h3><a href="mailto:support@univerin.in">support@univerin.in</a></div>
        <nav aria-label="Policies"><Link to="/about">About us</Link><Link to="/privacy-policy">Privacy policy</Link><Link to="/terms-and-conditions">Terms and conditions</Link><Link to="/refund-policy">Refunds and cancellation</Link><Link to="/seller">Seller login</Link><Link to="/seller-agreement">Seller agreement</Link><Link to="/delete-account">Delete your account</Link><Link to="/contact-us">Help and contact</Link></nav>
      </div>
      <p className="copy">© {new Date().getFullYear()} Univerin Private Limited</p>
    </footer>
  );
}
