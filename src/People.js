// The three drawings on the About page: a customer at home, a shop owner and a delivery partner.
import React from 'react';
import { Counter, Shop } from './Street';
import partner from './partner.webp';

const SKIN = '#b87850', DARK = '#95593a', HAIR = '#1b1420';
const U = 'M0 0 H80 V46 H47 V84 A56 56 0 0 0 159 84 V46 H126 V0 H205 V84 A102 102 0 0 1 0 84 Z';
const Mark = ({ x, y, s, fill }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d={U} fill={fill} /><rect x="80" y="46" width="46" height="46" fill="#ffb27a" /></g>;

// Head about 84 wide, centred on x = 0, chin at y = 0.
const Face = ({ moustache }) => (
  <g>
    <ellipse cx="-42" cy="-46" rx="9" ry="13" fill={DARK} /><ellipse cx="42" cy="-46" rx="9" ry="13" fill={DARK} />
    <path d="M-41 -72 Q-40 -104 0 -104 Q40 -104 41 -72 V-40 Q39 -14 18 -3 Q0 6 -18 -3 Q-39 -14 -41 -40 Z" fill={SKIN} />
    <path d="M-28 -66 q8 -7 17 -2 M11 -68 q9 -5 17 2" stroke={HAIR} strokeWidth="5" strokeLinecap="round" fill="none" />
    <ellipse cx="-19" cy="-52" rx="4" ry="5" fill={HAIR} /><ellipse cx="19" cy="-52" rx="4" ry="5" fill={HAIR} />
    <path d="M1 -54 q6 14 4 17 q-4 4 -9 2" stroke={DARK} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M-17 -24 Q0 -20 17 -24 Q14 -8 0 -8 Q-14 -8 -17 -24 Z" fill="#fff" stroke="#7a3a2a" strokeWidth="2" strokeLinejoin="round" />
    {moustache && <path d="M-20 -26 Q-9 -35 0 -31 Q9 -35 20 -26 Q9 -27 0 -26 Q-9 -27 -20 -26 Z" fill={HAIR} />}
  </g>
);

export const AtHome = () => (
  <svg className="scene" viewBox="0 0 480 360" role="img" aria-label="A smiling customer at her door with a UNIVERIN food bag">
    <rect width="480" height="360" fill="#ffd9a6" />
    <path d="M0 326 H480 V360 H0 Z" fill="#e9b878" />
    <rect x="128" y="26" width="224" height="300" fill="#0f55cf" /><rect x="146" y="44" width="188" height="282" fill="#ffe6b5" />
    <path d="M146 44 H182 V326 H146 Z" fill="#1669ef" /><circle cx="173" cy="196" r="6" fill="#ffcf7d" />
    <g><rect x="24" y="78" width="78" height="92" rx="4" fill="#fff" /><rect x="32" y="86" width="28" height="76" fill="#8fc0ff" /><rect x="66" y="86" width="28" height="76" fill="#8fc0ff" /></g>
    <g><path d="M378 326 l8 -62 h50 l8 62 Z" fill="#b5305a" /><path d="M411 266 Q366 236 374 188 Q406 206 411 252 Q404 190 428 160 Q444 204 415 254 Q430 214 460 214 Q456 254 411 266 Z" fill="#2f8f57" /></g>
    <path d="M246 88 Q186 96 190 176 Q190 232 206 246 H308 Q324 230 322 170 Q322 90 264 88 Z" fill={HAIR} />
    <path d="M240 178 V224 Q256 244 274 224 V178 Z" fill={DARK} />
    <path d="M238 214 L206 226 Q184 234 178 262 L168 326 H346 L336 262 Q330 234 308 226 L276 214 Q257 246 238 214 Z" fill="#b5305a" />
    <path d="M238 214 Q257 254 276 214" fill="none" stroke="#ffcf7d" strokeWidth="7" />
    <g transform="translate(257 194)"><Face /><path d="M-46 -52 Q-52 -116 0 -118 Q52 -116 46 -52 Q40 -84 4 -100 Q-30 -88 -46 -52 Z" fill={HAIR} /><circle cx="0" cy="-74" r="3.4" fill="#b5305a" /><circle cx="-43" cy="-31" r="4" fill="#ffcf7d" /><circle cx="43" cy="-31" r="4" fill="#ffcf7d" /></g>
    <path d="M210 254 h94 l7 84 h-108 Z" fill="#fff" /><path d="M286 254 h18 l7 84 h-21 Z" fill="#dbe6fb" /><path d="M234 256 q23 -34 46 0" fill="none" stroke="#c8d6f2" strokeWidth="6" />
    <Mark x={233} y={274} s={0.22} fill="#1669ef" />
    <path d="M190 264 L184 312 L214 316" fill="none" stroke="#942348" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" /><path d="M324 264 L330 312 L300 316" fill="none" stroke="#942348" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="219" cy="316" r="14" fill={SKIN} /><circle cx="295" cy="316" r="14" fill={SKIN} />
  </svg>
);

export const AtShop = () => (
  <svg className="scene" viewBox="74 182 374 280.5" role="img" aria-label="A restaurant owner behind the counter of his shop">
    <defs><linearGradient id="st-lamp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc466" stopOpacity=".95" /><stop offset="1" stopColor="#f08a5d" stopOpacity=".55" /></linearGradient></defs>
    <rect x="0" y="0" width="600" height="560" fill="#8fc0ff" />
    <Shop x={96} w={330} top={96} wall="#f6c08e" shade="#e49d7d" sign="#b5305a" signText="#fff" name="TIFFINS" stripes={['#d3597f', '#fff']} delay={0.35} windows={null}>
      <g transform="translate(264 396) scale(.74)">
        <path d="M-17 -18 V30 H17 V-18 Z" fill={DARK} /><path d="M-18 16 L-52 28 Q-76 38 -80 66 V130 H80 V66 Q76 38 52 28 L18 16 Q0 42 -18 16 Z" fill="#1669ef" />
        <path d="M-34 34 H34 V130 H-34 Z" fill="#fff6ea" /><path d="M-30 36 L-24 18 M30 36 L24 18" stroke="#fff6ea" strokeWidth="8" />
        <Face moustache /><path d="M-46 -62 Q-52 -116 0 -116 Q52 -116 46 -62 Q40 -82 34 -88 Q0 -80 -30 -90 Q-40 -82 -46 -62 Z" fill={HAIR} />
      </g>
      <g transform="translate(0 40)">
      <Counter x={140} w={242} fill="#8c2f4a" top="#f3cfa4" />
      <path d="M150 366 H214 L208 392 Q182 400 156 392 Z" fill="#c9762f" /><path d="M152 365 Q182 338 212 365 Z" fill="#fff3d6" /><circle cx="172" cy="357" r="4" fill="#e07b2a" /><circle cx="188" cy="353" r="4" fill="#e07b2a" />
      <path d="M318 346 h44 l4 50 h-52 Z" fill="#fff" /><path d="M330 347 q10 -16 20 0" fill="none" stroke="#c8d6f2" strokeWidth="4" /><Mark x={329} y={360} s={0.107} fill="#1669ef" />
      </g>
    </Shop>
  </svg>
);

export const OnTheRoad = () => (
  <div className="scene road"><img src={partner} alt="A UNIVERIN delivery partner next to his scooter" width="1300" height="885" loading="lazy" /></div>
);
