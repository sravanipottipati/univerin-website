// About us. Company facts come from the registered details; nothing here is a claim we cannot show.
import React from 'react';
import { Link } from 'react-router-dom';
import { Foot, Top } from './SiteFrame';
import { Curve, Skyline } from './Edges';
import PlayButton from './PlayButton';
import Street from './Street';
import meals from './food/meals.webp';
import biryani from './food/biryani.webp';
import coffee from './food/coffee.webp';
import './Home.css';

const SIDES = [
  ['For people at home', 'One app to see which shops are open nearby, order from them and follow the delivery on the map.', meals],
  ['For local shops', 'Restaurants, bakeries, cafés and juice shops get online orders without building an app or hiring riders.', biryani],
  ['For delivery partners', 'Work in their own town, on the days and hours they choose.', coffee],
];
const WAYS = [
  ['The shop runs its own kitchen', 'Each shop decides its menu, its timings and its offers.'],
  ['FSSAI details come first', 'A shop gives its FSSAI licence number and certificate when it registers.'],
  ['Partners see their pay first', 'The shop, the distance and the pay are shown before a partner accepts.'],
  ['Your OTP closes the order', 'A delivery is complete only when you share your code.'],
];

export default function About() {
  return (
    <div className="home about">
      <Top />
      <main>
        <section className="about-top">
          <div className="about-words">
            <h1>Food delivery made for our own towns</h1>
            <p className="lead">UNIVERIN is a company from Andhra Pradesh. We connect the restaurants, bakeries, cafés and juice shops of a town with the people who live around them.</p>
          </div>
          <Street label="A street with a biryani restaurant, a bakery, a coffee shop and a juice shop, and a UNIVERIN delivery scooter" />
        </section>
        <section className="sides">
          <h2>One order helps three people</h2>
          <div>{SIDES.map(([title, text, img]) => <article key={title}><img src={img} alt="" width="320" height="320" loading="lazy" /><h3>{title}</h3><p>{text}</p></article>)}</div>
          <Skyline />
        </section>
        <section className="ways">
          <h2>How we work</h2>
          <dl>{WAYS.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </section>
        <section className="help-more">
          <Curve fill="#ffd9a6" />
          <div><h2>The company</h2><p>Univerin Private Limited<br />4/11, Sankarapuram, Govindampalli<br />Obulavaripalle 516105<br />Andhra Pradesh, India</p><p>GSTIN: 37AADCU8846J1ZP</p></div>
          <div><h2>Talk to us</h2><p>Call <a href="tel:+919000869619">+91 90008 69619</a> or write to <a href="mailto:support@univerin.in">support@univerin.in</a>. More ways to get help are on the <Link to="/contact-us">help page</Link>.</p><PlayButton /></div>
        </section>
      </main>
      <Foot />
    </div>
  );
}
