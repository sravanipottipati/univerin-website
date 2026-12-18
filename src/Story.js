// The top of the home page: scroll to follow one order through the 3D town, with the app beside it.
import React, { useEffect, useRef, useState } from 'react';
import Phone from './Phone';
import Street from './Street';
import PlayButton from './PlayButton';
import { chapters } from './homeText';
import { rideAt } from './rideMap';
import icon from './app-icon.png';

// Each part is fully visible between its middle two numbers (0-1 of the scroll).
const PARTS = [[-1, -1, 0.1, 0.17], [0.2, 0.26, 0.36, 0.42], [0.46, 0.52, 0.74, 0.8], [0.85, 0.91, 2, 2]];
const show = (p, [a, b, c, d]) => Math.max(0, Math.min(1, a < 0 ? 1 : (p - a) / (b - a), (d - p) / Math.max(0.001, d - c)));

export default function Story() {
  const box = useRef(null); const canvas = useRef(null); const night = useRef(null); const words = useRef([]); const screens = useRef(null); const mins = useRef([]); const hint = useRef(null);
  const refs = useRef({ mins: React.createRef(), route: React.createRef(), dot: React.createRef() }).current;
  const [state, setState] = useState('loading');   // loading, ready, or flat (no 3D here)

  useEffect(() => {
    let town = null, gone = false, current = -1;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const route = refs.route.current; const length = route.getTotalLength(); route.style.strokeDasharray = length;

    const progress = () => { const r = box.current.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight))); };
    const update = () => {
      if (!box.current) return;   // the visitor has just opened another page
      const p = progress(); const u = rideAt(p);
      PARTS.forEach((part, i) => {
        const el = words.current[i]; const o = show(p, part);
        el.style.opacity = o; el.style.transform = `translateY(${(1 - o) * (p < (part[1] + part[2]) / 2 ? 26 : -26)}px)`; el.style.visibility = o < 0.02 ? 'hidden' : 'visible';
      });
      const n = Math.min(1, Math.max(0, (p - 0.3) / 0.58)); night.current.style.opacity = n * n * (3 - 2 * n);
      const screen = p < 0.185 ? 0 : p < 0.43 ? 1 : p < 0.83 ? 2 : 3;
      if (screen !== current) { current = screen; [...screens.current.querySelectorAll('.p-layer')].forEach((el, i) => el.classList.toggle('on', i === screen)); }
      const at = route.getPointAtLength(u * length); refs.dot.current.setAttribute('transform', `translate(${at.x} ${at.y})`); route.style.strokeDashoffset = length * u * -1;
      const m = String(Math.max(1, Math.round(9 * (1 - u)))); refs.mins.current.textContent = m; mins.current.forEach((el) => { if (el) el.textContent = `About ${m} min`; });
      hint.current.style.opacity = p < 0.12 ? 1 : 0;
      if (town) town.setProgress(p);
    };
    const size = () => { if (town) { const r = canvas.current.getBoundingClientRect(); town.resize(Math.round(r.width), Math.round(r.height)); } update(); };
    update();
    window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', size);
    const seen = new IntersectionObserver(([e]) => town && town.setVisible(e.isIntersecting)); seen.observe(box.current);

    const font = document.fonts ? Promise.race([document.fonts.load("800 64px 'Anek Telugu'"), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
    Promise.all([import('./townScene'), font]).then(([m]) => {
      if (gone) return;
      town = m.default(canvas.current, { logoUrl: icon, phone: window.innerWidth < 760, still, onReady: () => !gone && setState('ready') });
      size(); town.start();
    }).catch(() => { town = null; if (!gone) setState('flat'); });

    return () => { gone = true; window.removeEventListener('scroll', update); window.removeEventListener('resize', size); seen.disconnect(); if (town) town.dispose(); };
  }, [refs]);

  return (
    <section className={`story ${state}`} ref={box}>
      <div className="stage">
        <div className="sky" /><div className="sky night" ref={night} />
        <canvas ref={canvas} aria-hidden="true" />
        {state === 'flat' && <Street label="A street with a biryani restaurant, a bakery, a coffee shop and a juice shop, and a UNIVERIN delivery scooter" />}
        <div className="shade" />
        <div className="stage-in">
          <div className="words">
            {chapters.map((c, i) => (
              <article key={c.title} ref={(el) => { words.current[i] = el; }}>
                {i === 0 ? <h1>{c.title}</h1> : <h2>{c.title}</h2>}
                <p>{c.text}</p>
                {i === 0 && <><PlayButton /><small>Free app for Android phones</small></>}
                {c.card && <div className="live"><span>{c.card[0]}</span><b ref={(el) => { if (i === 2) mins.current[0] = el; }}>{c.card[1] || 'About 9 min'}</b></div>}
              </article>
            ))}
          </div>
          <Phone screensRef={screens} refs={refs} />
        </div>
        <div className="hint" aria-hidden="true" ref={hint}><i />Scroll to follow the order</div>
      </div>
    </section>
  );
}
