// Header and footer shared by the home, about and help pages.
import React from 'react';
import { Link } from 'react-router-dom';
import { Curve } from './Edges';
import { PLAY } from './homeText';
import logo from './app-logo-full.png';

export function Top() {
  return (
    <header className="top">
      <Link to="/" className="top-logo"><img src={logo} alt="UNIVERIN home" width="150" height="45" /></Link>
      <nav aria-label="Main"><Link to="/about">About us</Link><a href="/#food">Food</a><a href="/#restaurants">For restaurants</a><a href="/#deliver">Deliver with us</a><Link to="/contact-us">Help</Link></nav>
      <a className="top-get" href={PLAY} target="_blank" rel="noopener noreferrer">Get the app</a>
    </header>
  );
}

export function Foot() {
  return (
    <footer className="foot">
      <Curve fill="#fff" />
      <div className="foot-in">
        <div><img src={logo} alt="UNIVERIN" width="150" height="45" /><p>UNIVERIN connects customers with local shops. The food is prepared and sold by the shops.</p></div>
        <div><h3>Call us</h3><a href="tel:+919000869619">+91 90008 69619</a><p>Monday to Saturday, 9 AM to 6 PM</p></div>
        <div><h3>Write to us</h3><a href="mailto:support@univerin.in">support@univerin.in</a></div>
        <nav aria-label="Policies"><Link to="/about">About us</Link><Link to="/privacy-policy">Privacy policy</Link><Link to="/terms-and-conditions">Terms and conditions</Link><Link to="/refund-policy">Refunds and cancellation</Link><Link to="/delete-account">Delete your account</Link><Link to="/contact-us">Help and contact</Link></nav>
      </div>
      <p className="copy">© {new Date().getFullYear()} Univerin Private Limited</p>
    </footer>
  );
}
