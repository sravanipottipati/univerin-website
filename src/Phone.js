// The UNIVERIN app on a phone, drawn to match the real screens: Home, order progress, live map, OTP.
// `screen` 0-3 picks one; the story on the home page moves the rest through the refs.
import React from 'react';
import { ROUTE } from './rideMap';
import biryani from './food/biryani.webp';
import meals from './food/meals.webp';
import burger from './food/fast_food.webp';
import cakes from './food/cakes.webp';
import restaurant from './food/restaurant.webp';
import bakery from './food/bakery.webp';
import cafe from './food/cafe.webp';
import juice from './food/juice_shop.webp';

const I = ({ d, s = 18, c = 'currentColor', fill }) => (
  <svg viewBox="0 0 24 24" width={s} height={s} aria-hidden="true" fill={fill ? c : 'none'} stroke={fill ? 'none' : c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const ICON = {
  pin: 'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.500a2.500 2.500 0 0 1 0 5z', heart: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z', bell: 'M6 16V10a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21h4',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', home: 'M4 11l8-7 8 7v9h-6v-6h-4v6H4z', cart: 'M3 4h2l2.500 11h10L20 7H6M9 20h.1M16 20h.1', list: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6', check: 'M5 12l5 5 9-10', shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', back: 'M15 5l-7 7 7 7',
};

const Tabs = ({ on }) => (
  <div className="p-tabs">{[['Home', 'home'], ['Cart', 'cart'], ['Orders', 'list'], ['Profile', 'user']].map(([n, i]) => <span key={n} className={n === on ? 'on' : ''}><I d={ICON[i]} s={19} fill={n === on && i === 'home'} />{n}</span>)}</div>
);

const TYPES = [['Restaurants', restaurant, '#FFF1E6'], ['Bakeries', bakery, '#FDECF2'], ['Cafes', cafe, '#EEEBFB'], ['Juice Shops', juice, '#EAF7E6']];
const EXPLORE = [['Biryani', biryani, '#FFF1E6'], ['Meals', meals, '#FFF1E6'], ['Fast Food', burger, '#FFF7E0'], ['Cakes', cakes, '#FDECF2']];

const HomeScreen = () => (
  <div className="p-scr">
    <div className="p-loc"><I d={ICON.pin} s={16} c="#1669ef" fill /><b>Main Road</b><i /><I d={ICON.heart} s={17} /><I d={ICON.bell} s={17} /></div>
    <div className="p-search"><I d={ICON.search} s={15} />Search food or shops</div>
    <div className="p-types">{TYPES.map(([n, img, bg]) => <div key={n} style={{ background: bg }}><img src={img} alt="" /><b>{n}</b></div>)}</div>
    <h4>Explore by Category</h4>
    <div className="p-round">{EXPLORE.map(([n, img, bg]) => <div key={n}><span style={{ background: bg }}><img src={img} alt="" /></span>{n}</div>)}</div>
    <h4>Popular Near You</h4>
    <div className="p-shop"><div style={{ background: '#FFF1E6' }}><img src={biryani} alt="" /></div><div><b>Biryani House</b><small>Biryani  •  Meals</small><small><em>Open</em> 1.2 km</small><span>Order Now</span></div></div>
    <Tabs on="Home" />
  </div>
);

const Head = () => <div className="p-head"><I d={ICON.back} s={18} /><b>Order Details</b></div>;

const Steps = ({ n }) => (
  <div className="p-card"><b className="p-t">Order Progress</b>
    <div className="p-steps" style={{ '--n': n }}>{['Placed', 'Accepted', 'Preparing', 'On the way', 'Delivered'].map((x, i) => <div key={x} className={i <= n ? 'on' : ''}><span>{i <= n && <I d={ICON.check} s={11} c="#fff" />}</span>{x}</div>)}</div>
  </div>
);

const CookScreen = () => (
  <div className="p-scr"><Head />
    <div className="p-eta"><I d={ICON.clock} s={24} c="#15803D" /><div><small>Estimated delivery</small><b>About 24 min</b></div></div>
    <Steps n={2} />
    <div className="p-card"><b className="p-t">Biryani House</b>
      <div className="p-item"><img src={biryani} alt="" /><span>Chicken Biryani</span><b>× 2</b></div>
      <div className="p-item"><img src={meals} alt="" /><span>Veg Meals</span><b>× 1</b></div></div>
    <Tabs on="Orders" />
  </div>
);

const MapScreen = ({ refs }) => (
  <div className="p-scr"><Head />
    <div className="p-eta"><I d={ICON.clock} s={24} c="#15803D" /><div><small>Estimated delivery</small><b>About <span ref={refs && refs.mins}>9</span> min</b></div></div>
    <div className="p-card p-mapcard"><b className="p-t">Track Your Delivery</b>
      <svg className="p-map" viewBox="-42 -46 82 78">
        <rect x="-42" y="-46" width="82" height="78" fill="#fff" />
        {[-50, -30, -10, 10, 30].map((x) => [-40, -20, 0, 20, 40].map((z) => <rect key={`${x}${z}`} x={x - 7.6} y={z - 7.6} width="15.200" height="15.200" rx="1.500" fill={(x === -30 && z === 20) || (x === 30 && z === -20) || (x === 10 && z === 0) ? '#cdeedd' : '#e3eaf8'} />))}
        <path d={ROUTE} fill="none" stroke="#b9cdf8" strokeWidth="2.600" strokeLinecap="round" />
        <path ref={refs && refs.route} d={ROUTE} fill="none" stroke="#1669ef" strokeWidth="2.600" strokeLinecap="round" />
        <g transform="translate(27.200 -31)"><path d="M0 0C-5 -6 -5 -12 0 -12S5 -6 0 0z" fill="#ef4e4e" /><circle cy="-7.600" r="1.900" fill="#fff" /></g>
        <g ref={refs && refs.dot} transform="translate(-30 10)"><circle r="5.200" fill="rgba(22,105,239,.2)" /><circle r="3" fill="#1669ef" stroke="#fff" strokeWidth="1" /></g>
      </svg></div>
    <Steps n={3} />
    <Tabs on="Orders" />
  </div>
);

const OtpScreen = () => (
  <div className="p-scr"><Head />
    <div className="p-otp"><I d={ICON.shield} s={30} c="#1669ef" /><b>Your Delivery OTP</b><strong>482716</strong><small>Share this 6-digit code with your delivery partner only when receiving your order.</small></div>
    <Steps n={3} />
    <div className="p-card"><b className="p-t">Biryani House</b><div className="p-item"><img src={biryani} alt="" /><span>Chicken Biryani</span><b>× 2</b></div></div>
    <Tabs on="Orders" />
  </div>
);

export default function Phone({ screensRef, refs, only }) {
  const all = [<HomeScreen key="0" />, <CookScreen key="1" />, <MapScreen key="2" refs={refs} />, <OtpScreen key="3" />];
  return (
    <div className="phone" role="img" aria-label="The UNIVERIN app showing nearby shops, order progress, the delivery map and the delivery OTP">
      <div className="p-glass" ref={screensRef} aria-hidden="true">
        {(only === undefined ? all : [all[only]]).map((x, i) => <div key={x.key} className={i === 0 ? 'p-layer on' : 'p-layer'}>{x}</div>)}
        <div className="p-cam" />
      </div>
    </div>
  );
}
