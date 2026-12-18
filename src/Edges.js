// Shaped edges between the coloured parts of the pages, instead of straight lines.
import React from 'react';
import { ScooterArt } from './Street';

// A soft hill in the colour of the part it belongs to. It rises over the part above.
export const Curve = ({ fill }) => (
  <svg className="edge curve" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 81 V70 Q720 -62 1440 70 V81 Z" fill={fill} /></svg>
);

// A shop awning over the restaurants part. The cloth gets wider towards the street.
const N = 22, C = 720;
const top = (i) => C + (i - N / 2) * 64;
const low = (i) => C + (i - N / 2) * 72;
export const Awning = () => (
  <svg className="awning" viewBox="0 0 1440 150" aria-hidden="true">
    <defs>
      <linearGradient id="aw-cloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a0f28" stopOpacity=".38" /><stop offset=".45" stopColor="#4a0f28" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity=".12" /></linearGradient>
      <linearGradient id="aw-fold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a0f28" stopOpacity=".3" /><stop offset="1" stopColor="#4a0f28" stopOpacity=".06" /></linearGradient>
    </defs>
    {Array.from({ length: N + 4 }, (_, k) => k - 2).map((i) => {
      const c = i % 2 ? '#fff6ea' : '#b5305a';
      return (
        <g key={i}>
          <path d={`M${top(i)} 0 H${top(i + 1)} L${low(i + 1)} 92 H${low(i)} Z`} fill={c} stroke={c} />
          <path className="aw-flap" style={{ animationDelay: `${((i + 2) % 7) * -0.5}s` }} d={`M${low(i)} 92 H${low(i + 1)} V114 a36 27 0 0 1 -72 0 Z`} fill={c} />
        </g>
      );
    })}
    <rect width="1440" height="92" fill="url(#aw-cloth)" /><rect y="92" width="1440" height="16" fill="url(#aw-fold)" />
    <rect width="1440" height="9" fill="#7a1f3e" />
  </svg>
);

export const OpenSign = () => (
  <svg className="open-sign" viewBox="0 0 240 190" aria-hidden="true">
    <g className="swing">
      <path d="M62 0 V74 M178 0 V74" stroke="#8c5a2b" strokeWidth="4" />
      <rect x="20" y="72" width="200" height="96" rx="20" fill="#0b1f4d" /><rect x="29" y="81" width="182" height="78" rx="13" fill="none" stroke="#ffb648" strokeWidth="3" />
      <circle cx="62" cy="82" r="4" fill="#ffb648" /><circle cx="178" cy="82" r="4" fill="#ffb648" />
      <text x="120" y="139" textAnchor="middle">OPEN</text>
    </g>
  </svg>
);

// The town at night, in front of the dark blue part, with the UNIVERIN scooter riding through.
const LIGHTS = [[70, 74], [94, 74], [232, 46], [256, 46], [232, 72], [402, 82], [520, 58], [544, 58], [544, 84], [700, 88], [836, 40], [860, 40], [836, 66], [1010, 80], [1034, 80], [1160, 56], [1184, 82], [1330, 70], [1354, 70]];
export const Skyline = () => (
  <svg className="edge skyline" viewBox="0 0 1440 190" aria-hidden="true">
    <defs><linearGradient id="sk-beam"><stop offset="0" stopColor="#ffe9b0" stopOpacity=".75" /><stop offset="1" stopColor="#ffe9b0" stopOpacity="0" /></linearGradient></defs>
    <path d="M0 191 V70 H30 V44 H96 V70 H150 V50 H200 V66 H300 V34 H350 V60 H460 V30 H520 V66 H600 V48 H690 V66 H770 V36 H850 V54 H930 V40 H990 V66 H1080 V28 H1140 V60 H1240 V36 H1300 V64 H1400 V48 H1440 V191 Z" fill="#b98a78" opacity=".45" />
    <path d="M-4 191 V78 H48 V56 H124 V84 H206 V28 H214 V20 H262 V28 H290 V74 H372 V64 H444 V88 H496 V40 H580 V76 H664 V70 H742 V90 H808 V22 H826 V8 H832 V22 H892 V62 H970 V62 H1064 V86 H1136 V38 H1212 V72 H1290 V52 H1384 V80 H1444 V191 Z" fill="#0a2472" />
    {LIGHTS.map(([x, y], i) => <rect key={`${x}-${y}`} className="sk-light" style={{ transitionDelay: `${0.3 + ((i * 7) % 19) * 0.09}s` }} x={x} y={y} width="10" height="13" rx="2" fill="#ffcf7d" />)}
    <path d="M0 178 H1440" stroke="#3c60ad" strokeWidth="3" strokeDasharray="34 26" />
    <g className="sk-ride"><path d="M62 137 L190 152 V176 L62 144 Z" fill="url(#sk-beam)" /><g transform="translate(0 115) scale(.36)"><ScooterArt /></g></g>
  </svg>
);
