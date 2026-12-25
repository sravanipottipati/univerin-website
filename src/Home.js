import React, { useEffect, useRef } from 'react';
import { Foot, Top } from './SiteFrame';
import Story from './Story';
import Phone from './Phone';
import Partner from './Partner';
import { Awning, Curve, OpenSign, Skyline } from './Edges';
import PlayButton from './PlayButton';
import { Features, Products } from './Features';
import { Link } from 'react-router-dom';
import useOrderingOpen from './order/useOpen';
import LiveTowns from './town/LiveTowns';
import { PLAY, foods, ridePoints, shopPoints } from './homeText';
import biryani from './food/biryani.webp';
import meals from './food/meals.webp';
import fast_food from './food/fast_food.webp';
import cakes from './food/cakes.webp';
import coffee from './food/coffee.webp';
import juices from './food/juices.webp';
import './Home.css';

const PICS = { biryani, meals, fast_food, cakes, coffee, juices };

const Receipt = () => (
  <figure className="receipt-wrap">
    <div className="receipt">
      <b className="r-brand">UNIVERIN</b><span className="r-shop">Biryani House</span><b className="r-no">ORDER #BH001</b><span>17-12-2026 07:42 PM</span><hr />
      <div className="r-row"><b>ITEM</b><b>QTY</b></div>
      <div className="r-row r-item"><span>Chicken Biryani</span><span>2</span></div><div className="r-add">+ Extra spicy</div>
      <div className="r-row r-item"><span>Gobi 65</span><span>1</span></div>
      <div className="r-row r-item"><span>Butter Naan</span><span>4</span></div><hr />
      <div className="r-row"><span>Total items</span><span>7</span></div><div className="r-row r-item"><span>Order total</span><span>₹640</span></div><b className="r-paid">PAID ONLINE</b>
    </div>
    <figcaption>Example order</figcaption>
  </figure>
);

// Each part waits below the screen and comes alive once, when the visitor scrolls to it.
// Without IntersectionObserver everything is simply shown.
function useArrive() {
  const page = useRef(null);
  useEffect(() => {
    if (!window.IntersectionObserver) return undefined;
    const seen = new IntersectionObserver((list) => list.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.remove('wait'); seen.unobserve(e.target); }
    }), { rootMargin: '0px 0px -18% 0px' });
    page.current.querySelectorAll('.food ul, .awning, .open-sign, .receipt-wrap, .skyline, .partner').forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('wait'); seen.observe(el); }
    });
    return () => seen.disconnect();
  }, []);
  return page;
}

export default function Home() {
  const page = useArrive();
  const ordering = useOrderingOpen();
  return (
    <div className="home" id="top" ref={page}>
      <Top />

      <main>
        {/* Founder, 25 Dec 2026: the food first, so a first-time visitor sees at once what UNIVERIN is. */}
        <section className="food hero-food" id="food">
          <h1>Everything you’re craving is available here</h1>
          <p className="lead">Biryani, meals, burgers, cakes, coffee and juices from the restaurants and shops of your own town, brought home by a delivery partner from your town.</p>
          <div className="hero-cta">{ordering ? <Link className="order-now" to="/order">Order online now</Link> : null}<PlayButton /><small>{ordering ? 'Or get the free Android app' : 'Free app for Android phones'}</small></div>
          <ul>{foods.map(([id, name, bg]) => <li key={id} style={{ background: bg }}><span className="dish"><img src={PICS[id]} alt="" width="320" height="320" /></span><h3>{name}</h3></li>)}</ul>
        </section>

        <LiveTowns />
        <Features />
        <Products />

        <section className="app-band">
          <Curve fill="#1669ef" />
          <Phone only={0} />
          <div><h2>One app for every shop near you</h2><p className="lead">See who is open, how far they are and what they serve. Delivery depends on the shops open in your town.</p><PlayButton /></div>
        </section>

        <section className="shops" id="restaurants">
          <Awning />
          <div className="shops-in">
            <div>
              <h2>Own a restaurant or food shop? Run your online orders from the phone on your counter</h2>
              <p className="lead">You set your menu, your prices and your timings. UNIVERIN brings the orders and the delivery partner.</p>
              <dl>{shopPoints.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
              <p className="need">To join you need your FSSAI licence and certificate, and a bank account. GST is optional.</p>
              <a className="solid" href={PLAY} target="_blank" rel="noopener noreferrer">Register your restaurant</a>
              <small>Open the app and choose seller registration</small>
            </div>
            <div className="shop-side"><OpenSign /><Receipt /></div>
          </div>
          <Skyline />
        </section>

        <section className="ride" id="deliver">
          <div className="ride-in">
            <div className="ride-text">
              <h2>Want to earn by delivering? Become a UNIVERIN delivery partner</h2>
              <p className="sub">Deliver in the town you already know</p>
              <p className="lead">Each request shows the shop, the distance and your pay before you accept it.</p>
              <ul>{ridePoints.map((x) => <li key={x}>{x}</li>)}</ul>
              <a className="line" href={PLAY} target="_blank" rel="noopener noreferrer">Register as a delivery partner</a>
            </div>
            <Partner />
          </div>
        </section>
        {/* The ride through the 3D town, now at the end: "how your order reaches you". */}
        <Story />
      </main>

      <Foot />
    </div>
  );
}
