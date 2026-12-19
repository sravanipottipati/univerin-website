// Help and contact page.
import React from 'react';
import { Curve } from './Edges';
import { Link } from 'react-router-dom';
import { Foot, Top } from './SiteFrame';
import './Home.css';

const TOPICS = [
  ['A problem with your order', 'Keep the order number ready. You will find it in the app under Orders.', '/refund-policy', 'Refunds and cancellation'],
  ['Your account and your data', 'You can ask us to delete your account at any time.', '/delete-account', 'Delete your account'],
  ['How we use your information', 'Privacy questions go to support@univerin.in.', '/privacy-policy', 'Read the privacy policy'],
];

export default function ContactUs() {
  return (
    <div className="home help">
      <Top />
      <main>
        <section className="help-top">
          <div><h1>How can we help?</h1><p className="lead">Talk to the UNIVERIN team in Andhra Pradesh by phone or email.</p></div>
          <div className="help-ways">
            <a href="tel:+919000869619"><span>Call us</span><b>+91 90008 69619</b><span>Monday to Saturday, 9 AM to 6 PM</span></a>
            <a href="mailto:support@univerin.in"><span>Write to us</span><b>support@univerin.in</b><span>We reply within 24 hours</span></a>
          </div>
        </section>
        <section className="help-topics">
          <Curve fill="#fff" />
          {TOPICS.map(([title, text, to, link]) => <div key={title}><h2>{title}</h2><p>{text}</p><Link to={to}>{link}</Link></div>)}
        </section>
        <section className="help-more">
          <Curve fill="#ffd9a6" />
          <div><h2>Do you run a restaurant?</h2><p>To list your restaurant, bakery, café or juice shop, register in the app or send your shop details to <a href="mailto:support@univerin.in">support@univerin.in</a>.</p></div>
          <address><h2>Operational address</h2><p>Univerin Private Limited<br />4/11, Sankarapuram, Govindampalli<br />Obulavaripalle 516105<br />Andhra Pradesh, India</p><p>GSTIN: 37AADCU8846J1ZP</p>
            <h2>Grievance officer</h2><p>Amudala Subramanyam<br /><a href="mailto:grievance@univerin.in">grievance@univerin.in</a><br /><a href="tel:+919000869619">+91 90008 69619</a></p><p>We confirm your complaint within 48 hours and settle it within one month.</p></address>
        </section>
      </main>
      <Foot />
    </div>
  );
}
