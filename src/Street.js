// A drawn street with the four kinds of shops UNIVERIN delivers from. Shown instead of the
// 3D town on phones and browsers that cannot draw 3D.
import React from 'react';

const GROUND = 470;

function Shutter({ x, w, delay }) {
  return (
    <g className="st-shutter" style={{ animationDelay: `${delay}s` }}>
      <rect x={x} y="268" width={w} height={GROUND - 268} fill="#b9c8e6" />
      {Array.from({ length: 13 }, (_, i) => <rect key={i} x={x} y={282 + i * 15} width={w} height="4" fill="#8ea4cf" />)}
      <rect x={x + w / 2 - 22} y={GROUND - 20} width="44" height="8" rx="4" fill="#41588c" />
    </g>
  );
}

function Windows({ x, y, n, w, h, gap, glow }) {
  return Array.from({ length: n }, (_, i) => (
    <g key={i} transform={`translate(${x + i * (w + gap)} ${y})`}>
      <rect width={w} height={h} rx="3" fill={i % 2 === glow ? '#ffdf9a' : '#0c3fa0'} />
      <rect x={w / 2 - 1.5} width="3" height={h} fill="rgba(10,32,84,.35)" />
      <rect x="-6" y={h} width={w + 12} height="7" fill="rgba(10,32,84,.28)" />
    </g>
  ));
}

// Striped awning with scalloped edge.
function Awning({ x, w, a, b }) {
  const n = 8, s = w / n;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${x + 14 + i * ((w - 28) / n)} 244 H${x + 14 + (i + 1) * ((w - 28) / n)} L${x + (i + 1) * s} 290 a${s / 2} 13 0 0 1 ${-s} 0 Z`} fill={i % 2 ? b : a} />
      ))}
      <path d={`M${x} 304 H${x + w} V318 H${x} Z`} fill="rgba(10,32,84,.16)" />
    </g>
  );
}

export function Shop({ x, w, top, wall, shade, sign, signText, name, stripes, delay, windows, children }) {
  const id = `st-open-${name}`;
  const ox = x + 26, ow = w - 52;
  return (
    <g>
      <rect x={x} y={top} width={w} height={GROUND - top} fill={wall} />
      <path d={`M${x + w - 34} ${top} h34 V${GROUND} h-34 Z`} fill={shade} />
      <rect x={x - 6} y={top - 14} width={w + 12} height="16" fill={shade} />
      {windows}
      <clipPath id={id}><rect x={ox} y="268" width={ow} height={GROUND - 268} /></clipPath>
      <rect x={ox} y="268" width={ow} height={GROUND - 268} fill="#3a2036" />
      <rect x={ox} y="268" width={ow} height={GROUND - 268} fill="url(#st-lamp)" />
      <g clipPath={`url(#${id})`}>{children}<Shutter x={ox} w={ow} delay={delay} /></g>
      <Awning x={x + 8} w={w - 16} a={stripes[0]} b={stripes[1]} />
      <rect x={x + 14} y="184" width={w - 28} height="60" rx="4" fill={sign} />
      <text x={x + w / 2} y="227" textAnchor="middle" className="st-sign" fill={signText}>{name}</text>
    </g>
  );
}

export const Counter = ({ x, w, fill, top }) => (
  <g><rect x={x} y="404" width={w} height="66" fill={fill} /><rect x={x - 4} y="396" width={w + 8} height="12" fill={top} /></g>
);

const Glass = ({ x, c }) => (
  <g transform={`translate(${x} 344)`}>
    <path d="M0 0 H30 L25 52 H5 Z" fill="rgba(255,255,255,.35)" /><path d="M2 12 H28 L25 52 H5 Z" fill={c} />
    <path d="M18 14 L27 -16" stroke="#fff" strokeWidth="3" /><path d="M5 12 h6 l2 40 h-6 Z" fill="rgba(255,255,255,.35)" />
  </g>
);

function Palm({ x, h }) {
  const y = GROUND - h;
  return (
    <g>
      <path d={`M${x} ${GROUND} C${x + 10} ${GROUND - h * 0.5} ${x - 10} ${GROUND - h * 0.7} ${x + 6} ${y}`} stroke="#0a3a8f" strokeWidth="13" fill="none" />
      {[[-92, 34], [-84, -18], [-34, -58], [36, -60], [88, -20], [96, 32]].map(([dx, dy], i) => (
        <path key={i} d={`M${x + 6} ${y} Q${x + dx * 0.55} ${y + dy - 34} ${x + dx} ${y + dy + 14} Q${x + dx * 0.5} ${y + dy * 0.6 - 4} ${x + 6} ${y} Z`} fill={i % 2 ? '#0b4d6b' : '#0a3f78'} />
      ))}
      <circle cx={x - 3} cy={y + 8} r="8" fill="#f2b27a" /><circle cx={x + 13} cy={y + 9} r="8" fill="#e08a7c" />
    </g>
  );
}

// Also rides along the skyline on the home page (Edges.js).
export function ScooterArt() {
  return (
    <g>
        <ellipse cx="104" cy="140" rx="112" ry="8" fill="rgba(4,20,60,.35)" />
        {/* delivery box */}
        <rect x="2" y="22" width="72" height="66" rx="7" fill="#fff" /><path d="M58 22 h9 a7 7 0 0 1 7 7 v52 a7 7 0 0 1 -7 7 h-9 Z" fill="#d7e3fb" />
        <g transform="translate(16 34) scale(.195)"><path d="M0 0 H80 V46 H47 V84 A56 56 0 0 0 159 84 V46 H126 V0 H205 V84 A102 102 0 0 1 0 84 Z" fill="#1669ef" /><rect x="80" y="46" width="46" height="46" fill="#ee9a77" /></g>
        {/* rider */}
        <path d="M78 88 L88 34 Q92 18 108 20 Q122 22 121 38 L118 84 Z" fill="#ffb648" />
        <path d="M112 36 L146 56 L166 50 L168 59 L146 69 L108 54 Z" fill="#f09a35" />
        <path d="M82 78 H120 Q134 78 134 92 L138 122 H124 L118 98 H80 Z" fill="#14306e" />
        <path d="M122 120 h22 v8 h-26 Z" fill="#fff" />
        <rect x="102" y="10" width="13" height="14" fill="#8a4b34" />
        <path d="M88 -4 a23 23 0 0 1 46 0 v12 h-12 v8 h-24 a10 10 0 0 1 -10 -10 Z" fill="#fff" /><path d="M112 -6 h22 v13 h-18 a4 4 0 0 1 -4 -4 Z" fill="#14306e" />
        {/* body */}
        <path d="M20 94 H108 L116 124 H142 L162 54 L176 52 L166 128 H92 Q88 108 62 108 Q36 108 34 126 H18 Z" fill="#ef7f70" />
        <path d="M108 94 L116 124 H142 L145 114 H124 L118 94 Z" fill="#c95b64" />
        <rect x="70" y="84" width="54" height="11" rx="5" fill="#14306e" />
        <path d="M160 48 h22" stroke="#14306e" strokeWidth="6" strokeLinecap="round" /><circle cx="176" cy="66" r="8" fill="#ffe3a3" />
        {[[50, 124], [180, 124]].map(([cx, cy]) => (
          <g key={cx}><circle cx={cx} cy={cy} r="17" fill="#0a2054" /><circle cx={cx} cy={cy} r="8" fill="#c8d6f2" />
            <g className="st-wheel" style={{ transformOrigin: `${cx}px ${cy}px` }}><path d={`M${cx - 8} ${cy} h16 M${cx} ${cy - 8} v16`} stroke="#0a2054" strokeWidth="2.5" /></g></g>
        ))}
        <path d="M166 92 L182 122" stroke="#14306e" strokeWidth="6" />
    </g>
  );
}

const Scooter = () => <g className="st-ride"><g transform="translate(0 366)"><ScooterArt /></g></g>;

export default function Street({ label }) {
  return (
    <svg className="street" viewBox="0 0 1440 560" preserveAspectRatio="xMidYMax slice" role="img" aria-label={label}>
      <defs>
        <linearGradient id="st-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd08a" /><stop offset="1" stopColor="#ee8f78" /></linearGradient>
        <linearGradient id="st-lamp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc466" stopOpacity=".95" /><stop offset="1" stopColor="#f08a5d" stopOpacity=".55" /></linearGradient>
      </defs>

      {/* far town */}
      <circle cx="1130" cy="150" r="104" fill="url(#st-sun)" />
      <path d="M0 330 Q180 190 380 290 Q560 170 760 280 Q980 180 1160 280 Q1320 210 1440 290 V480 H0 Z" fill="#2f7cf5" />
      <path d="M0 250 h70 v-46 h60 v30 h90 v-60 h54 v60 h80 V470 H0 Z M660 220 h60 v-50 h70 v70 h60 V470 H660 Z M1040 250 h70 v-40 h90 v50 h240 V470 H1040 Z" fill="#0f55cf" />
      <Palm x={42} h={300} /><Palm x={1398} h={330} />

      {/* lights across the street */}
      <path d="M-10 96 Q360 190 720 108 T1450 92" fill="none" stroke="#0a2f7c" strokeWidth="3" />
      {Array.from({ length: 23 }, (_, i) => {
        const t = i / 22, x = -10 + t * 1460;
        const u = t < 0.5 ? t * 2 : (t - 0.5) * 2;
        const [a, c, b] = t < 0.5 ? [96, 190, 108] : [108, 26, 92];
        const y = (1 - u) * (1 - u) * a + 2 * u * (1 - u) * c + u * u * b;
        return <circle key={i} cx={x} cy={y + 9} r="6" fill={i % 3 ? '#ffe1a0' : '#ffab8f'} />;
      })}

      <Shop x={96} w={330} top={96} wall="#f6c08e" shade="#e49d7d" sign="#b5305a" signText="#fff" name="BIRYANI" stripes={['#d3597f', '#fff']} delay={0.35}
        windows={<Windows x={134} y={118} n={4} w={44} h={44} gap={22} glow={0} />}>
        <Counter x={140} w={242} fill="#8c2f4a" top="#f3cfa4" />
        <path d="M172 344 H292 L282 388 Q232 408 182 388 Z" fill="#c9762f" /><path d="M172 344 H196 L204 392 Q190 390 182 388 Z" fill="#eba356" />
        <ellipse cx="232" cy="344" rx="66" ry="13" fill="#8d4a1c" /><path d="M176 342 Q232 306 288 342 Z" fill="#fff3d6" />
        {[[206, 333], [228, 325], [252, 331], [236, 336]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#e07b2a" />)}
        <g className="st-steam" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".75"><path d="M212 312 q-9 -12 0 -23 t0 -23" /><path d="M246 312 q9 -12 0 -23 t0 -23" /></g>
        <ellipse cx="338" cy="394" rx="34" ry="8" fill="#fff" /><path d="M312 391 Q338 366 364 391 Z" fill="#ffd27c" />
      </Shop>

      <Shop x={432} w={276} top={150} wall="#fff" shade="#d3e0fa" sign="#ffb648" signText="#5a1f3c" name="BAKERY" stripes={['#ffb648', '#fff4dd']} delay={0.6}
        windows={null}>
        <rect x="476" y="346" width="188" height="7" fill="#f7d9ae" />
        {[[500, '#ef8f86'], [556, '#7a4030'], [612, '#f7c66a']].map(([x, c]) => <g key={x}><rect x={x - 18} y="320" width="38" height="26" rx="4" fill={c} /><path d={`M${x - 18} 328 q9 10 19 0 t19 0 v-6 h-38 Z`} fill="#fff" /><circle cx={x + 1} cy="315" r="5" fill="#d1344f" /></g>)}
        <Counter x={474} w={192} fill="#d98e4e" top="#fff1d8" />
        {[498, 548, 598, 642].map((x) => <g key={x}><ellipse cx={x} cy="388" rx="21" ry="11" fill="#e0984a" /><path d={`M${x - 10} 383 l6 8 M${x} 380 l5 9`} stroke="#b36a27" strokeWidth="3" /></g>)}
      </Shop>

      <Shop x={714} w={306} top={72} wall="#f08f7b" shade="#d8706d" sign="#0f3f9f" signText="#ffe6b5" name="COFFEE" stripes={['#0f55cf', '#fff']} delay={0.85}
        windows={<Windows x={754} y={100} n={3} w={56} h={56} gap={28} glow={1} />}>
        <Counter x={758} w={218} fill="#143a86" top="#ffd9a1" />
        <rect x="778" y="320" width="66" height="76" rx="8" fill="#c8d6f2" /><rect x="778" y="320" width="20" height="76" rx="8" fill="#fff" /><circle cx="811" cy="344" r="8" fill="#ef7f70" /><rect x="798" y="364" width="26" height="8" fill="#41588c" />
        {[880, 930].map((x) => <g key={x}><path d={`M${x - 20} 384 h40 l-5 12 h-30 Z`} fill="#d99a3d" /><path d={`M${x - 14} 348 h28 l-4 40 h-20 Z`} fill="#eebb62" /><ellipse cx={x} cy="348" rx="14" ry="5" fill="#6b3a20" /><path d={`M${x - 14} 348 h6 l3 40 h-5 Z`} fill="#ffe2a3" /></g>)}
        <g className="st-steam" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".75"><path d="M880 336 q-7 -9 0 -18 t0 -18" /><path d="M930 336 q7 -9 0 -18 t0 -18" /></g>
      </Shop>

      <Shop x={1026} w={318} top={134} wall="#ffdc9c" shade="#f0b878" sign="#fff" signText="#b5305a" name="JUICE" stripes={['#ef7f70', '#fff']} delay={1.1}
        windows={<Windows x={1070} y={146} n={5} w={30} h={24} gap={20} glow={0} />}>
        <Counter x={1070} w={230} fill="#d3597f" top="#fff1d8" />
        <Glass x={1086} c="#ff9d2e" /><Glass x={1130} c="#e0405e" /><Glass x={1174} c="#ffd34d" />
        {[[1232, 384, '#ff9d2e'], [1256, 384, '#ffb648'], [1280, 384, '#ff9d2e'], [1244, 364, '#ffb648'], [1268, 364, '#ff9d2e'], [1256, 345, '#ffb648']].map(([x, y, c]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r="13" fill={c} /><circle cx={x - 4} cy={y - 4} r="3.5" fill="#fff" opacity=".6" /></g>)}
      </Shop>

      {/* pavement and road */}
      <rect y={GROUND} width="1440" height="18" fill="#c9d8f6" /><rect y={GROUND + 14} width="1440" height="8" fill="#8fabde" />
      <rect y={GROUND + 22} width="1440" height="80" fill="#0a2f7c" />
      {Array.from({ length: 13 }, (_, i) => <rect key={i} x={i * 120 - 20} y="528" width="62" height="6" fill="#5d8df0" />)}
      <Scooter />
    </svg>
  );
}
